# Civic Canopy browser release gates

> **Historical pre-remediation run.** This report preserves the original RED evidence for the profile-overflow defect and missing browser engines. Both were corrected. The authoritative final result is `final-release-gates.md`, where the complete matrix passes 88/88.

## Scope added

Playwright coverage now includes:

- Core workflows: public procurement routing example, directory search → person profile → full position description, accessible organization-tree selection, hidden practice answer → comparison, direct-link refresh, directory and routing no-match recovery, and ambience default-off.
- An automatic console-cleanliness fixture that fails on `console.error`, `console.warning`, uncaught `pageerror`, failed same-origin requests, and same-origin HTTP responses with status 400 or higher.
- axe-core scans blocking `critical` and `serious` WCAG 2 A/AA and WCAG 2.1 A/AA violations on route idle, route result, directory, profile, organization map, practice case, and about.
- Document-width overflow gates at 320, 375, 768, 1024, and 1440 CSS pixels across route, directory, profile, position, organization, practice, and about pages.
- A reduced-motion gate asserting computed animation/transition durations are at most 0.01 ms and root scroll behavior is `auto`.

All tests use role/name-based locators and event/condition waits; there are no fixed-duration waits.

## Commands and exact outcomes

| Command | Outcome |
| --- | --- |
| `npx playwright test --list` | PASS — 84 tests discovered in 3 spec files across 4 projects. |
| `npm run typecheck` | PASS — exit 0. |
| `npx playwright test tests/e2e/workflows.spec.ts --project=chromium --project=mobile-chromium` | PASS — 16 passed in 4.8 s. |
| `npx playwright test --project=chromium --project=mobile-chromium` | FAIL — 36 passed, 6 failed in 10.4 s. All 6 failures are the same real profile horizontal-overflow defect at 320, 768, and 1024 in both projects. |
| `npx playwright test` | BLOCKED/FAIL — 36 passed, 48 failed in 13.0 s: 6 responsive product failures on the installed Chromium projects, plus all 21 Firefox and all 21 WebKit cases unable to launch because those browser executables are absent. |

A targeted ESLint invocation for `tests/e2e` could not lint the new files because the repository ESLint project service does not include `tests/e2e` in its TypeScript project (`was not found by the project service`). Playwright successfully compiled and ran the specs.

## Passing gates on installed engines

Chromium and mobile Chromium passed all of the following:

- 16/16 workflow tests.
- 14/14 axe tests; no blocking critical/serious violations were found on the required states/pages.
- 2/2 reduced-motion assertions.
- Responsive checks at 375 and 1440.
- Automatic console/page-error/request cleanliness on every passing test.

## Release blockers found

### 1. Person profile horizontally overflows at three required widths

Route: `/people/P024`

| Viewport | Chromium measured body/document width | Mobile Chromium measured body/document width |
| --- | --- | --- |
| 320 | 340 / 340 | 340 / 340 |
| 768 | 788 / 788 | 788 / 789 |
| 1024 | 1031 / 1031 | 1031 / 1031 |

The assertions remain strict (`scrollWidth <= clientWidth`) and were not weakened. Diagnostic DOM measurements identify the profile header/contact content as the source:

- At 320 px, `.identity-row` extends to approximately 340 px.
- At 768 and 1024 px, contact-list `<dd>` values, including `parker.bidwell@civiccanopy.gov`, extend beyond the viewport to approximately 788 px and 1031 px respectively.
- The same page passes at 375 and 1440 px.

Failure evidence is retained under `test-results/responsive-critical-pages-do-not-overflow-*` (screenshots, video, traces, and error context).

### 2. Firefox and WebKit binaries are missing

Playwright 1.61.1 expected these absent executables:

- Firefox: `/Users/Hermes/Library/Caches/ms-playwright/firefox-1532/firefox/Nightly.app/Contents/MacOS/firefox`
- WebKit: `/Users/Hermes/Library/Caches/ms-playwright/webkit-2311/pw_run.sh`

Exact install requirement before rerunning the cross-browser gate:

```sh
npx playwright install firefox webkit
npx playwright test
```

Dependencies were not installed as required by task scope.

## Release decision

**FAIL / not release-ready.** Workflow, accessibility, console cleanliness, and reduced-motion gates pass on installed Chromium engines, but the person-profile overflow is a product release blocker and Firefox/WebKit remain unexecuted until their Playwright binaries are installed.
t > **Superseded by final-release-gates.md** — This report was generated before the active-emergency stop, practice answer concealment, profile context-aware back-links, org-map dead-control removal, route-integrity fixes, and the full 88/88 cross-browser matrix on the post-safety build were completed. The superseding release gate at `artifacts/quality/final-release-gates.md` is the authoritative record.
>
