# Civic Canopy — Test Plan

## 1. Strategy

Tests are behavior-first and layered around risk. The pure data/routing domain gets exhaustive fast tests; REST contracts use Fastify injection; a small Playwright matrix proves critical browser workflows. Every implementation slice must demonstrate a meaningful failing test before production code is added, then pass that test and the affected suite before refactoring.

No release gate may depend on a person visually inspecting output. Manual exploratory testing is useful but non-blocking; all gates below produce a non-zero exit code and CI artifact on failure.

## 2. Test projects and ownership

| Layer | Location | Tool | Purpose |
|---|---|---|---|
| Data | `packages/domain/test/data/`, `scripts/validate-data.ts` | Vitest + Zod | exact source integrity and org invariants |
| Domain unit | `packages/domain/test/` | Vitest + V8 coverage | normalization, search, indexes, scoring, ties |
| API integration | `apps/api/test/` | Vitest + `fastify.inject()` | real routes/plugins/contracts, no network port |
| Web component | `apps/web/src/**/*.test.tsx` | Testing Library + Vitest/jsdom | keyboard interaction and state rendering |
| E2E | `tests/e2e/` | Playwright | production build through real HTTP/browser |
| Accessibility | E2E specs | axe + Playwright | automated WCAG checks and keyboard behavior |
| Load | `scripts/benchmark.ts` | autocannon | reproducible local API latency/throughput |
| Bundle | `scripts/bundle-budget.ts` | Node script | compressed JS/CSS and chunk limits |

Tests use deterministic builders from `packages/test-data`; production data is loaded only by explicit data/contract tests and production-like E2E. No snapshots for routing results, API bodies, or large DOM trees—assert meaningful fields and scores directly.

## 3. Vertical TDD protocol

For each behavior:

1. Add one smallest failing unit, integration, component, or E2E test at the lowest layer that proves the requirement.
2. Run only that test and record an expected assertion failure, not a syntax/configuration error.
3. Add minimal production code.
4. Run the focused test, then the affected project.
5. Refactor only while green; add the next behavior in a new cycle.

Recommended tracer bullets:

1. invalid 74-person fixture fails -> valid exact-75 source passes;
2. `GET /health` -> production server boots;
3. one person search -> directory renders the same result;
4. person detail -> complete description page + not-found state;
5. org endpoint -> accessible tree -> visual graph;
6. one routing scenario -> exact score/explanation -> routing desk display;
7. tie/no-match/malformed input -> deterministic/error UI;
8. practice scenario -> prefill -> route -> reset;
9. production static server -> client deep link;
10. security, accessibility, responsive, performance, and bundle gates.

A pull request checklist must require the author to state the test that was observed red. CI cannot prove historical RED, but reviewers reject production behavior without a corresponding behavioral test.

## 4. Required test cases

### 4.1 Data integrity

Assert the canonical source:

- parses under the strict schema and contains exactly 75 people;
- has unique stable IDs and case-insensitive public emails;
- has no unknown keys, dangling manager/division IDs, self-manager, cycles, or unreachable active people;
- has at least one org root and valid active headcount totals;
- gives every person nonblank name/title/division and a full `jobDescription` (minimum 80 trimmed characters, minimum 12 words, not matching `TBD|TODO|placeholder|lorem ipsum` case-insensitively);
- gives every active person at least one responsibility and no duplicate normalized responsibility/service/keyword within a person;
- contains only approved public-contact fields and no fixture-only flags;
- generates the same digest and derived indexes on two consecutive runs.

Mutation fixtures must separately trigger each invariant so the validator is proven to reject bad data.

### 4.2 Domain unit

Cover normalization (diacritics, punctuation, whitespace, case), stop-word handling, synonym expansion, prefix search ordering, filters, stable pagination, org depth/roots, and immutable index behavior.

Routing table tests assert exact component totals and final rank for:

- exact responsibility phrase;
- service-only and keyword-only matches;
- title-only evidence cannot exceed low confidence;
- synonym match equals its canonical concept;
- optional exact division boost and no omitted-division penalty;
- inactive exclusion and zero-core-evidence penalty;
- score clamp/rounding;
- high/medium/low boundaries immediately below/at thresholds;
- coverage and lead-margin confidence rules;
- deterministic tie-break by responsibility evidence, coverage, name, then ID;
- no-match fallback, empty meaningful tokens, duplicate tokens, and maximum input length;
- repeatability over 100 runs and unchanged output under input-record permutation.

Use table-driven tests and curated golden scenarios. Property tests are unnecessary for 75 records; permutation/repetition tests cover the material determinism risk without adding another dependency.

### 4.3 API integration

Against the fully registered app via `fastify.inject()`:

- every endpoint validates status, content type, shared response schema, request ID, and deterministic body excluding request ID/uptime;
- collection pagination has stable totals, bounds, empty page behavior, and URL-encoded queries;
- person/org/scenario unknown IDs return sanitized `404` problems;
- routing validates exact score/explanation, `topK`, no-match, and algorithm version;
- malformed JSON, unknown keys, wrong types, too-short/long text, invalid limits, unsupported media, and oversized body map to the specified `400/413/415` problem details;
- simulated repository/domain exceptions produce generic `500` without source text, path, stack, email, phone, or case text;
- rate limiting returns `429` and recovery headers; tests use an isolated limiter/config;
- production headers include CSP, nosniff, frame protection, referrer policy, and no wildcard CORS;
- ETags produce `304` for immutable aggregates and differ when a fixture digest differs;
- non-API production deep links return SPA HTML; unknown `/api/v1/*` never does.

Validate every success and error body against Zod contract schemas. Start one real ephemeral-port smoke server only in the E2E setup; route integration should stay in-process.

### 4.4 Component and E2E workflows

Playwright runs against `npm run build` + production `npm start`, not Vite dev mode. Required flows:

1. **Routing desk:** enter case, optionally select division, submit, inspect ranked result and component explanation, reset; keyboard-only equivalent.
2. **No match/error:** valid no-match explains fallback; intercepted `429`, `500`, timeout/network failure expose appropriate message and retry/reset without infinite spinner.
3. **Directory/profile:** search, filter, paginate, open a profile, verify full description, navigate back preserving useful query state, visit unknown ID.
4. **Org explorer:** text/tree mode is fully usable by keyboard; visual node selection opens the same profile; reduced motion disables transitions.
5. **Practice inbox:** open scenario, prefill routing desk, route it, then return/reset without scenario mutation.
6. **Deep links:** directly load `/people/:id`, `/org`, `/practice`, and refresh each successfully.

Prefer role/name/test-visible-text locators. `data-testid` is limited to graph/canvas elements with no stable semantic locator. No arbitrary sleeps; wait on responses or visible state.

## 5. Machine-checkable release gates

These thresholds are mandatory on the protected branch. CI stores JUnit, coverage, Playwright traces/screenshots on failure, Lighthouse output, load JSON, and bundle reports.

### Data gate

Command: `npm run validate:data`

- exit code 0;
- exactly 75 people;
- zero schema/invariant warnings or errors;
- all integrity assertions in §4.1 pass.

### Unit/component gate

Command: `npm run test:unit -- --coverage`

- zero failed, skipped, `todo`, or quarantined tests;
- domain `statements >= 95%`, `branches >= 90%`, `functions >= 95%`, `lines >= 95%`;
- web component code `statements >= 85%`, `branches >= 80%`, `functions >= 85%`, `lines >= 85%`;
- routing engine and data validator each `100%` branch and line coverage;
- zero unhandled rejections and zero test-runner warnings.

Coverage is a floor, not evidence by itself; required cases remain named gates.

### API integration gate

Command: `npm run test:api`

- all endpoint/method/error cases in §4.3 pass;
- every observed JSON body validates against the shared schema;
- zero open handles, unhandled rejections, leaked listeners, or server log entries at error level except errors intentionally induced and captured by a test sink.

### E2E gate

Command: `npm run test:e2e`

- all required workflows pass on current stable **Chromium, Firefox, and WebKit** desktop projects;
- smoke workflows (routing, directory/profile, practice) also pass on one mobile Chromium project;
- zero retries in the release job (`retries: 0`); no skipped/fixme/only tests;
- Playwright trace, screenshot, and video retained on failure.

### Accessibility gate

Command: `npm run test:a11y` (Playwright subset)

- axe finds zero `critical` or `serious` violations on every main page, modal/panel, populated state, empty state, and error state;
- keyboard-only tests prove skip link, routing form/results, directory filters, org text tree, profile navigation, and practice cards without focus trap or focus loss;
- every input has an accessible name, all informative images have alt text, decorative images are ignored, and status/errors are announced appropriately;
- automated contrast checks pass WCAG AA; visible focus is asserted by computed style/screenshot rule;
- reduced-motion project reports `prefers-reduced-motion: reduce` and asserts animation/transition durations <= `0.01s` for tested interactive regions.

Automated axe does not certify all WCAG conformance; it is the enforceable release floor.

### Responsive-layout gate

Command: `npm run test:responsive`

Capture every primary page and the routing-result/error states at widths **320, 375, 768, 1024, and 1440 CSS px** with a fixed viewport height. Assertions:

- `document.documentElement.scrollWidth <= document.documentElement.clientWidth`;
- primary controls and content bounding boxes remain inside the viewport;
- fixed/sticky regions do not obscure the focused element;
- touch-target test for primary interactive controls is >=44×44 px at 320/375 widths;
- approved Playwright screenshots have no pixel difference above `maxDiffPixelRatio: 0.002` on the pinned CI image.

Visual baselines are updated only in a dedicated reviewed commit; no platform-local baseline generation.

