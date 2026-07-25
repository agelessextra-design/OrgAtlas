#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_SEED = 20_260_724;

function usage() {
  return `Usage: node scripts/benchmark.mjs --base-url URL [options]\n\n` +
    `Options:\n` +
    `  --profile smoke|release  Gate profile (default: smoke)\n` +
    `  --concurrency N          Workers (smoke: 5, release: 20)\n` +
    `  --duration SECONDS       Measured duration (smoke: 10, release: 30)\n` +
    `  --warmup SECONDS         Mixed warm-up after route probes (smoke: 2, release: 10)\n` +
    `  --timeout-ms N           Per-request timeout (default: 5000)\n` +
    `  --seed N                 Deterministic traffic seed (default: ${DEFAULT_SEED})\n` +
    `Environment equivalents: BASE_URL, BENCH_PROFILE, BENCH_CONCURRENCY, BENCH_DURATION,\n` +
    `BENCH_WARMUP, BENCH_TIMEOUT_MS, BENCH_SEED. CLI values take precedence.`;
}

function parseArgs(argv) {
  const values = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      process.exit(0);
    }
    if (!arg.startsWith('--')) throw new Error(`Unexpected argument: ${arg}`);
    const [rawKey, inlineValue] = arg.slice(2).split('=', 2);
    const value = inlineValue ?? argv[++index];
    if (value === undefined || value.startsWith('--')) throw new Error(`Missing value for --${rawKey}`);
    values[rawKey] = value;
  }

  const profile = values.profile ?? process.env.BENCH_PROFILE ?? 'smoke';
  if (!['smoke', 'release'].includes(profile)) throw new Error('profile must be smoke or release');
  const defaults = profile === 'release'
    ? { concurrency: 20, duration: 30, warmup: 10 }
    : { concurrency: 5, duration: 10, warmup: 2 };
  const number = (key, fallback, { integer = false, minimum = 0 } = {}) => {
    const raw = values[key] ?? process.env[`BENCH_${key.replaceAll('-', '_').toUpperCase()}`];
    const parsed = raw === undefined ? fallback : Number(raw);
    if (!Number.isFinite(parsed) || parsed < minimum || (integer && !Number.isInteger(parsed))) {
      throw new Error(`${key} must be ${integer ? 'an integer' : 'a number'} >= ${minimum}`);
    }
    return parsed;
  };

  const baseUrlValue = values['base-url'] ?? process.env.BASE_URL;
  if (!baseUrlValue) throw new Error('An explicit --base-url (or BASE_URL) is required');
  const baseUrl = new URL(baseUrlValue);
  if (!['http:', 'https:'].includes(baseUrl.protocol)) throw new Error('base-url must use http or https');

  return {
    baseUrl: baseUrl.href.replace(/\/$/u, ''),
    profile,
    concurrency: number('concurrency', defaults.concurrency, { integer: true, minimum: 1 }),
    durationSeconds: number('duration', defaults.duration, { minimum: 0.05 }),
    warmupSeconds: number('warmup', defaults.warmup, { minimum: 0 }),
    timeoutMs: number('timeout-ms', 5000, { integer: true, minimum: 1 }),
    seed: number('seed', DEFAULT_SEED, { integer: true, minimum: 0 }) >>> 0
  };
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const envelope = (body) => {
  assert(isObject(body), 'body is not an object');
  assert(isObject(body.meta), 'body.meta is missing');
};
const collection = (body) => {
  envelope(body);
  assert(Array.isArray(body.data), 'body.data is not an array');
  assert(Number.isInteger(body.meta.total) && body.meta.total >= 0, 'meta.total is invalid');
};

