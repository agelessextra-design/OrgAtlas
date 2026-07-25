import { readFileSync } from 'node:fs';
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import helmet from '@fastify/helmet';
import fastifyStatic from '@fastify/static';
import { type Dataset, type Person, type Scenario } from '@civic-canopy/contracts';
import { getOrgNode, routeRequest, searchPeople, validateDataset } from '@civic-canopy/domain';

const readJson = (name: string): unknown =>
  JSON.parse(readFileSync(new URL(`../../../data/${name}`, import.meta.url), 'utf8')) as unknown;

const freeze = <T>(value: T): T => {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) freeze(child);
  }
  return value;
};

const dataset: Readonly<Dataset> = freeze(validateDataset({
  people: readJson('people.json'),
  divisions: readJson('divisions.json'),
  scenarios: readJson('scenarios.json')
}));

const peopleById = new Map(dataset.people.map((person) => [person.id, person]));
const divisionById = new Map(dataset.divisions.map((division) => [division.id, division]));
const scenarioById = new Map(dataset.scenarios.map((scenario) => [scenario.id, scenario]));

interface Pagination { limit: number; offset: number }

class HttpError extends Error {
  constructor(readonly statusCode: 400 | 404, readonly code: 'BAD_REQUEST' | 'NOT_FOUND', message: string) {
    super(message);
  }
}

const objectValue = (input: unknown): Record<string, unknown> =>
  input !== null && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};

const optionalString = (value: unknown, field: string): string | undefined => {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw new HttpError(400, 'BAD_REQUEST', `${field} must be a string`);
  return value;
};

const pagination = (query: unknown): Pagination => {
  const record = objectValue(query);
  const parse = (field: 'limit' | 'offset', defaultValue: number, maximum: number): number => {
    const raw = record[field];
    if (raw === undefined) return defaultValue;
    if (typeof raw !== 'string' || !/^\d+$/.test(raw)) {
      throw new HttpError(400, 'BAD_REQUEST', `${field} must be a non-negative integer`);
    }
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value < 0 || value > maximum || (field === 'limit' && value === 0)) {
      throw new HttpError(400, 'BAD_REQUEST', `${field} is outside the allowed range`);
    }
    return value;
  };
  return { limit: parse('limit', 20, 100), offset: parse('offset', 0, 100_000) };
};

const page = <T>(items: readonly T[], values: Pagination): T[] =>
  items.slice(values.offset, values.offset + values.limit);

const meta = (request: FastifyRequest, extra: Record<string, unknown> = {}) => ({
  ...extra,
  requestId: request.id
});

const notFound = (kind: string, id: string): never => {
  throw new HttpError(404, 'NOT_FOUND', `${kind} ${id} was not found`);
};

const publicPerson = (person: Person): Person => person;

const scenarioSummary = (scenario: Scenario) => ({
  id: scenario.id,
  title: scenario.title,
  category: scenario.category,
  division: scenario.division,
  situation: scenario.situation,
  practicePrompt: scenario.practicePrompt,
  requiredIntakeFields: scenario.requiredIntakeFields,
  ...(scenario.difficulty === undefined ? {} : { difficulty: scenario.difficulty }),
  ...(scenario.sender === undefined ? {} : { sender: scenario.sender }),
  ...(scenario.subject === undefined ? {} : { subject: scenario.subject }),
  ...(scenario.messageBody === undefined ? {} : { messageBody: scenario.messageBody })
});

