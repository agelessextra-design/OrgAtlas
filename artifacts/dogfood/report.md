# Civic Canopy final dogfood report

**Date:** 2026-07-24  
**Target:** `http://127.0.0.1:4173`  
**Build:** final local production build served by Fastify

## Executive summary

Civic Canopy was manually and automatically dogfooded across its core administrative workflows. No open critical, high, or medium product defects remain in the tested scope.

Release-blocking defects found during dogfood were corrected and regression-tested:

1. Unsupported “High confidence” copy was replaced by “Evidence-ranked match.”
2. The production bundle no longer embeds the canonical dataset.
3. The organization map now opens on the reporting root under alphabetized API ordering.
4. Practice inbox subjects open the intake instead of bypassing directly to routing.
5. Saved motion preferences are restored and preserved by demo reset.
6. Official service-name casing was normalized throughout profile copy.
7. Person-profile horizontal overflow at 320, 768, and 1024 px was fixed without clipping.
8. WebKit local HTTP loading was fixed by removing the deployment-inappropriate `upgrade-insecure-requests` CSP directive while retaining the restrictive CSP baseline.
9. Active emergencies now produce a deterministic safety stop and are not placed in the ordinary administrative queue.

## Scope exercised

- Route composer, procurement example, deterministic result, evidence, alternatives, approval boundary, continuity backup, and no-match recovery.
- Directory search, zero-result recovery, profile navigation, long profile content, supervisor chain, backup limits, and position description.
- Visual organization overview, full accessible hierarchy, selected-person synchronization, and inspector.
- Practice inbox, intake inspection, answer-hidden state, role selection, comparison, and route-prefill action.
- About, synthetic-data disclosure, limitations, persisted motion preference, reset confirmation, and ambience default-off.
- Direct-link refresh for profiles and position descriptions.
- Desktop and phone visual layouts.
- Keyboard/semantic states indirectly through role-based Playwright workflows and axe scans.
- Console errors/warnings, page errors, same-origin request failures, and HTTP error responses through the automatic Playwright fixture.

## Final visual evidence

- `screenshots/route-1440.png` — desktop routing desk.
- `screenshots/org-1440.png` — desktop organization overview with Director selected.
- `screenshots/practice-1440.png` — practice intake before answer reveal.
- `screenshots/profile-320.png` — full 320 px profile after overflow correction.
- `screenshots/about-320.png` — phone About/accessibility page.

## Final automated browser evidence

- 88/88 Playwright tests passed across Chromium, Firefox, WebKit, and mobile Chromium.
- Axe scans found no critical or serious violations on route idle/result, directory, profile, organization, practice, and About states.
- Strict document-width checks passed at 320, 375, 768, 1024, and 1440 px across seven critical pages in every browser project.
- Reduced-motion computed-duration checks passed in all browser projects.
- Console/page/request cleanliness passed on every final browser test.

## Non-blocking observations

1. The 55-case practice inbox is intentionally complete but long. Search or difficulty/division filters would improve future production usability; the current demo remains usable because representative scenarios are near the top and direct links are stable.
2. At 320 px, the long synthetic profile email wraps across two lines. It remains readable and does not cause document overflow.
3. The visual organization stage is an executive overview; the synchronized hierarchy list is the complete 75-role representation. Copy accurately signals “75 roles · accessible hierarchy.”
4. The product is a fictional demonstration. Authentication, editing, HRIS/ticketing integrations, policy authority, and hosted operational reliability are deliberately out of scope and disclosed in-product.

## Release decision

**PASS for a local, synthetic sales demonstration and pilot package.** This is not a claim of production uptime, legal authority, or municipal-system readiness without authentication, deployment, operational monitoring, and customer-specific governance work.