const templates = {
  peopleSearch: [
    ['procurement', 'P024'], ['cash', 'P023'], ['budget', 'P021'], ['aquatics', 'P056'],
    ['records', 'P029'], ['forestry', 'P043'], ['GIS', 'P032']
  ].map(([query, expectedId]) => ({
    endpoint: 'GET /api/v1/people (search)', method: 'GET', path: `/api/v1/people?q=${encodeURIComponent(query)}&limit=5`,
    validate(body) { collection(body); assert(body.data.some(({ id }) => id === expectedId), `search ${query} omitted ${expectedId}`); }
  })),
  personDetail: ['P001', 'P009', 'P024', 'P036', 'P041', 'P056'].map((id) => ({
    endpoint: 'GET /api/v1/people/:id', method: 'GET', path: `/api/v1/people/${id}`,
    validate(body) {
      envelope(body); assert(body.data?.id === id, `person ID is not ${id}`);
      assert(typeof body.data.name === 'string' && typeof body.data.purpose === 'string' && typeof body.data.jobSummary === 'string' && Array.isArray(body.data.keyDuties), 'person detail is incomplete');
      assert(isObject(body.data.relationships), 'person relationships are missing');
    }
  })),
  divisionsList: [{
    endpoint: 'GET /api/v1/divisions', method: 'GET', path: '/api/v1/divisions?limit=12',
    validate(body) { collection(body); assert(body.meta.total === 12 && body.data.length === 12, 'division count is not 12'); }
  }],
  divisionDetail: ['FIN', 'PRE', 'AAS'].map((id) => ({
    endpoint: 'GET /api/v1/divisions/:id', method: 'GET', path: `/api/v1/divisions/${id}`,
    validate(body) {
      envelope(body); assert(body.data?.id === id, `division ID is not ${id}`);
      assert(body.data.seniorManager?.id && body.data.divisionHead?.id && Array.isArray(body.data.supervisors), 'division leadership is unresolved');
    }
  })),
  orgTree: [{
    endpoint: 'GET /api/v1/org', method: 'GET', path: '/api/v1/org',
    validate(body) { envelope(body); assert(body.meta.total === 75, 'org total is not 75'); assert(body.data?.[0]?.person?.id === 'P001', 'org root is not P001'); }
  }],
  orgDetail: ['P024', 'P036', 'P056'].map((id) => ({
    endpoint: 'GET /api/v1/org/:id', method: 'GET', path: `/api/v1/org/${id}`,
    validate(body) { envelope(body); assert(body.data?.person?.id === id, `org person ID is not ${id}`); assert(Array.isArray(body.data.supervisorChain), 'supervisor chain is missing'); }
  })),
  routing: [
    { caseText: 'A register is short after cash reconciliation.', expectedId: 'P023' },
    { caseText: 'A program needs equipment delivered before fiscal close. Procurement purchase request.', division: 'FIN', expectedId: 'P024' },
    { caseText: 'A midyear operating budget transfer needs review and documentation.', division: 'FIN', expectedId: 'P021' },
    { caseText: 'unrelated service xyzzy', expectedId: null }
  ].map(({ expectedId, ...body }) => ({
    endpoint: 'POST /api/v1/routing', method: 'POST', path: '/api/v1/routing', body: { ...body, topK: 3 },
    validate(response) {
      envelope(response); assert(response.data?.algorithmVersion === 'route-v1', 'routing algorithm is not route-v1');
      assert(Array.isArray(response.data.recommendations), 'routing recommendations are missing');
      if (expectedId === null) assert(response.data.recommendations.length === 0 && response.data.fallback?.reason === 'no-strong-match', 'routing fallback is invalid');
      else assert(response.data.recommendations[0]?.person?.id === expectedId && response.data.recommendations[0]?.rank === 1, `routing winner is not ${expectedId}`);
    }
  })),
  scenariosList: [{
    endpoint: 'GET /api/v1/scenarios', method: 'GET', path: '/api/v1/scenarios?limit=3',
    validate(body) {
      collection(body); assert(body.data.length === 3, 'scenario page length is not 3');
      assert(!('expectedPrimaryOwnerId' in body.data[0]), 'scenario summary leaked the expected owner');
    }
  }],
  scenarioDetail: ['S001', 'S004'].map((id) => ({
    endpoint: 'POST /api/v1/scenarios/:id/reveal', method: 'POST', path: `/api/v1/scenarios/${id}/reveal`,
    validate(body) { envelope(body); assert(body.data?.id === id, `scenario ID is not ${id}`); assert(body.data.primaryOwner?.id && body.data.backup?.id, 'scenario owners are unresolved'); }
  })),
  health: [{
    endpoint: 'GET /api/v1/health', method: 'GET', path: '/api/v1/health', health: true,
    validate(body) { assert(body?.status === 'ok', 'health status is not ok'); }
  }]
};

const groups = Object.fromEntries(Object.entries(templates).map(([name, entries]) => [name, entries]));
const weightedGroups = [
  ['peopleSearch', 35], ['personDetail', 20],
  ['divisionsList', 4], ['divisionDetail', 3], ['orgTree', 4], ['orgDetail', 4],
  ['routing', 25], ['scenariosList', 2], ['scenarioDetail', 2], ['health', 1]
];

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let value = Math.imul(seed ^ seed >>> 15, 1 | seed);
    value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value;
    return ((value ^ value >>> 14) >>> 0) / 4_294_967_296;
  };
}

