# Backend TDD log

## Scope
Implemented only `packages/contracts`, `packages/domain`, and `apps/api` (plus this requested log). Canonical JSON was read but not edited.

## RED → GREEN evidence
- Initial RED: contracts 2/2 failing; domain normalization/search/routing/validation 7/7 failing; API 6/6 failing because placeholders/routes were absent.
- GREEN: strict rich contracts accepted the complete current dataset; normalization, deterministic search, dataset validation, and route-v1 tests passed.
- Added API behavioral coverage for divisions/org, invalid input, no-match, missing IDs, hidden scenario answers, resolved backup/supervisor/approval semantics. Verified the added suite RED (12/12 failed against the route-less app), then GREEN (12/12 passed).
- Added request-ID propagation as a separate cycle: RED received `req-1` instead of `trace-civic-123`; GREEN after configuring Fastify's `requestIdHeader` (1/1 focused test, then full API suite).
- Canonical data changed during implementation. Re-inspected immediately before final verification: 75 people, 12 divisions, 55 scenarios; updated strict contracts for `backupScope`, `backupReason`, and `backupAuthorityLimit`, plus the expanded scenario authority/practice fields.

## Final verification
- `npm run test:unit`: PASS — 6 files, 20 tests.
- `npm run test:api`: PASS — 1 file, 13 tests.
- Owned workspace typechecks (`tsc -p` for contracts/domain/api): PASS.
- Owned workspace lint (`eslint packages/contracts packages/domain apps/api --max-warnings=0`): PASS.
- Root `npm run typecheck`: BLOCKED by 3 pre-existing/out-of-scope `apps/web/src/app/data.ts` JSON import-attribute errors.
- Root `npm run lint`: BLOCKED by 14 out-of-scope web errors (`App.tsx`, `data.ts`, `src/test/setup.ts`).

## Implemented behavior
Strict/version-tolerant rich Zod contracts; structural and referential dataset validation; Unicode normalization; deterministic max-score search; explainable strong-match `route-v1` routing with explicit fallback; resolved org nodes/trees; immutable validated in-memory data; stable pagination; health, people, divisions, org, scenarios, and routing endpoints; sanitized 400/404/500 envelopes; generated/propagated request IDs; scenario summary answer redaction and detail authority semantics.
