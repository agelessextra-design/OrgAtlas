# Civic Canopy — Technical Plan

## 1. Decision summary

Build a TypeScript monorepo with one deployable Node service:

- **Web:** React + Vite, rendered as a client-side application.
- **API:** Fastify, serving REST endpoints and the built Vite assets.
- **Domain:** framework-free TypeScript modules shared by API and tests.
- **Data:** one versioned, immutable JSON file containing exactly 75 people; no database in the demo.
- **Routing:** deterministic weighted rules over normalized staff attributes; no external AI or network dependency.
- **Deployment:** one `node` process and one artifact containing `apps/api/dist`, `apps/web/dist`, and the validated data.

This is intentionally simpler than Next.js, a database, or microservices. The data set is small, reads dominate, and transparent local behavior is a product requirement.

## 2. Runtime and exact package choices

Use **Node 22**, **npm workspaces**, ESM, strict TypeScript, and a committed `package-lock.json`. Pin direct dependencies to exact versions when bootstrapping (`npm install --save-exact`); Dependabot/Renovate may update the lockfile only through green CI.

| Concern | Package choice |
|---|---|
| API/server | `fastify`, `@fastify/static`, `@fastify/cors`, `@fastify/helmet`, `@fastify/rate-limit` |
| Validation/contracts | `zod`, `fastify-type-provider-zod` |
| Web | `react`, `react-dom`, `react-router-dom`, `@tanstack/react-query` |
| Forms | native controls plus `react-hook-form` and `@hookform/resolvers` only where a form has cross-field validation |
| Styling | CSS Modules and CSS custom properties; no component framework or runtime CSS-in-JS |
| Org graph | `@xyflow/react`; use a text/tree alternative for keyboard and screen-reader access |
| Unit/integration | `vitest`, `@vitest/coverage-v8`, `fastify.inject()` |
| Component tests | `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom` |
| E2E/accessibility | `@playwright/test`, `@axe-core/playwright` |
| Load/performance | `autocannon` (API), Lighthouse CI via `@lhci/cli` (web) |
| Static quality | `typescript`, `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `prettier` |
| Build utility | `tsx` for one-shot TypeScript scripts |

Do not add Redux, an ORM, a database, WebSockets, a design-system dependency, an LLM SDK, or a separate search engine unless measured requirements outgrow this plan.

## 3. Repository layout

```text
civic-canopy/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── app.ts                 # Fastify factory; no listen side effect
│   │   │   ├── server.ts              # config + listen + graceful shutdown
│   │   │   ├── config.ts
│   │   │   ├── plugins/{security,errors,static}.ts
│   │   │   └── routes/{health,people,divisions,org,routing,scenarios}.ts
│   │   └── test/
│   └── web/
│       ├── src/
│       │   ├── app/                    # router, query client, shell
│       │   ├── pages/{RoutingDesk,OrgExplorer,Directory,Profile,PracticeInbox}/
│       │   ├── components/             # reusable presentational UI
│       │   ├── api/                     # typed fetch client + query hooks
│       │   ├── styles/                  # tokens, reset, global utilities
│       │   └── test/
│       └── public/
├── packages/
│   ├── contracts/src/                  # Zod schemas + inferred DTO types
│   ├── domain/src/                     # models, normalization, indexes, routing engine
│   └── test-data/src/                  # fixtures/builders, never imported in production
├── data/
│   ├── people.json                     # canonical exact 75-person staff source
│   ├── divisions.json                  # canonical division metadata referenced by staff
│   └── scenarios.json                  # curated practice cases, no PII
├── scripts/{validate-data,benchmark,bundle-budget}.ts
├── tests/e2e/
├── package.json
├── tsconfig.base.json
├── playwright.config.ts
└── Dockerfile
```

Dependency direction is `apps -> contracts/domain`; domain must not import Fastify, React, filesystem, or browser APIs.

## 4. Data model and startup validation

`data/people.json` is the sole staff source and is checked into version control. `data/divisions.json` contains only canonical division metadata referenced by `divisionId`; it does not duplicate people. Each staff record must satisfy:

```ts
type Person = {
  id: string;                 // stable kebab-case identifier, unique
  name: string;
  title: string;
  divisionId: string;
  reportsToId: string | null;
  email?: string;             // public work address only
  phone?: string;             // public work number only
  location?: string;
  jobDescription: string;     // full, non-placeholder description
  responsibilities: string[]; // at least one normalized phrase
  services: string[];
  keywords: string[];
  active: boolean;
};
```

Division names/labels are validated from `data/divisions.json`; every staff `divisionId` must resolve and every declared division must have at least one member unless explicitly marked inactive. The schemas must reject unknown keys, duplicate IDs/emails, dangling manager/division references, self-management, management cycles, empty/placeholder descriptions, duplicate normalized tags, and any staff count other than **75**. Every active person must be reachable from an org root. Validation runs in `pretest`, `prebuild`, CI, and synchronously at API startup; invalid data prevents listening.

Never mutate imported records. Parse once, deep-freeze in development/tests, and expose read-only domain types.

## 5. In-memory repository, indexing, and caching

At startup, build an immutable `AtlasSnapshot`:

- `peopleById: Map<string, Person>`
- `divisionById: Map<string, Division>`
- `directReportsByManagerId: Map<string, string[]>`
- `normalizedSearchTextByPersonId: Map<string, string>`
- `routingTermsByPersonId: Map<string, Set<string>>`
- sorted arrays for name, title, and division

Normalization is deterministic: Unicode NFKD, strip combining marks, lowercase, replace punctuation with spaces, collapse whitespace, and tokenize. Keep stop words only for phrase matching; remove them from token scoring. Index aliases/synonyms from a versioned local dictionary in `packages/domain/src/routing/synonyms.ts`.

Because there are 75 records, scan pre-normalized strings rather than add a search engine. Cache only immutable aggregate responses (`divisions`, `org graph`, static scenarios) in memory and return `ETag` plus `Cache-Control: public, max-age=300, stale-while-revalidate=3600`. Person search and routing are cheap and remain uncached server-side; React Query uses 5-minute `staleTime` for immutable catalog data and 30 seconds for searches. Do not cache errors or user-entered case text. Compute the snapshot ETag from a SHA-256 digest produced during build/startup.

## 6. REST contract

All endpoints are under `/api/v1`, JSON UTF-8, and use the shared Zod schemas. Unknown query/body keys are rejected. IDs are URL-encoded strings. Dates, if introduced, are ISO 8601 UTC.

### Common envelopes

Successful collections use:

```json
{ "data": [], "meta": { "requestId": "...", "total": 0, "limit": 20, "offset": 0 } }
```

Single resources use `{ "data": {...}, "meta": { "requestId": "..." } }`. Errors use RFC 9457-style problem details:

```json
{
  "type": "https://civic-canopy.local/problems/validation",
  "title": "Invalid request",
  "status": 400,
  "detail": "One or more fields are invalid.",
  "instance": "/api/v1/routing",
  "requestId": "...",
  "errors": [{ "path": "caseText", "code": "too_small", "message": "..." }]
}
```

No stack, filesystem path, raw Zod object, or submitted case text appears in an error/log.

### Endpoints

| Method and path | Input | Output / behavior |
|---|---|---|
| `GET /api/v1/health` | none | `200 {status:"ok", dataVersion, uptimeSeconds}`; no staff payload |
| `GET /api/v1/people` | `q?` max 120, `divisionId?`, `responsibility?`, `limit?` 1–100 default 20, `offset?` 0+ | stable sort by relevance then name/id when `q`; otherwise name/id |
| `GET /api/v1/people/:id` | person ID | full public profile including complete `jobDescription`; `404` if absent |
| `GET /api/v1/divisions` | none | divisions with active headcount and leader IDs |
| `GET /api/v1/org` | `rootId?`, `depth?` 0–10 default all | normalized `{nodes, edges, roots}`; `404` for unknown root |
| `POST /api/v1/routing` | `{caseText, divisionId?, topK?}`; text 3–2000 chars, `topK` 1–10 default 5 | ranked deterministic recommendations plus explanation |
| `GET /api/v1/scenarios` | `limit?`, `offset?` | scenario summaries, prompts, expected responsibility tags; no hidden expected winner |
| `GET /api/v1/scenarios/:id` | ID | one practice case; `404` if absent |

Routing response contract:

```ts
type RoutingResponse = {
  data: {
    normalizedInput: { tokens: string[]; matchedConcepts: string[] };
    recommendations: Array<{
      rank: number;
      person: PersonSummary;
      score: number; // integer 0..100
      confidence: "high" | "medium" | "low";
      explanation: {
        matchedResponsibilities: string[];
        matchedServices: string[];
        matchedKeywords: string[];
        matchedTitleTerms: string[];
        divisionBoost: number;
        coverage: number;
        penalties: string[];
      };
    }>;
    fallback: null | { reason: "no-strong-match"; suggestedDivisionIds: string[] };
  };
  meta: { requestId: string; algorithmVersion: "route-v1" };
};
```

`POST /routing` returns `200` even for a valid no-match, with an empty/low-confidence list and explicit fallback. Use `400` for malformed syntax/unknown fields, `413` for oversized bodies, `415` for non-JSON, `429` for rate limiting, and `500` only for unexpected faults. `HEAD` may be supplied by Fastify; unsupported methods return `404`/`405` consistently.

## 7. Deterministic routing algorithm (`route-v1`)

### Candidate features

Normalize the case text and expand only exact local synonym concepts. For each active person calculate raw evidence:

1. **Responsibility phrases (45 points):** weighted Jaccard coverage between input concepts and responsibility terms; exact multi-token phrase matches count 1.5× but cap at 45.
2. **Services (25 points):** weighted concept overlap, cap 25.
3. **Curated keywords (15 points):** token/concept overlap, cap 15.
4. **Title terms (5 points):** overlap, cap 5; title alone can never create medium/high confidence.
5. **Requested division (10 points):** +10 exact match; no penalty when omitted.

Apply two penalties: inactive people are excluded; candidates with zero responsibility/service evidence receive `-20`. Clamp raw score to `0..100`, then round to an integer. `coverage` is the fraction of distinct meaningful input concepts matched by responsibility/service/keyword evidence.

### Ranking and confidence

Sort by: score descending, responsibility evidence descending, coverage descending, normalized name ascending, ID ascending. This makes ties reproducible across platforms. Return up to `topK`, omitting score `0` candidates.

- **high:** score >= 70, coverage >= 0.60, and lead over runner-up >= 10
- **medium:** score >= 45 and coverage >= 0.35
- **low:** otherwise
- show `no-strong-match` fallback when first score < 35 or coverage < 0.25

Every score component must be present in the explanation and recomputable from public candidate fields plus the versioned synonym dictionary. Include `algorithmVersion`; golden scenarios pin expected order and component totals. Do not use fuzzy edit distance in v1: it obscures explanations and can create surprising matches. Search may use prefix/substring matching, but routing may not.

## 8. Frontend plan

Routes:

- `/routing` — case text, optional division, ranked recommendations, score breakdown, copy/reset controls.
- `/org` — graph with pan/zoom and an equivalent nested list/tree; selecting a person opens profile detail.
- `/people` and `/people/:id` — filterable directory and complete accessible profile.
- `/practice` — curated inbox/scenario cards that prefill the routing desk without silently selecting a winner.

Use semantic landmarks, real buttons/links, visible focus, a skip link, persistent labels/help text, live regions only for routing completion/errors, and logical heading order. Never communicate score/confidence only by color. At <768px use one column and list/table card transformations without horizontal page scroll; at >=768px use split panes where useful. Touch targets are at least 44×44 CSS px.

Animations are limited to opacity/transform, <=200ms, and disabled under `prefers-reduced-motion: reduce`. Optional audio is absent from the initial critical path; if added, it is off by default, requires an explicit user action, has persistent mute, and never auto-plays.

## 9. Validation and error handling

Use Zod schemas as the source for request, response, data-file, and config validation. Route handlers parse external input, call pure domain functions, and serialize DTOs; they do not contain business rules. Validate outbound API responses in tests and non-production builds.

Central error mapping:

- expected domain errors -> stable problem type/status;
- syntax/schema errors -> sanitized field errors;
- unexpected errors -> generic `500` with request ID; structured server log receives error name/stack, not request body;
- frontend fetch wrapper distinguishes network, timeout, validation, 4xx, and 5xx states and renders a retry action where safe.

Set request timeouts and abort stale search requests. Empty states, no-match, offline/network failure, rate limit, not found, and server failure each get purpose-written UI; never leave a spinner indefinitely.

## 10. Security and privacy controls

- Bind to `127.0.0.1` by default; production host is explicit configuration.
- Helmet CSP: `default-src 'self'`; scripts/styles/fonts/images/connect limited to self (plus `data:` only for explicitly audited images). No `unsafe-eval`; avoid inline scripts/styles.
- CORS disabled in single-origin production; development allowlist is exact (`http://localhost:<vite-port>`), never `*` with credentials.
- API body limit 16 KiB; routing text 2,000 characters; query limits above enforced before domain work.
- Rate limits per IP: 120 requests/minute globally, 30 routing posts/minute; proxy trust configured only for known deployment hops.
- No HTML rendering of source strings; React escaping remains enabled. No `dangerouslySetInnerHTML`.
- Public work contact data only. Never log request bodies, search text, routing case text, email, or phone. Redact authorization/cookie headers even though v1 has no authentication.
- Random request IDs, generic production errors, dependency audit, lockfile, non-root container user, read-only runtime filesystem, graceful SIGTERM, and no writable data endpoint.
- Scenarios are synthetic and contain no personal/sensitive case narratives.

