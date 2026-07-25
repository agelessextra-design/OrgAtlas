import { describe, expect, it } from 'vitest';
import type { InjectOptions, Response } from 'light-my-request';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from '../src/app.js';

async function inject(options: InjectOptions): Promise<Response> {
  const app = buildApp();
  try {
    return await app.inject(options);
  } finally {
    await app.close();
  }
}

describe('Civic Canopy API contract', () => {
  it('GET /api/v1/health reports readiness without exposing staff data', async () => {
    const response = await inject({ method: 'GET', url: '/api/v1/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ status: 'ok' });
    expect(response.body).not.toContain('email');
  });

  it('GET /api/v1/people searches and returns a stable collection envelope', async () => {
    const response = await inject({ method: 'GET', url: '/api/v1/people?q=procurement&limit=5' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      data: [{ id: 'P024', title: 'Procurement Services Supervisor' }],
      meta: { total: 1, limit: 5, offset: 0 }
    });
  });

  it('GET /api/v1/people/:id returns the complete rich public profile', async () => {
    const response = await inject({ method: 'GET', url: '/api/v1/people/P001' });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject({
      id: 'P001',
      purpose: expect.any(String),
      jobSummary: expect.any(String),
      keyDuties: expect.any(Array),
      decisionRights: expect.any(String),
      approvalLimits: expect.any(String)
    });
  });

  it('POST /api/v1/routing returns ranked, explainable route-v1 results', async () => {
    const response = await inject({
      method: 'POST',
      url: '/api/v1/routing',
      payload: { caseText: 'A register is short after cash reconciliation.', topK: 3 }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      data: { recommendations: [{ person: { id: 'P023' }, rank: 1 }] },
      meta: { algorithmVersion: 'route-v1' }
    });
  });

  it('POST /api/v1/routing refuses to place active emergencies in the administrative queue', async () => {
    const response = await inject({
      method: 'POST',
      url: '/api/v1/routing',
      payload: { caseText: 'A child is drowning in the pool right now.' }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      data: { recommendations: [], fallback: { reason: 'active-emergency' } },
      meta: { algorithmVersion: 'route-v1' }
    });
  });

  it('GET /api/v1/scenarios returns practice summaries without a hidden winner', async () => {
    const response = await inject({ method: 'GET', url: '/api/v1/scenarios?limit=3' });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.data).toHaveLength(3);
    expect(body.data[0]).not.toHaveProperty('expectedPrimaryOwnerId');
  });

  it('keeps scenario answers out of intake responses until an explicit reveal', async () => {
    const response = await inject({ method: 'GET', url: '/api/v1/scenarios/S004' });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject({ id: 'S004', title: 'Year-end purchase request' });
    expect(response.json().data).not.toHaveProperty('expectedPrimaryOwnerId');

    const reveal = await inject({ method: 'POST', url: '/api/v1/scenarios/S004/reveal' });
    expect(reveal.statusCode).toBe(200);
    expect(reveal.json().data).toMatchObject({
      id: 'S004',
      expectedPrimaryOwnerId: 'P024',
      expectedBackupId: 'P023'
    });
  });

  it('lists divisions and exposes their resolved leadership graph', async () => {
    const list = await inject({ method: 'GET', url: '/api/v1/divisions?limit=1' });
    expect(list.statusCode).toBe(200);
    expect(list.json()).toMatchObject({ data: [{ id: 'AAS' }], meta: { total: 12, limit: 1, offset: 0 } });

    const detail = await inject({ method: 'GET', url: '/api/v1/divisions/FIN' });
    expect(detail.statusCode).toBe(200);
    expect(detail.json().data).toMatchObject({
      id: 'FIN',
      seniorManager: { id: 'P003' },
      divisionHead: { id: 'P009' },
      supervisors: expect.arrayContaining([expect.objectContaining({ id: 'P024' })])
    });
  });

  it('resolves supervisor chain and continuity backup in org detail', async () => {
    const response = await inject({ method: 'GET', url: '/api/v1/org/P024' });
    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject({
      person: { id: 'P024' },
      supervisor: { id: 'P009' },
      backup: { id: 'P023' },
      supervisorChain: [{ id: 'P009' }, { id: 'P003' }, { id: 'P002' }, { id: 'P001' }]
    });
  });

  it('rejects invalid pagination and routing input with sanitized request-aware 400 errors', async () => {
    const invalidQuery = await inject({ method: 'GET', url: '/api/v1/people?limit=nope' });
    expect(invalidQuery.statusCode).toBe(400);
    expect(invalidQuery.json()).toMatchObject({ error: { code: 'BAD_REQUEST' }, meta: { requestId: expect.any(String) } });
    expect(invalidQuery.headers['x-request-id']).toBe(invalidQuery.json().meta.requestId);

    const invalidBody = await inject({ method: 'POST', url: '/api/v1/routing', payload: { caseText: '', topK: 99 } });
    expect(invalidBody.statusCode).toBe(400);
    expect(invalidBody.body).not.toContain('stack');
  });

  it('returns explicit routing fallback and sanitized missing-resource errors', async () => {
    const noMatch = await inject({ method: 'POST', url: '/api/v1/routing', payload: { caseText: 'unrelated service xyzzy' } });
    expect(noMatch.statusCode).toBe(200);
    expect(noMatch.json().data).toMatchObject({ recommendations: [], fallback: { reason: 'no-strong-match' } });

    for (const url of ['/api/v1/people/P999', '/api/v1/divisions/ZZZ', '/api/v1/scenarios/S999', '/api/v1/org/P999']) {
      const missing = await inject({ method: 'GET', url });
      expect(missing.statusCode).toBe(404);
      expect(missing.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
      expect(missing.body).not.toContain('/Users/');
    }
  });

  it('scenario summaries hide every answer and authority field', async () => {
    const response = await inject({ method: 'GET', url: '/api/v1/scenarios?limit=1' });
    const summary = response.json().data[0];
    for (const hidden of [
      'expectedPrimaryOwnerId', 'expectedBackupId', 'expectedApproverId', 'supervisorChain',
      'routingReason', 'authorityType', 'authorityReason', 'authorityLimitApplied',
      'consultedOwnerIds', 'alternativeOwnerIds', 'cautionAuthorityNote', 'immediateAction', 'afterHoursRoute'
    ]) expect(summary).not.toHaveProperty(hidden);
  });

  it('propagates a caller request ID through headers and envelopes', async () => {
    const response = await inject({
      method: 'GET',
      url: '/api/v1/divisions?limit=1',
      headers: { 'x-request-id': 'trace-civic-123' }
    });

    expect(response.headers['x-request-id']).toBe('trace-civic-123');
    expect(response.json().meta.requestId).toBe('trace-civic-123');
  });

  it('preserves an explicitly null approver instead of inferring authority from the supervisor chain', async () => {
    const response = await inject({ method: 'POST', url: '/api/v1/scenarios/S001/reveal' });
    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject({
      primaryOwner: { id: 'P021' },
      backup: { id: 'P022' },
      supervisorChain: [{ id: 'P009' }, { id: 'P003' }, { id: 'P002' }, { id: 'P001' }],
      approval: { approver: null, authorityType: 'recommend', authorityLimitApplied: expect.any(String) }
    });
  });

  it('serves built assets and client routes from the same service without shadowing the API', async () => {
    const webRoot = await mkdtemp(join(tmpdir(), 'civic-canopy-web-'));
    await mkdir(join(webRoot, 'assets'));
    await writeFile(join(webRoot, 'index.html'), '<!doctype html><title>Civic Canopy test shell</title>');
    await writeFile(join(webRoot, 'assets', 'app.js'), 'globalThis.__civicCanopy = true;');
    const app = buildApp({ webRoot });
    try {
      const clientRoute = await app.inject({ method: 'GET', url: '/directory' });
      expect(clientRoute.statusCode).toBe(200);
      expect(clientRoute.headers['content-type']).toContain('text/html');
      expect(clientRoute.body).toContain('Civic Canopy test shell');

      const clientRouteHead = await app.inject({ method: 'HEAD', url: '/directory' });
      expect(clientRouteHead.statusCode).toBe(200);
      expect(clientRouteHead.headers['content-type']).toContain('text/html');
      expect(clientRouteHead.body).toBe('');

      const asset = await app.inject({ method: 'GET', url: '/assets/app.js' });
      expect(asset.statusCode).toBe(200);
      expect(asset.headers['content-type']).toContain('javascript');

      const health = await app.inject({ method: 'GET', url: '/api/v1/health' });
      expect(health.statusCode).toBe(200);
      expect(health.json()).toMatchObject({ status: 'ok' });
    } finally {
      await app.close();
      await rm(webRoot, { recursive: true, force: true });
    }
  });

  it('emits a restrictive browser security baseline without wildcard CORS', async () => {
    const response = await inject({ method: 'GET', url: '/api/v1/health' });

    expect(response.headers['content-security-policy']).toContain("default-src 'self'");
    expect(response.headers['content-security-policy']).not.toContain('upgrade-insecure-requests');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toMatch(/^(DENY|SAMEORIGIN)$/u);
    expect(response.headers['referrer-policy']).toBeTruthy();
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('exposes event-loop telemetry only when the benchmark hook is explicitly supplied', async () => {
    const hidden = await inject({ method: 'GET', url: '/__benchmark/event-loop' });
    expect(hidden.statusCode).toBe(404);

    const monitored = buildApp({ benchmarkMetrics: { eventLoopDelayP95Ms: () => 12.5 } });
    try {
      const response = await monitored.inject({ method: 'GET', url: '/__benchmark/event-loop' });
      expect(response.statusCode).toBe(200);
      expect(response.headers['cache-control']).toBe('no-store');
      expect(response.json()).toEqual({ eventLoopDelayP95Ms: 12.5 });
    } finally {
      await monitored.close();
    }
  });
});