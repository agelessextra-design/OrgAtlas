import { getOrgNode, routeRequest, searchPeople, validateDataset } from '@civic-canopy/domain';
import type { Person, Scenario } from '@civic-canopy/contracts';
import people from '../../../data/people.json' with { type: 'json' };
import divisions from '../../../data/divisions.json' with { type: 'json' };
import scenarios from '../../../data/scenarios.json' with { type: 'json' };

export interface WorkerEnv {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

const dataset = validateDataset({ people, divisions, scenarios });
const peopleById = new Map(dataset.people.map((person) => [person.id, person]));
const divisionById = new Map(dataset.divisions.map((division) => [division.id, division]));
const scenarioById = new Map(dataset.scenarios.map((scenario) => [scenario.id, scenario]));

const makeOrgTree = (person: Person): Record<string, unknown> => ({
  person,
  children: dataset.people
    .filter((candidate) => candidate.reportsTo === person.id)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(makeOrgTree)
});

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

const scenarioDetail = (scenario: Scenario): Record<string, unknown> => {
  const primaryOwner = peopleById.get(scenario.expectedPrimaryOwnerId);
  const backup = peopleById.get(scenario.expectedBackupId);
  if (!primaryOwner || !backup) throw new Error(`Invalid scenario references in ${scenario.id}`);
  return {
    ...scenario,
    primaryOwner,
    backup,
    supervisorChain: scenario.supervisorChain.flatMap((id) => {
      const person = peopleById.get(id);
      return person ? [person] : [];
    }),
    approval: {
      approver: scenario.expectedApproverId == null ? null : peopleById.get(scenario.expectedApproverId) ?? null,
      authorityType: scenario.authorityType ?? 'escalate',
      authorityReason: scenario.authorityReason ?? scenario.cautionAuthorityNote,
      authorityLimitApplied: scenario.authorityLimitApplied ?? primaryOwner.approvalLimits
    },
    consultedOwners: (scenario.consultedOwnerIds ?? []).flatMap((id) => peopleById.get(id) ?? []),
    alternativeOwners: (scenario.alternativeOwnerIds ?? []).flatMap((id) => peopleById.get(id) ?? [])
  };
};

const integerQuery = (url: URL, field: 'limit' | 'offset', fallback: number, maximum: number): number => {
  const raw = url.searchParams.get(field);
  if (raw === null) return fallback;
  if (!/^\d+$/.test(raw)) return -1;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= 0 && value <= maximum && (field !== 'limit' || value > 0)
    ? value
    : -1;
};

const json = (body: unknown, status = 200, requestId: string = crypto.randomUUID()): Response => new Response(
  JSON.stringify(body),
  {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-request-id': requestId
    }
  }
);

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const requestId = request.headers.get('x-request-id') ?? crypto.randomUUID();
    if (request.method === 'GET' && url.pathname === '/api/v1/health') {
      return json({ status: 'ok', requestId }, 200, requestId);
    }
    if (request.method === 'GET' && url.pathname === '/api/v1/people') {
      const limit = integerQuery(url, 'limit', 20, 100);
      const offset = integerQuery(url, 'offset', 0, 100_000);
      if (limit < 1 || offset < 0) {
        return json({ error: { code: 'BAD_REQUEST', message: 'Invalid pagination' }, meta: { requestId } }, 400, requestId);
      }
      const q = url.searchParams.get('q') ?? '';
      const division = url.searchParams.get('division');
      const found = searchPeople(dataset.people, q).filter((person) =>
        division === null || person.division === division || dataset.divisions.some((item) => item.id === division && item.name === person.division));
      return json({
        data: found.slice(offset, offset + limit),
        meta: { total: found.length, limit, offset, requestId }
      }, 200, requestId);
    }
    const personMatch = /^\/api\/v1\/people\/([^/]+)$/u.exec(url.pathname);
    if (request.method === 'GET' && personMatch) {
      const person = peopleById.get(personMatch[1] ?? '');
      if (!person) return json({ error: { code: 'NOT_FOUND', message: 'Person was not found' }, meta: { requestId } }, 404, requestId);
      return json({ data: { ...person, relationships: getOrgNode(dataset.people, person.id) }, meta: { requestId } }, 200, requestId);
    }
    if (request.method === 'POST' && url.pathname === '/api/v1/routing') {
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: { code: 'BAD_REQUEST', message: 'Request body must be JSON' }, meta: { requestId } }, 400, requestId);
      }
      if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        return json({ error: { code: 'BAD_REQUEST', message: 'Request body must be an object' }, meta: { requestId } }, 400, requestId);
      }
      const values = body as Record<string, unknown>;
      if (typeof values.caseText !== 'string' || values.caseText.trim().length < 3 || values.caseText.length > 5_000) {
        return json({ error: { code: 'BAD_REQUEST', message: 'caseText must contain between 3 and 5000 characters' }, meta: { requestId } }, 400, requestId);
      }
      if (values.topK !== undefined && (!Number.isInteger(values.topK) || Number(values.topK) < 1 || Number(values.topK) > 10)) {
        return json({ error: { code: 'BAD_REQUEST', message: 'topK must be an integer between 1 and 10' }, meta: { requestId } }, 400, requestId);
      }
      const result = routeRequest(values.caseText, dataset.people, {
        ...(values.topK === undefined ? {} : { topK: Number(values.topK) })
      });
      return json({ data: result, meta: { requestId, algorithmVersion: result.algorithmVersion } }, 200, requestId);
    }
    if (request.method === 'GET' && url.pathname === '/api/v1/divisions') {
      const limit = integerQuery(url, 'limit', 20, 100);
      const offset = integerQuery(url, 'offset', 0, 100_000);
      if (limit < 1 || offset < 0) {
        return json({ error: { code: 'BAD_REQUEST', message: 'Invalid pagination' }, meta: { requestId } }, 400, requestId);
      }
      const sorted = [...dataset.divisions].sort((a, b) => a.id.localeCompare(b.id));
      return json({ data: sorted.slice(offset, offset + limit), meta: { total: sorted.length, limit, offset, requestId } }, 200, requestId);
    }
    const divisionMatch = /^\/api\/v1\/divisions\/([^/]+)$/u.exec(url.pathname);
    if (request.method === 'GET' && divisionMatch) {
      const division = divisionById.get(divisionMatch[1] ?? '');
      if (!division) return json({ error: { code: 'NOT_FOUND', message: 'Division was not found' }, meta: { requestId } }, 404, requestId);
      const seniorManager = peopleById.get(division.seniorManagerId);
      const divisionHead = peopleById.get(division.divisionHeadId);
      const supervisors = division.supervisorIds.flatMap((id) => peopleById.get(id) ?? []);
      if (!seniorManager || !divisionHead || supervisors.length !== division.supervisorIds.length) {
        return json({ error: { code: 'INTERNAL_ERROR', message: 'An internal error occurred' }, meta: { requestId } }, 500, requestId);
      }
      return json({ data: { ...division, seniorManager, divisionHead, supervisors }, meta: { requestId } }, 200, requestId);
    }
    if (request.method === 'GET' && url.pathname === '/api/v1/org') {
      const roots = dataset.people.filter((person) => person.reportsTo === null).sort((a, b) => a.id.localeCompare(b.id));
      return json({ data: roots.map(makeOrgTree), meta: { total: dataset.people.length, requestId } }, 200, requestId);
    }
    const orgMatch = /^\/api\/v1\/org\/([^/]+)$/u.exec(url.pathname);
    if (request.method === 'GET' && orgMatch) {
      const node = getOrgNode(dataset.people, orgMatch[1] ?? '');
      if (!node) return json({ error: { code: 'NOT_FOUND', message: 'Person was not found' }, meta: { requestId } }, 404, requestId);
      return json({ data: node, meta: { requestId } }, 200, requestId);
    }
    if (request.method === 'GET' && url.pathname === '/api/v1/scenarios') {
      const limit = integerQuery(url, 'limit', 20, 100);
      const offset = integerQuery(url, 'offset', 0, 100_000);
      if (limit < 1 || offset < 0) {
        return json({ error: { code: 'BAD_REQUEST', message: 'Invalid pagination' }, meta: { requestId } }, 400, requestId);
      }
      const summaries = [...dataset.scenarios].sort((a, b) => a.id.localeCompare(b.id)).map(scenarioSummary);
      return json({ data: summaries.slice(offset, offset + limit), meta: { total: summaries.length, limit, offset, requestId } }, 200, requestId);
    }
    const scenarioMatch = /^\/api\/v1\/scenarios\/([^/]+)(\/reveal)?$/u.exec(url.pathname);
    if (scenarioMatch && ((request.method === 'GET' && scenarioMatch[2] === undefined) || (request.method === 'POST' && scenarioMatch[2] === '/reveal'))) {
      const scenario = scenarioById.get(scenarioMatch[1] ?? '');
      if (!scenario) return json({ error: { code: 'NOT_FOUND', message: 'Scenario was not found' }, meta: { requestId } }, 404, requestId);
      return json({ data: scenarioMatch[2] === '/reveal' ? scenarioDetail(scenario) : scenarioSummary(scenario), meta: { requestId } }, 200, requestId);
    }
    if (url.pathname.startsWith('/api/')) {
      return json({ error: { code: 'NOT_FOUND', message: 'Route not found' }, meta: { requestId } }, 404, requestId);
    }
    return env.ASSETS.fetch(request);
  }
};