Authentication/RBAC is out of scope because the artifact is read-only and contains approved public data. If deployment crosses that boundary, add identity at the reverse proxy before exposing it; do not improvise app-local passwords.

## 11. Build and deployment

Root scripts (implemented as workspace orchestration):

```json
{
  "engines": { "node": ">=24 <25" },
  "scripts": {
    "dev": "npm-run-all --parallel dev:api dev:web",
    "validate:data": "tsx scripts/validate-data.ts",
    "typecheck": "tsc -b --pretty false",
    "lint": "eslint . --max-warnings=0",
    "test:unit": "vitest run --project unit --coverage",
    "test:api": "vitest run --project api",
    "test:e2e": "playwright test",
    "test:load": "tsx scripts/benchmark.ts",
    "build": "npm run validate:data && npm run typecheck && npm run build --workspaces --if-present",
    "start": "node apps/api/dist/server.js",
    "verify": "npm run validate:data && npm run lint && npm run typecheck && npm run test:unit && npm run test:api && npm run build && npm run test:e2e && npm run test:load"
  }
}
```

Add `npm-run-all2` as a dev dependency for portable parallel local development. Standard commands:

```bash
npm ci
npm run dev
npm run verify
npm run build
NODE_ENV=production HOST=0.0.0.0 PORT=3000 npm start
```

