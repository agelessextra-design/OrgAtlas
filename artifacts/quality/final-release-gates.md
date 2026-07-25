# Civic Canopy final release gates

**Date:** 2026-07-24  
**Decision:** PASS for local synthetic sales demonstration and pilot packaging

## Canonical data and deterministic routing

- `npm run validate:data`: PASS
- 75 people in exact `1 / 1 / 6 / 12 / 55` hierarchy
- 12 divisions
- 55 scenarios and 55 Supervisor assignments
- Sales-demo quality checks: 6/6 passed
- Canonical route-quality checks: 55/55 expected owners ranked first

## Repository verification

Command: `npm run verify`

- Vitest files: 8/8 passed
- Vitest tests: 47/47 passed
- TypeScript: PASS
- ESLint with zero warnings: PASS
- Vite production build: PASS
- JavaScript bundle: 269,962 raw bytes; 83,077 gzip bytes
- CSS bundle: 17.53 kB raw; 4.57 kB gzip
- Bundle budget: PASS (`350,000` raw / `220,000` gzip total JavaScript limits)

## Browser, workflow, accessibility, and responsive gates

Command: `npx playwright test`

- 88/88 passed in the final matrix
- Projects: Chromium, Firefox, WebKit, mobile Chromium
- Core workflows: routing, active-emergency stop, directory → profile → position, organization selection, practice comparison, deep-link refresh, directory no-match, routing no-match, ambience default-off
- Axe states: route idle, route result, directory, profile, organization, practice, About
- Blocking axe violations: 0 critical / 0 serious
- Widths: 320, 375, 768, 1024, 1440 px
- Pages checked at every width: route, directory, profile, position, organization, practice, About
- Horizontal overflow failures: 0
- Reduced-motion gate: PASS
- Console errors/warnings, uncaught page errors, same-origin failed requests, and same-origin HTTP 4xx/5xx on passing flows: 0

Defects found and fixed during this gate:

1. Person profile overflow at 320, 768, and 1024 px.
2. WebKit local asset/API failure caused by `upgrade-insecure-requests` under an HTTP pilot host.
3. NodeNext axe import and Playwright fixture typing/lint integration.

## Security baseline

- Restrictive CSP with same-origin scripts/styles/connect, no objects, no framing, and no wildcard CORS
- `upgrade-insecure-requests` intentionally omitted because HTTPS upgrading belongs at the deployment proxy and broke WebKit on the supported local HTTP pilot host
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN` or stronger
- Strict-origin-when-cross-origin referrer policy
- Request-ID propagation
- Sanitized 400/404/500 envelopes
- Final `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities

## Strict local release load gate

Command:

```sh
BENCHMARK_METRICS_ENABLED=true HOST=127.0.0.1 PORT=4173 npm start
node scripts/benchmark.mjs --base-url http://127.0.0.1:4173 --profile release
```

Artifact: `artifacts/load/latest.json`

- Requests: 23,757
- Failed requests: 0
- HTTP status: 23,757 × 200
- Throughput: 791.323 requests/second
- p50: 23.482 ms
- p95: 49.210 ms
- p99: 59.036 ms
- Max: 77.013 ms
- Worst endpoint p95: 59.137 ms
- Target RSS after run: 193.516 MiB
- Target event-loop delay p95: 35.488 ms
- Required rules: 7/7 passed
- Gate status: PASS

The telemetry endpoint is absent unless `BENCHMARK_METRICS_ENABLED=true`; it is for controlled local gates, not public deployment.

## Dogfood

See `artifacts/dogfood/report.md` and its screenshots. Manual inspection covered routing, directory/profile, organization, practice, provenance/accessibility/reset, desktop editorial quality, and 320 px mobile layouts.

## Claim boundary

This evidence supports a local synthetic demonstration and pilot package. It does not establish hosted-production uptime, legal authority, authentication/authorization readiness, customer-data governance, integration correctness, or municipal policy validity.
