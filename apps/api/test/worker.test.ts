import { describe, expect, it, vi } from 'vitest';
import worker, { type WorkerEnv } from '../src/worker.js';

const assets = (): WorkerEnv['ASSETS'] => ({
  fetch: vi.fn(() => Promise.resolve(new Response('asset', { status: 200 })))
});

describe('Cloudflare Worker adapter', () => {
  it('serves API health without delegating to static assets', async () => {
    const staticAssets = assets();

    const response = await worker.fetch(
      new Request('https://orgatlas.cityaipolicy.org/api/v1/health'),
      { ASSETS: staticAssets }
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: 'ok' });
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(response.headers.get('x-request-id')).toBeTruthy();
    expect(staticAssets.fetch).not.toHaveBeenCalled();
  });

  it('serves the canonical people collection from the Worker runtime', async () => {
    const response = await worker.fetch(
      new Request('https://orgatlas.cityaipolicy.org/api/v1/people?limit=100'),
      { ASSETS: assets() }
    );

    expect(response.status).toBe(200);
    const body = await response.json() as { data: unknown[]; meta: { total: number } };
    expect(body.data).toHaveLength(75);
    expect(body.meta.total).toBe(75);
  });

  it('preserves the active-emergency stop in Worker routing', async () => {
    const response = await worker.fetch(
      new Request('https://orgatlas.cityaipolicy.org/api/v1/routing', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ caseText: 'There is an active fire happening right now', topK: 3 })
      }),
      { ASSETS: assets() }
    );

    expect(response.status).toBe(200);
    const body = await response.json() as { data: { recommendations: unknown[]; fallback: { reason: string } } };
    expect(body.data.recommendations).toEqual([]);
    expect(body.data.fallback.reason).toBe('active-emergency');
  });

  it('serves the frontend collection and explicit scenario-reveal contracts', async () => {
    const env = { ASSETS: assets() };
    const [divisionsResponse, scenariosResponse, revealResponse] = await Promise.all([
      worker.fetch(new Request('https://orgatlas.cityaipolicy.org/api/v1/divisions?limit=100'), env),
      worker.fetch(new Request('https://orgatlas.cityaipolicy.org/api/v1/scenarios?limit=100'), env),
      worker.fetch(new Request('https://orgatlas.cityaipolicy.org/api/v1/scenarios/S004/reveal', { method: 'POST' }), env)
    ]);

    expect(divisionsResponse.status).toBe(200);
    expect(((await divisionsResponse.json()) as { data: unknown[] }).data).toHaveLength(12);
    expect(scenariosResponse.status).toBe(200);
    expect(((await scenariosResponse.json()) as { data: unknown[] }).data).toHaveLength(55);
    expect(revealResponse.status).toBe(200);
    const reveal = (await revealResponse.json()) as { data: { primaryOwner: unknown; approval: { approver: unknown } } };
    expect(reveal.data.primaryOwner).toBeTruthy();
    expect(reveal.data.approval).toHaveProperty('approver');
  });

  it('returns JSON for unknown API routes and delegates browser routes to static assets', async () => {
    const staticAssets = assets();
    const env = { ASSETS: staticAssets };

    const apiResponse = await worker.fetch(new Request('https://orgatlas.cityaipolicy.org/api/v1/missing'), env);
    const browserResponse = await worker.fetch(new Request('https://orgatlas.cityaipolicy.org/directory'), env);

    expect(apiResponse.status).toBe(404);
    expect(apiResponse.headers.get('content-type')).toContain('application/json');
    expect(browserResponse.status).toBe(200);
    expect(await browserResponse.text()).toBe('asset');
    expect(staticAssets.fetch).toHaveBeenCalledTimes(1);
  });

  it('preserves the public profile, division-detail, and organization endpoints', async () => {
    const env = { ASSETS: assets() };
    const [personResponse, divisionResponse, orgResponse, orgNodeResponse] = await Promise.all([
      worker.fetch(new Request('https://orgatlas.cityaipolicy.org/api/v1/people/P001'), env),
      worker.fetch(new Request('https://orgatlas.cityaipolicy.org/api/v1/divisions/FIN'), env),
      worker.fetch(new Request('https://orgatlas.cityaipolicy.org/api/v1/org'), env),
      worker.fetch(new Request('https://orgatlas.cityaipolicy.org/api/v1/org/P001'), env)
    ]);

    expect(personResponse.status).toBe(200);
    expect(((await personResponse.json()) as { data: { id: string; relationships: unknown } }).data).toMatchObject({ id: 'P001' });
    expect(divisionResponse.status).toBe(200);
    expect(((await divisionResponse.json()) as { data: { id: string; supervisors: unknown[] } }).data.supervisors).toHaveLength(5);
    expect(orgResponse.status).toBe(200);
    expect(((await orgResponse.json()) as { data: unknown[] }).data).toHaveLength(1);
    expect(orgNodeResponse.status).toBe(200);
    expect(((await orgNodeResponse.json()) as { data: { person: { id: string } } }).data.person.id).toBe('P001');
  });
});