The multi-stage Dockerfile runs `npm ci`, `npm run build`, then copies production dependencies and built assets into a Node 24 slim runtime, uses an unprivileged user, exposes 3000, and health-checks `/api/v1/health`. The API must serve `apps/web/dist` with history fallback for non-API routes and must never rewrite unknown `/api/*` paths to HTML.

## 12. Implementation sequence (vertical TDD)

Each slice follows **RED -> verify expected failure -> minimal GREEN -> full relevant suite -> REFACTOR**. Do not write a horizontal batch of tests or production code first.

1. Workspace/tooling and a failing data-validation test; implement schema and exact-count validator.
2. Health endpoint through Fastify factory; prove API process composition without opening a port.
3. People repository + `GET /people` + directory UI for one fixture; then expand filters/pagination.
4. Person detail endpoint + `/people/:id`, including 404 and complete job description.
5. Divisions and org snapshot endpoints + accessible text tree; then layer the visual graph.
6. One routing golden case from HTTP request through explanation UI; implement the smallest pure scorer.
7. Add one routing feature/edge case per TDD cycle: synonyms, division boost, tie-breakers, no-match, bounds.
8. Scenarios API + practice inbox -> prefilled routing flow.
9. Central problem responses and frontend recovery states, each introduced by a failing API/E2E test.
10. Security headers/limits/rate limits; static production serving and deep-link fallback.
11. Responsive/reduced-motion/accessibility cases, then benchmark/bundle gates and container smoke test.

The release criteria and exact automated gates are defined in `TEST_PLAN.md`.
