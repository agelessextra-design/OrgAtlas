# Civic Canopy frontend TDD record

## Scope

Frontend-only work in `apps/web`. Canonical data and backend/domain contracts were treated as read-only dependencies.

## Baseline

- `npx vitest run --project web` — GREEN, 7 tests passed.
- `npm run typecheck` — RED: NodeNext JSON imports lacked import attributes.
- `npm run lint` — RED: 14 strict lint failures, primarily confusing void expressions and unnecessary assertions.

## Vertical cycles

### Explainable request routing

- RED: added `routes a request into an explainable owner, authority, coverage, evidence, and alternatives result`.
- Command: `npx vitest run --project web -t "routes a request into"`.
- Observed failure: no submit behavior and no `Route found` heading.
- GREEN: added injectable deterministic local routing adapter, submit lifecycle, no-match/error handling, primary responsible role, approval boundary, escalation context, continuity backup disclaimer, evidence, and ranked alternatives.
- Re-run: 1 passed, 7 skipped.

### Practice comparison and demo trust

- Added focused behavior coverage for realistic practice intake, deliberate comparison reveal, authority semantics, synthetic provenance, limitations, preferences, reset, and ambience default-off.
- Initial full run exposed three regressions: disabled empty composer action, duplicate model-route accessible headings, and changed practice prefill behavior.
- GREEN: restored enabled composer behavior with guarded submit, gave feedback headings unique accessible names, and preserved the seeded title-to-route prefill while adding an explicit `Inspect intake` action.

### Production boundary and quality gates

- Replaced NodeNext-incompatible JSON imports with import attributes.
- Implemented `{ data, meta }` envelope parsing for people, divisions, scenario summaries/details, and routing.
- Production bootstrap uses `BrowserRouter` and HTTP clients; tests use `MemoryRouter` only when `initialEntries` is injected.
- Final frontend suite: 10 tests passed.

## Verification

- `npx vitest run --project web` — GREEN, 10/10.
- `npm run typecheck` — GREEN.
- `npm run lint` — GREEN, zero warnings.
- `npm run --workspace @civic-canopy/web build` — GREEN.
- Headless Playwright runtime inspection with API envelopes at 320, 768, 1024, and 1440 px — route page loaded at every size, no horizontal document overflow; mobile header displayed below 1024 px and desktop rail mode at 1024 px and above.