const scenarioDetail = (scenario: Scenario) => {
  const primaryOwner = peopleById.get(scenario.expectedPrimaryOwnerId);
  const backup = peopleById.get(scenario.expectedBackupId);
  if (!primaryOwner || !backup) throw new Error(`Invalid scenario references in ${scenario.id}`);
  const supervisorChain = scenario.supervisorChain.map((id) => {
    const person = peopleById.get(id);
    if (!person) throw new Error(`Invalid supervisor ${id} in ${scenario.id}`);
    return person;
  });
  const approver = scenario.expectedApproverId == null
    ? null
    : peopleById.get(scenario.expectedApproverId) ?? null;
  return {
    ...scenario,
    primaryOwner,
    backup,
    supervisorChain,
    approval: {
      approver,
      authorityType: scenario.authorityType ?? 'escalate',
      authorityReason: scenario.authorityReason ?? scenario.cautionAuthorityNote,
      authorityLimitApplied: scenario.authorityLimitApplied ?? primaryOwner.approvalLimits
    },
    consultedOwners: (scenario.consultedOwnerIds ?? []).flatMap((id) => {
      const person = peopleById.get(id);
      return person ? [person] : [];
    }),
    alternativeOwners: (scenario.alternativeOwnerIds ?? []).flatMap((id) => {
      const person = peopleById.get(id);
      return person ? [person] : [];
    })
  };
};

const makeOrgTree = (person: Person): Record<string, unknown> => ({
  person,
  children: dataset.people
    .filter((candidate) => candidate.reportsTo === person.id)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(makeOrgTree)
});

export interface BuildAppOptions {
  webRoot?: string;
  benchmarkMetrics?: {
    eventLoopDelayP95Ms: () => number;
  };
}