function trafficSchedule(seed) {
  const schedule = weightedGroups.flatMap(([name, count]) => Array(count).fill(name));
  const random = mulberry32(seed);
  for (let index = schedule.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [schedule[index], schedule[swap]] = [schedule[swap], schedule[index]];
  }
  return schedule;
}

function chooseRequest(schedule, sequence, seed) {
  const group = schedule[sequence % schedule.length];
  const options = groups[group];
  const variant = ((Math.imul(sequence + 1, 2_654_435_761) ^ seed) >>> 0) % options.length;
  return options[variant];
}

async function requestOnce(config, request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);
  const started = performance.now();
  try {
    const response = await fetch(`${config.baseUrl}${request.path}`, {
      method: request.method,
      headers: request.body ? { 'content-type': 'application/json' } : undefined,
      body: request.body ? JSON.stringify(request.body) : undefined,
      signal: controller.signal
    });
    const text = await response.text();
    const latencyMs = performance.now() - started;
    if (response.status < 200 || response.status >= 300) throw Object.assign(new Error(`unexpected HTTP ${response.status}`), { kind: 'http', status: response.status, latencyMs });
    assert(response.headers.get('content-type')?.includes('application/json'), 'content-type is not JSON');
    let body;
    try { body = JSON.parse(text); } catch { throw new Error('body is not valid JSON'); }
    request.validate(body);
    const bodyRequestId = request.health ? body.requestId : body.meta?.requestId;
    assert(typeof bodyRequestId === 'string' && bodyRequestId.length > 0, 'response request ID is missing');
    assert(response.headers.get('x-request-id') === bodyRequestId, 'header and body request IDs differ');
    return { latencyMs, status: response.status };
  } catch (error) {
    if (error.kind) throw error;
    const kind = error.name === 'AbortError' ? 'timeout' : error.message?.startsWith('unexpected HTTP') ? 'http' :
      error instanceof TypeError ? 'network' : 'semantic';
    throw Object.assign(error, { kind, latencyMs: performance.now() - started });
  } finally {
    clearTimeout(timer);
  }
}

const percentile = (sorted, quantile) => {
  if (sorted.length === 0) return null;
  return sorted[Math.ceil(quantile * sorted.length) - 1];
};
const rounded = (value) => value === null ? null : Math.round(value * 1000) / 1000;
const latencySummary = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    count: sorted.length,
    p50Ms: rounded(percentile(sorted, 0.50)),
    p95Ms: rounded(percentile(sorted, 0.95)),
    p99Ms: rounded(percentile(sorted, 0.99)),
    maxMs: rounded(sorted.at(-1) ?? null)
  };
};

async function runPhase(config, durationSeconds, seed, collect) {
  const schedule = trafficSchedule(seed);
  const deadline = performance.now() + durationSeconds * 1000;
  const records = [];
  let sequence = 0;
  const worker = async () => {
    while (performance.now() < deadline) {
      const request = chooseRequest(schedule, sequence++, seed);
      try {
        const result = await requestOnce(config, request);
        if (collect) records.push({ ...result, endpoint: request.endpoint });
      } catch (error) {
        if (collect) records.push({ endpoint: request.endpoint, status: error.status ?? null, error: error.kind ?? 'unknown', message: String(error.message), latencyMs: error.latencyMs });
        else throw error;
      }
    }
  };
  const started = performance.now();
  await Promise.all(Array.from({ length: config.concurrency }, worker));
  return { records, elapsedSeconds: (performance.now() - started) / 1000 };
}

async function datasetDigest() {
  const hash = createHash('sha256');
  for (const name of ['divisions.json', 'people.json', 'scenarios.json']) {
    hash.update(name); hash.update('\0'); hash.update(await readFile(join(ROOT, 'data', name))); hash.update('\0');
  }
  return `sha256:${hash.digest('hex')}`;
}

function commandOutput(command, args) {
  try { return execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return null; }
}

function targetRss(baseUrl) {
  const url = new URL(baseUrl);
  const loopback = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(url.hostname);
  if (!loopback) return { available: false, reason: 'target is not a loopback address' };
  const port = url.port || (url.protocol === 'https:' ? '443' : '80');
  const output = commandOutput('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t']);
  const pids = output?.split(/\s+/u).filter(Boolean) ?? [];
  if (pids.length !== 1) return { available: false, reason: pids.length === 0 ? 'listener PID unavailable (lsof returned no process)' : `listener PID ambiguous (${pids.join(', ')})` };
  const rssKiB = Number(commandOutput('ps', ['-o', 'rss=', '-p', pids[0]]));
  if (!Number.isFinite(rssKiB) || rssKiB <= 0) return { available: false, reason: 'ps did not return target RSS' };
  return { available: true, rssBytes: rssKiB * 1024, rssMiB: rounded(rssKiB / 1024) };
}

