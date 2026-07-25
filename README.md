# Civic Canopy

Civic Canopy is a synthetic municipal Parks & Recreation responsibility and authority atlas. It combines a 75-role directory, deterministic request routing, reporting and continuity context, full position descriptions, and a 55-case practice inbox in one local TypeScript service.

> **Demo truth:** Every person, contact, request, policy boundary, and organizational record is fictional. Civic Canopy is a sales-quality pilot demonstration, not a live government directory or source of legal or operational authority.

## What the demo proves

- Plain-language intake can route deterministically to an accountable coordinator with inspectable evidence.
- Coordination, continuity coverage, reporting relationships, and approval authority can remain explicitly distinct.
- A complete municipal responsibility corpus can support directory search, org exploration, position descriptions, and safe practice workflows.
- The experience can run without external AI, generated imagery, runtime asset dependencies, or opaque model decisions.

Canonical scope:

- 75 people: 1 Director, 1 Assistant Director/COO, 6 Senior Managers, 12 Division Heads, and 55 Supervisors.
- 12 Parks & Recreation divisions.
- 55 practice scenarios, one for every Supervisor.
- Deterministic `route-v1` routing with a 55/55 expected-owner quality gate.

## Requirements

- Node.js 22
- npm 10+
- macOS, Linux, or Windows for the application
- Playwright-supported host for the full browser matrix

## Install and verify

```sh
npm ci
npm run verify
npx playwright install chromium firefox webkit
npm run test:e2e
```

`npm run verify` performs canonical-data validation, all Vitest suites, strict TypeScript checking, ESLint, a Vite production build, and the raw/gzip bundle gate.

## Run the product

```sh
npm run build
HOST=127.0.0.1 PORT=3000 npm start
```

Open <http://127.0.0.1:3000/route>.

The Fastify process serves both the SPA and `/api/v1`. Client-side deep links are handled by the same service. `HOST` defaults to `127.0.0.1`; `PORT` defaults to `3000` and must be an integer from 1 through 65535.

For a shared pilot host, place the process behind an HTTPS reverse proxy and set `HOST=0.0.0.0`. Authentication, authorization, audit logging, editing, backups, customer tenancy, and operational monitoring must be designed before using customer data.

## 6–8 minute sales-demo path

1. **Frame the problem (30 seconds).** Point out the persistent synthetic-data disclosure and explain that the atlas distinguishes coordination from approval authority.
2. **Route a request (90 seconds).** On `/route`, use “A program needs equipment delivered before fiscal close.” Show Parker Bidwell, evidence-ranked matching, approval boundary, continuity backup, and evidence.
3. **Inspect the role (75 seconds).** Open Parker’s profile and position description. Show purpose, duties, decision rights, approval limits, escalation triggers, supervisor chain, and backup limitation.
4. **Explore the organization (60 seconds).** Open `/org`, select a role in the accessible hierarchy, and show synchronized reporting context.
5. **Practice safely (90 seconds).** Open the Year-end purchase request. Explain that the expected answer is hidden, select a role, compare, then use the explicit route action.
6. **Close on governance (45 seconds).** Open `/about`; show synthetic provenance, deterministic limitations, optional motion/audio preferences, and reset behavior.

## Canonical-data customization

Canonical sources live in:

- `data/people.json`
- `data/divisions.json`
- `data/scenarios.json`

After any replacement or transformation, run:

```sh
npm run validate:data
npm test
```

Do not infer an approver from a reporting chain. An explicit nullable approver must remain `null`. Every Supervisor continuity backup must remain in the same division and carry a documented scope, reason, and authority limitation. The current validator intentionally enforces the exact 75-person demonstration shape; a configurable multi-customer product should externalize those tenant rules rather than weakening this corpus gate.

## Performance gate

Smoke test an already-running service:

```sh
node scripts/benchmark.mjs --base-url http://127.0.0.1:3000 --profile smoke
```

The strict release profile requires target event-loop telemetry. It is disabled in normal operation and exposed only when explicitly enabled:

```sh
BENCHMARK_METRICS_ENABLED=true HOST=127.0.0.1 PORT=4173 npm start
node scripts/benchmark.mjs --base-url http://127.0.0.1:4173 --profile release
```

Do not enable the benchmark hook on a public deployment. The latest measured artifact is `artifacts/load/latest.json`.

## Architecture

```text
apps/web            React + Vite client
apps/api            Fastify API, CSP/security headers, static SPA host
packages/contracts  Strict Zod data contracts
packages/domain     Validation, search, routing, and org resolution
packages/test-data  Test support
scripts             Data, bundle, and load gates
data                Canonical synthetic corpus
tests/e2e           Playwright workflow, axe, responsive, and console gates
```

The domain layer has no React or Fastify dependency. Production browser startup loads API envelopes rather than embedding the canonical dataset in JavaScript.

## Quality evidence

- `artifacts/quality/final-release-gates.md`
- `artifacts/load/latest.json`
- `artifacts/dogfood/report.md`
- `artifacts/tdd-red.txt`
- `artifacts/backend-tdd.md`
- `artifacts/frontend-tdd.md`

## Deliberate R1 limitations

R1 has no authentication, editing, live HRIS/directory/ticketing integration, messaging, policy authority, external AI service, analytics export, or customer tenancy. Active emergencies must never be routed through an ordinary administrative queue. Human review remains mandatory for approvals, safety, emergencies, eligibility, staffing, finance, policy, and official communications.

Measured local performance does not guarantee hosted-production latency, uptime, or error rate.