### Console/error gate

Integrated into all E2E projects:

- fail immediately on any uncaught page error, unhandled rejection, `console.error`, CSP violation, failed same-origin request, or hydration warning;
- fail on `console.warn` unless the exact message is in a small reviewed allowlist (initial allowlist empty);
- expected negative-test responses must be explicitly registered before navigation/action;
- error-state tests in §4.4 pass and reveal no stack, filesystem path, raw case text, email, or phone in UI/problem response.

### API load/performance gate

Command: `npm run test:load`

Environment is recorded in JSON (OS, architecture, logical CPU count, Node version, commit, dataset digest). CI benchmark uses a dedicated runner if available; the documented local reference is a warm Node production process on loopback, no debugger/coverage, one worker, 10-second warm-up, then **30 seconds at concurrency 20**, repeated 3 times per route mix. The script reports the median run and fails if any run has HTTP errors.

Traffic mix: 35% people search, 20% person detail, 15% org/divisions, 25% routing posts using a fixed corpus, 5% scenarios/health.

Release thresholds on the median run:

- p95 latency < **250 ms** and p99 < **750 ms**;
- every individual endpoint p95 < **500 ms**;
- 100% expected 2xx responses, zero socket/timeouts, >= **200 requests/sec** aggregate;
- event-loop delay p95 < **50 ms** and process RSS < **256 MiB** after the run.

This is deliberately stricter than the product requirement of local API p95 <1000 ms. A portable developer smoke profile (`10s`, concurrency 5) must still enforce p95 <1000 ms; it is not the release benchmark.

### Web performance gate

Command: `npm run test:webperf`

Lighthouse CI runs three times against the production build on `/routing`, `/people`, `/org`, and `/practice`; assert the median per page:

- Performance >= 0.85; Accessibility >= 0.95; Best Practices >= 0.95; SEO >= 0.90;
- LCP <= 2.5 s, CLS <= 0.10, total blocking time <= 200 ms on Lighthouse desktop defaults;
- no page performs an external network request.

### Bundle-size gate

Command: `npm run test:bundle`

After `npm run build`, `scripts/bundle-budget.ts` walks emitted assets, excludes source maps, and fails unless:

- initial-route JS <= **220 KiB gzip** total;
- initial-route CSS <= **50 KiB gzip** total;
- any individual JS chunk <= **250 KiB gzip**;
- all emitted JS + CSS <= **650 KiB gzip**;
- org graph code is lazy-loaded and absent from the `/routing` initial chunk manifest;
- source maps are not shipped in the production image (may be retained as private CI artifacts).

The script reads the Vite manifest rather than guessing filenames and emits measured byte counts as JSON.

### Static/build/security gate

Command: `npm run lint && npm run typecheck && npm run build && npm audit --omit=dev --audit-level=high`

- zero lint warnings/errors and zero TypeScript errors;
- clean build from `npm ci` on Node 24;
- zero high/critical production dependency advisories;
- container smoke test runs as non-root, starts with a read-only filesystem, passes `/api/v1/health`, serves a deep link, and shuts down cleanly on SIGTERM within 10 seconds.

## 6. Benchmark implementation details

`scripts/benchmark.ts` must:

1. require an explicit base URL and verify `NODE_ENV=production` health metadata;
2. warm each endpoint and wait for stable health;
3. use a seeded fixed request corpus so POST sizes and query distribution do not drift;
4. run route-specific probes plus the weighted mixed profile;
5. capture latency percentiles, throughput, non-2xx/error counts, event-loop delay, and RSS from a test-only metrics hook enabled only on loopback/test configuration;
6. write `artifacts/load/<commit>.json` and compare numeric values to the gates above;
7. exit non-zero for threshold failure, missing metric, malformed result, or any request error.

Do not compare CI timing directly to a laptop baseline. Trend results on one runner class and treat a >20% p95 regression as a review warning even when absolute gates pass.

## 7. CI order and commands

Fast failures first; deployability last:

```bash
npm ci
npm run validate:data
npm run lint
npm run typecheck
npm run test:unit -- --coverage
npm run test:api
npm run build
npm run test:bundle
npm run test:e2e
npm run test:a11y
npm run test:responsive
npm run test:webperf
npm run test:load
npm audit --omit=dev --audit-level=high
```

E2E, accessibility, responsive, web performance, and load jobs may fan out after a single immutable build artifact is produced. The required status aggregator fails if any job is absent, cancelled, skipped, or unsuccessful.

## 8. Definition of done

A release candidate is done only when all gates in §5 pass from a clean clone and locked dependencies; the production artifact starts as one Node service; the canonical digest identifies the exact 75-person source; routing outputs include reproducible scores/explanations and algorithm version; and failure artifacts are retained. Flaky tests are defects: fix or revert them—never add retries, sleeps, or quarantine to make the release green.