export const buildApp = ({ webRoot, benchmarkMetrics }: BuildAppOptions = {}): FastifyInstance => {
  const app = Fastify({ logger: false, requestIdHeader: 'x-request-id' });

  void app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        imgSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        upgradeInsecureRequests: null
      }
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
  });

  if (benchmarkMetrics !== undefined) {
    app.get('/__benchmark/event-loop', (_request, reply) => {
      void reply.header('cache-control', 'no-store');
      return { eventLoopDelayP95Ms: benchmarkMetrics.eventLoopDelayP95Ms() };
    });
  }

  if (webRoot !== undefined) {
    void app.register(fastifyStatic, { root: webRoot, wildcard: false });
    app.get<{ Params: { '*': string } }>('/assets/*', (request, reply) =>
      reply.sendFile(`assets/${request.params['*']}`));
  }

  app.addHook('onSend', (request, reply, _payload, done) => {
    void reply.header('x-request-id', request.id);
    done();
  });

  app.setNotFoundHandler((request, reply) => {
    if (webRoot !== undefined && (request.method === 'GET' || request.method === 'HEAD') && !request.url.startsWith('/api/') && !request.url.startsWith('/__benchmark/')) {
      return reply.type('text/html; charset=utf-8').sendFile('index.html');
    }
    void reply.status(404).send({
      error: { code: 'NOT_FOUND', message: 'Route not found' },
      meta: meta(request)
    });
  });

  app.setErrorHandler((error, request, reply) => {
    const known = error instanceof HttpError;
    const statusCode = known ? error.statusCode : 500;
    const code = known ? error.code : 'INTERNAL_ERROR';
    const message = known ? error.message : 'An internal error occurred';
    void reply.status(statusCode).send({ error: { code, message }, meta: meta(request) });
  });

  app.get('/api/v1/health', (request) => ({ status: 'ok', requestId: request.id }));

  app.get('/api/v1/people', (request) => {
    const values = pagination(request.query);
    const query = objectValue(request.query);
    const q = optionalString(query.q, 'q') ?? '';
    const division = optionalString(query.division, 'division');
    const found = searchPeople(dataset.people, q)
      .filter((person) => division === undefined || person.division === division || divisionById.get(division)?.name === person.division);
    return { data: page(found, values), meta: meta(request, { total: found.length, ...values }) };
  });

  app.get<{ Params: { id: string } }>('/api/v1/people/:id', (request) => {
    const person = peopleById.get(request.params.id) ?? notFound('Person', request.params.id);
    const org = getOrgNode(dataset.people, person.id);
    return { data: { ...publicPerson(person), relationships: org }, meta: meta(request) };
  });

  app.get('/api/v1/divisions', (request) => {
    const values = pagination(request.query);
    const sorted = [...dataset.divisions].sort((a, b) => a.id.localeCompare(b.id));
    return { data: page(sorted, values), meta: meta(request, { total: sorted.length, ...values }) };
  });

  app.get<{ Params: { id: string } }>('/api/v1/divisions/:id', (request) => {
    const division = divisionById.get(request.params.id) ?? notFound('Division', request.params.id);
    const seniorManager = peopleById.get(division.seniorManagerId);
    const divisionHead = peopleById.get(division.divisionHeadId);
    const supervisors = division.supervisorIds.map((id) => peopleById.get(id)).filter((person): person is Person => person !== undefined);
    if (!seniorManager || !divisionHead || supervisors.length !== division.supervisorIds.length) {
      throw new Error(`Invalid leadership references in ${division.id}`);
    }
    return { data: { ...division, seniorManager, divisionHead, supervisors }, meta: meta(request) };
  });

  app.get('/api/v1/org', (request) => {
    const roots = dataset.people.filter((person) => person.reportsTo === null).sort((a, b) => a.id.localeCompare(b.id));
    return { data: roots.map(makeOrgTree), meta: meta(request, { total: dataset.people.length }) };
  });

  app.get<{ Params: { id: string } }>('/api/v1/org/:id', (request) => {
    const node = getOrgNode(dataset.people, request.params.id) ?? notFound('Person', request.params.id);
    return { data: node, meta: meta(request) };
  });

  app.post('/api/v1/routing', (request) => {
    const body = objectValue(request.body);
    if (typeof body.caseText !== 'string' || body.caseText.trim().length < 3 || body.caseText.length > 5_000) {
      throw new HttpError(400, 'BAD_REQUEST', 'caseText must contain between 3 and 5000 characters');
    }
    if (body.topK !== undefined && (!Number.isInteger(body.topK) || Number(body.topK) < 1 || Number(body.topK) > 10)) {
      throw new HttpError(400, 'BAD_REQUEST', 'topK must be an integer between 1 and 10');
    }
    if (body.division !== undefined && typeof body.division !== 'string') {
      throw new HttpError(400, 'BAD_REQUEST', 'division must be a string');
    }
    const requestedDivision = body.division;
    if (requestedDivision !== undefined && !divisionById.has(requestedDivision) && !dataset.divisions.some(({ name }) => name === requestedDivision)) {
      throw new HttpError(400, 'BAD_REQUEST', 'division is not recognized');
    }
    const divisionName = requestedDivision === undefined ? undefined : divisionById.get(requestedDivision)?.name ?? requestedDivision;
    const result = routeRequest(body.caseText, dataset.people, {
      ...(body.topK === undefined ? {} : { topK: Number(body.topK) }),
      ...(divisionName === undefined ? {} : { division: divisionName })
    });
    return {
      data: result,
      meta: meta(request, { algorithmVersion: result.algorithmVersion })
    };
  });

  app.get('/api/v1/scenarios', (request) => {
    const values = pagination(request.query);
    const sorted = [...dataset.scenarios].sort((a, b) => a.id.localeCompare(b.id));
    const summaries = sorted.map(scenarioSummary);
    return { data: page(summaries, values), meta: meta(request, { total: summaries.length, ...values }) };
  });

  app.get<{ Params: { id: string } }>('/api/v1/scenarios/:id', (request) => {
    const scenario = scenarioById.get(request.params.id) ?? notFound('Scenario', request.params.id);
    return { data: scenarioSummary(scenario), meta: meta(request) };
  });

  app.post<{ Params: { id: string } }>('/api/v1/scenarios/:id/reveal', (request) => {
    const scenario = scenarioById.get(request.params.id) ?? notFound('Scenario', request.params.id);
    return { data: scenarioDetail(scenario), meta: meta(request) };
  });

  return app;
};