async function targetEventLoopDelay(baseUrl) {
  try {
    const response = await fetch(`${baseUrl}/__benchmark/event-loop`, { headers: { 'cache-control': 'no-store' } });
    if (!response.ok) return { available: false, p95Ms: null, reason: `metrics hook returned HTTP ${response.status}` };
    const body = await response.json();
    if (!Number.isFinite(body.eventLoopDelayP95Ms) || body.eventLoopDelayP95Ms < 0) {
      return { available: false, p95Ms: null, reason: 'metrics hook returned an invalid event-loop delay' };
    }
    return { available: true, p95Ms: rounded(body.eventLoopDelayP95Ms) };
  } catch (error) {
    return { available: false, p95Ms: null, reason: `metrics hook request failed: ${error.message}` };
  }
}

function summarize(config, phase, rssBefore, rssAfter, eventLoopDelay) {
  const successes = phase.records.filter((record) => !record.error);
  const failures = phase.records.filter((record) => record.error);
  const statusCounts = {};
  const errorCounts = {};
  for (const record of phase.records) {
    const status = record.status === null ? 'none' : String(record.status);
    statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    if (record.error) errorCounts[record.error] = (errorCounts[record.error] ?? 0) + 1;
  }
  const endpointNames = [...new Set(phase.records.map(({ endpoint }) => endpoint))].sort();
  const mixForEndpoint = (endpoint) => endpoint.includes('/people (search)') ? 'peopleSearch'
    : endpoint.includes('/people/:id') ? 'personDetail'
      : endpoint.includes('/routing') ? 'routing'
        : endpoint.includes('/scenarios') || endpoint.includes('/health') ? 'scenariosAndHealth'
          : 'orgAndDivisions';
  const observedTrafficMix = {};
  for (const record of phase.records) {
    const group = mixForEndpoint(record.endpoint);
    observedTrafficMix[group] ??= { requests: 0, percent: 0 };
    observedTrafficMix[group].requests += 1;
  }
  for (const value of Object.values(observedTrafficMix)) value.percent = rounded(value.requests / phase.records.length * 100);
  const perEndpoint = Object.fromEntries(endpointNames.map((endpoint) => {
    const records = phase.records.filter((record) => record.endpoint === endpoint);
    const valid = records.filter((record) => !record.error);
    return [endpoint, {
      ...latencySummary(valid.map(({ latencyMs }) => latencyMs)),
      requests: records.length,
      errors: records.length - valid.length,
      throughputRps: rounded(records.length / phase.elapsedSeconds)
    }];
  }));
  const latency = latencySummary(successes.map(({ latencyMs }) => latencyMs));
  const throughputRps = rounded(phase.records.length / phase.elapsedSeconds);
  const rules = [
    { name: 'aggregate p95 latency', actual: latency.p95Ms, operator: '<', threshold: config.profile === 'release' ? 250 : 1000, unit: 'ms', required: true },
    { name: 'aggregate p99 latency', actual: latency.p99Ms, operator: '<', threshold: config.profile === 'release' ? 750 : 1000, unit: 'ms', required: true },
    { name: 'request errors', actual: failures.length, operator: '===', threshold: 0, unit: 'count', required: true },
    { name: 'aggregate throughput', actual: throughputRps, operator: '>=', threshold: 200, unit: 'requests/second', required: config.profile === 'release' },
    { name: 'worst endpoint p95 latency', actual: Math.max(...Object.values(perEndpoint).map(({ p95Ms }) => p95Ms ?? Infinity)), operator: '<', threshold: 500, unit: 'ms', required: config.profile === 'release' }
  ].map((rule) => {
    const numericActual = typeof rule.actual === 'number' && Number.isFinite(rule.actual);
    const pass = !rule.required || !numericActual ? null :
      (rule.operator === '<' ? rule.actual < rule.threshold : rule.operator === '>=' ? rule.actual >= rule.threshold : rule.actual === rule.threshold);
    return { ...rule, evaluated: rule.required && numericActual, pass };
  });

  const rssRule = rssAfter.available
    ? { name: 'target process RSS after run', actual: rssAfter.rssMiB, operator: '<', threshold: 256, unit: 'MiB', required: config.profile === 'release', evaluated: config.profile === 'release', pass: config.profile === 'release' ? rssAfter.rssMiB < 256 : null }
    : { name: 'target process RSS after run', actual: null, operator: '<', threshold: 256, unit: 'MiB', required: config.profile === 'release', evaluated: false, pass: null, reason: rssAfter.reason };
  const eventLoopRequired = config.profile === 'release';
  const eventLoopRule = eventLoopDelay.available
    ? { name: 'target event-loop delay p95', actual: eventLoopDelay.p95Ms, operator: '<', threshold: 50, unit: 'ms', required: eventLoopRequired, evaluated: eventLoopRequired, pass: eventLoopRequired ? eventLoopDelay.p95Ms < 50 : null }
    : { name: 'target event-loop delay p95', actual: null, operator: '<', threshold: 50, unit: 'ms', required: eventLoopRequired, evaluated: false, pass: null, reason: eventLoopDelay.reason };
  rules.push(rssRule, eventLoopRule);
  const failedRules = rules.filter((rule) => rule.required && rule.pass === false);
  const unavailableRequiredRules = rules.filter((rule) => rule.required && !rule.evaluated);

  return {
    requests: phase.records.length,
    successfulRequests: successes.length,
    failedRequests: failures.length,
    elapsedSeconds: rounded(phase.elapsedSeconds),
    throughputRps,
    latency,
    statusCounts,
    errorCounts,
    observedTrafficMix,
    perEndpoint,
    targetProcessRss: { before: rssBefore, after: rssAfter },
    targetEventLoopDelay: eventLoopDelay,
    gate: {
      profile: config.profile,
      passed: failedRules.length === 0 && unavailableRequiredRules.length === 0,
      status: failedRules.length > 0 ? 'failed' : unavailableRequiredRules.length > 0 ? 'incomplete-required-metrics' : 'passed',
      rules,
      failedRules: failedRules.map(({ name }) => name),
      unavailableRequiredRules: unavailableRequiredRules.map(({ name }) => name)
    }
  };
}

async function main() {
  const config = parseArgs(process.argv.slice(2));
  const timestamp = new Date().toISOString();
  const allTemplates = Object.values(groups).flat();
  console.log(`Preflight: validating ${allTemplates.length} deterministic route probes against ${config.baseUrl}`);
  for (const request of allTemplates) await requestOnce(config, request);
  if (config.warmupSeconds > 0) {
    console.log(`Warm-up: ${config.warmupSeconds}s at concurrency ${config.concurrency}`);
    await runPhase(config, config.warmupSeconds, config.seed ^ 0xA5A5A5A5, false);
  }

  const rssBefore = targetRss(config.baseUrl);
  console.log(`Measure: ${config.durationSeconds}s at concurrency ${config.concurrency} (${config.profile})`);
  const phase = await runPhase(config, config.durationSeconds, config.seed, true);
  const rssAfter = targetRss(config.baseUrl);
  const eventLoopDelay = await targetEventLoopDelay(config.baseUrl);
  const metrics = summarize(config, phase, rssBefore, rssAfter, eventLoopDelay);
  const commit = commandOutput('git', ['-C', ROOT, 'rev-parse', 'HEAD']);
  const report = {
    schemaVersion: 1,
    timestamp,
    configuration: config,
    trafficMixPercent: { peopleSearch: 35, personDetail: 20, orgAndDivisions: 15, routing: 25, scenariosAndHealth: 5 },
    environment: {
      nodeVersion: process.version,
      commit: commit ?? 'unavailable',
      datasetDigest: await datasetDigest()
    },
    metrics
  };

  const directory = join(ROOT, 'artifacts', 'load');
  await mkdir(directory, { recursive: true });
  const filename = `${timestamp.replaceAll(':', '-').replaceAll('.', '-')}-${config.profile}.json`;
  const serialized = `${JSON.stringify(report, null, 2)}\n`;
  await writeFile(join(directory, filename), serialized);
  await writeFile(join(directory, 'latest.json'), serialized);

  console.log(JSON.stringify({
    artifact: `artifacts/load/${filename}`,
    latest: 'artifacts/load/latest.json',
    requests: metrics.requests,
    elapsedSeconds: metrics.elapsedSeconds,
    throughputRps: metrics.throughputRps,
    latency: metrics.latency,
    failedRequests: metrics.failedRequests,
    statusCounts: metrics.statusCounts,
    targetProcessRss: metrics.targetProcessRss.after,
    targetEventLoopDelay: metrics.targetEventLoopDelay,
    gate: metrics.gate
  }, null, 2));
  if (!metrics.gate.passed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Benchmark failed before a report could be completed: ${error.stack ?? error.message}`);
  process.exitCode = 1;
});
