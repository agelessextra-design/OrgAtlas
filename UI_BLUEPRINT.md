# Civic Canopy — UI Blueprint

**Status:** implementation-ready interaction and visual specification  
**Applies to:** R1 — Synthetic Atlas  
**Source of truth reviewed:** `PRODUCT_SPEC.md`, `DESIGN_SYSTEM.md`, `TECHNICAL_PLAN.md`, `DATA_DICTIONARY.md`, and validated JSON in `data/`  
**Implementation target:** React, React Router, CSS Modules, CSS custom properties, local SVG, optional Web Audio; no runtime external network

---

## 1. Experience direction

Civic Canopy is a responsibility atlas, not a chatbot and not an analytics dashboard. The UI should feel like a precise municipal field atlas opened at dusk: a deep, quiet surface; warm trail markers that identify the next useful action; and restrained topographic structure that helps users orient without competing with names, roles, authority, or evidence.

The memorable moment is not a giant landing-page hero. It is the transition from an ambiguous request into a legible route: **responsible role → approval boundary → coverage → evidence**. The visual language makes that sequence tangible while staying sober enough for a sales-quality public-sector demo.

### 1.1 Design posture

- Use dense, aligned work surfaces, dividers, and rows before cards.
- Use trail amber once per local action group, primarily for the next action and selected route.
- Use creek teal for reporting lineage, secondary selection, and informational relationships.
- Keep page titles editorial but compact: Newsreader at 36 px desktop / 28 px mobile, never billboard scale.
- Treat every synthetic person as a role-bearing directory object, never a live-presence identity.
- Keep responsibility and authority visually and verbally separate at all times.
- Let atmosphere live in empty margins, map canvas, and one route-page visual only.

### 1.2 Runtime constraints

- No CDN fonts, image services, map tiles, remote icons, audio files, analytics pixels, or third-party calls.
- Prefer system fallbacks in the normative font stacks. If Inter, Newsreader, or IBM Plex Mono are desired, ship audited WOFF2 files with the application and declare them with `font-display: swap`; otherwise use fallbacks without blocking rendering.
- Build icons and decoration as local SVG or CSS. Decorative SVG receives `aria-hidden="true"` and `focusable="false"`.
- Lazy-load `@xyflow/react` with the organization-map route. The accessible outline must work without the graph bundle.
- Audio is synthesized locally with Web Audio and never enters the initial critical path.

---

## 2. Ground truth and presentation adapters

The checked-in data passed validation with **75 people** (1 Director, 1 Assistant Director/COO, 6 Senior Managers, 12 Division Heads, 55 Supervisors), **12 divisions**, and **33 scenarios**. Actual records are richer than the simplified technical `Person` example and use the field names below.

### 2.1 Actual-to-UI field mapping

| UI concept | Actual data source | Presentation rule |
|---|---|---|
| Person identity | `id`, `name`, `pronouns`, `avatarSeed` | Never show `id` as prominent identity; use only in compact mono metadata if needed. |
| Role | `title`, `level`, `division`, `portfolio` | Always pair a name with title in route results and relationship links. |
| Reporting | `reportsTo` | Resolve recursively for the chain; derive direct reports from inverse references. |
| Coverage | `backupId` | Label as continuity coverage, not transferred authority. |
| Contact | `email`, `phoneExtension`, `location`, `status` | Prefix with persistent synthetic-language context; never imply availability. |
| Position purpose | `purpose`, `jobSummary`, `shortBio` | `purpose` leads; bio remains person-specific supporting copy. |
| Responsibilities | `portfolio`, `keyDuties`, `informationOwned`, `commonQuestions`, `keywords` | Do not render keywords as badge soup; use them only in search/evidence. |
| Authority | `decisionRights`, `approvalLimits`, `escalationTriggers` | Display boundaries verbatim in a separate authority section. |
| Work context | `systems`, `recurringRhythms`, `successMeasures`, `location` | Group as readable subsections, not one card per field. |
| Related services | division `servicePortfolio` and person `portfolio` | Cross-link to filtered directory and division context. |
| Practice case | scenario fields | Owner, backup, chain, rationale, intake, caution, and response expectation are all present. |

### 2.2 Contract gaps the UI must not conceal

The product model describes standalone positions, responsibilities, authorities, and a named approver. The current JSON does not provide separate object IDs for those concepts, and a person record is effectively one incumbent plus one position description.

Until the domain contract is extended:

1. **Position page:** use a stable position route derived from the person-position pair. Prefer `/positions/:personId` in R1 and label it “Position description,” not “Person details.” If future records separate incumbents and positions, migrate the alias without changing visible copy.
2. **Approver:** do not infer a definitive approver from `reportsTo` alone. In route results, show **“Approval boundary”** using `decisionRights` and `approvalLimits`, followed by **“Confirm with”** and the first supervisor-chain contact only when the rule/domain response explicitly marks that contact as the escalation candidate. Otherwise state “The demo data does not name a separate approver for this request.”
3. **Routing score:** the API may return an integer score for deterministic ranking, but the UI must not display it. Convert API confidence `high` → `High`, `medium` → `Medium`, and `low` → `Needs clarification`; never show percentages, progress rings, or score bars.
4. **Matched evidence:** source responsibilities/services from the routing explanation, but render user-readable phrases only. Do not reveal raw scoring arithmetic, token lists, `divisionBoost`, or internal penalties in the primary result.
5. **Playful name note:** actual data has `funFact` and role-linked names rather than `playfulNameNote`. Render `funFact` once on the person page under “Field note”; never use it in routing evidence or authority copy.
6. **URL naming:** use product-facing canonical routes `/route`, `/directory`, `/people/:personId`, `/positions/:personId`, `/org`, `/practice`, `/practice/:scenarioId`, `/about`. Redirect technical-plan aliases `/routing` and `/people` to `/route` and `/directory` while preserving query parameters.

The clean long-term fix is to enrich the API with presentation-ready `interpretedIntent`, explicit approver/escalation semantics, position IDs, and responsibility IDs. The UI must degrade honestly rather than fabricate these relationships.

---

## 3. Shell, grid, and shared anatomy

### 3.1 Desktop shell: 1440 px and above

```
┌──────── 248 px navigation ────────┬──────────────── fluid workspace ────────────────┐
│ wordmark                           │ utility bar: search · ambience · demo badge     │
│ Route a request                    ├──────────────────────────────────────────────────┤
│ People & roles                     │ page trail / return context                     │
│ Organization map                   │ h1 + supporting sentence + local actions         │
│ Practice inbox                     │                                                  │
│ About this demo                    │ 12-column page grid, 32 px gutters               │
│                                    │ max content width 1440 px including workspace    │
│ bottom: Reset demo                 │                                                  │
└────────────────────────────────────┴──────────────────────────────────────────────────┘
```

- Navigation is 248 px, fixed to the viewport, `surface-primary`, with a 64 px brand block and 48 px destination rows.
- Main workspace begins after the rail and uses 32 px inline padding, 32 px top padding, and 64 px bottom padding.
- Global utility bar is 56 px high, sticky at the top of the workspace, `surface-primary` with a 1 px bottom border. It must not obscure anchored headings.
- Page header fits in 112–144 px: breadcrumb/context trail, `h1`, one supporting line, optional local action at right.
- Content uses a 12-column grid with 24 px column gaps. Reading columns cap at 760 px.
- There is no generic page wrapper card. Major sections use 32–48 px vertical separation and hairline dividers.

### 3.2 Desktop shell: 1024–1439 px

- Use the 72 px compact rail if the remaining workspace would fall below 880 px; otherwise keep 248 px.
- Compact rail retains icons, tooltips, complete accessible names, and a 3 px amber active marker. The wordmark contracts to a local CSS/SVG canopy glyph plus hidden full name.
- Workspace padding remains 32 px at 1200+ and becomes 24 px below 1200.
- Two-column layouts remain only when each semantic column is at least 360 px.

### 3.3 Tablet and mobile shell: below 1024 px

- Replace the rail with a 56 px top header.
- Left: 44×44 menu button. Center: Civic Canopy wordmark. Right: compact `Synthetic demo data` button, visible outside the menu.
- The menu opens a true modal navigation sheet: 320 px wide on tablet, full width on mobile, with focus trap, visible Close label, destination rows, ambience settings, help, and reset at the bottom.
- Main content uses 24 px gutters at 768–1023 and 16 px at 320–767.
- The page header starts 24 px below the top bar and uses a 28 px title, 1.2 line-height. Context returns use a normal text link above the title.
- Do not use viewport-height-locked content regions; use `min-height`, normal document scrolling, and safe-area padding.

### 3.4 Global trust treatment

- Persistent compact label: warning diamond + `Synthetic demo data` in the rail/utility bar or mobile top bar.
- Activating it opens a non-modal disclosure popover on desktop and a bottom sheet on mobile with the required expanded notice and an About link.
- First run shows an inline disclosure directly below the utility bar, not a blocking modal. It may collapse after acknowledgement, but the compact label remains.
- Every primary page also contains screen-reader-visible disclosure text near its `h1`, so deep links do not depend on shell context.

### 3.5 Global search

- Trigger is a labeled button `Search people, roles, responsibilities, and authorities`, with `⌘K` / `Ctrl+K` shown in mono only at desktop widths.
- The command dialog is search-only, not a generalized command palette. Results group into People, Positions, Responsibilities, and Authorities when those object types exist; current-data fallback groups into People and role/evidence matches.
- Combobox keys: Down/Up moves options, Home/End jumps group bounds, Enter opens, Escape closes and returns focus, Tab exits without selecting.
- A result line always includes object type, primary label, and role/division context.

---

## 4. Distinctive atmospheric visual: “The Routing Clearing”

Use one restrained CSS/SVG composition on the initial Route page. It occupies the right side of the composer header on wide screens and becomes a 72 px separator below the page intro on mobile. It is not a stock hero image and never sits behind text.

### 4.1 Composition

- A 16:10 local inline SVG with `viewBox="0 0 640 400"`.
- Four open contour paths, no closed blobs, drawn in `forest-600` at 0.34 stroke opacity (effective visual opacity under 0.08 against the canvas), 1 px stroke, `vector-effect="non-scaling-stroke"`.
- One amber route path begins near the lower-left, bends through three small square-round trail markers, and resolves into a 10 px outlined destination ring in the upper-right.
- A thin creek-teal branch leaves the second marker and fades at the edge, suggesting an alternative route without creating a network diagram.
- Six maximum “field lights” on wide screens: 2–3 px circles in trail-300 with opacity capped at 0.18; three on tablet; none on mobile.
- An optional CSS mask darkens the outer 12% of the composition so contours fall away into the canvas. No blur or glass effect.

### 4.2 Motion

- On Full motion only, the amber path draws once after the page content is available: 600 ms using `stroke-dasharray`/`stroke-dashoffset`; content does not wait for it.
- Contours drift no more than 6 px over 12 seconds and alternate direction. Field lights move 4–8 px on individual 10–16 second paths at max opacity 0.18.
- There is no pointer-following motion. A pointer may produce at most the global 8 px parallax across the entire decorative group; disabled on coarse pointers.
- System Reduced or explicit Reduced mode removes field lights, contour drift, path drawing, and parallax. The route path is fully visible in its final state.
- `forced-colors`, print, and `prefers-reduced-data` remove the visual entirely.

### 4.3 Layout role

- At ≥1200 px, the intro/composer header is a 7/5 split: title and copy left, Clearing right, with the visual max 420×260 px.
- At 768–1199 px, crop it to a 220 px-wide margin ornament aligned to the heading; do not reduce composer width below 560 px to preserve it.
- At <768 px, use only the amber route line and two contour fragments in a 72 px-high full-width strip, or omit it when vertical space is tight.
- The visual is decorative (`aria-hidden`) because all meaning appears in the adjacent text and route result.

---

## 5. Route a request (`/route`)

### 5.1 Empty/initial desktop layout

- Page header: `Route a request`; supporting copy: “Describe the request, decision, location, and urgency. Civic Canopy will show a responsible role and the evidence behind the route.”
- The Routing Clearing occupies the header’s right side at wide widths.
- Composer is a single bounded work surface, max width 920 px, `surface-secondary`, 1 px strong border, 10 px radius, no shadow.
- Visible label: `What needs to be routed?`
- Textarea: minimum 144 px, grows to 240 px before internal scrolling; 16 px text, 16 px padding. Hint remains below it.
- Footer row: optional Division combobox left; keyboard hint centered/right; amber `Route request` button right, 48 px high. `Cmd/Ctrl+Enter` submits; Enter creates a newline.
- Below composer, `Try an example` is a plain list of three underlined text rows separated by dividers, not cards. Include: field lights, pool closure authority, and public records or year-end purchase. Selecting one fills the composer and moves focus there; it does not submit.
- No fake typing, streaming, sparkles, orb, “Ask anything,” or animated border.

### 5.2 Loading and failure

- Keep query text and optional division in place. Disable submit while request is active and show `Routing request…` without changing button width.
- Reserve the result heading region to avoid layout shift. Announce only “Routing in progress” then the concise completion summary in a polite live region.
- Do not stream reasoning. If processing exceeds 1.5 seconds, show `Still checking the demo atlas…` inline.
- Failure region appears below the composer with literal cause category where known and `Retry route` plus `Browse people and roles`. Preserve all input.
- Rate limit, offline demo data, and no-match each receive distinct copy.

### 5.3 Needs-clarification state

Before showing a low-confidence winner, insert a bounded but plain section:

- Heading: `One detail will improve this route`.
- One literal question derived from ambiguous concepts.
- 2–4 clarification choices rendered as compact radio rows, plus `None of these`.
- Primary action: `Update route`; tertiary action: `Show possible routes`.
- If possible routes are shown, label all as alternatives and do not visually crown the first as definitive.

### 5.4 Route-result composition

The result is **one continuous evidence surface**, not disconnected cards.

#### Wide desktop: 7/5 split

```
┌──────────────────────────── 7 columns ───────────────────────────┬──── 5 columns ────┐
│ INTERPRETED REQUEST                                               │ CONTACT / COVERAGE │
│ “Sports field operations · failed lighting · tonight”            │ synthetic details   │
│                                                                  │ copy email / ext.   │
│ ● 1 RESPONSIBLE FOR THE WORK                                     │ backup contact      │
│ │  Fielding Green                                                │ supervisor path     │
│ │  Sports Field Operations Supervisor · Aquatics, Athletics…     │ next step           │
│ │  [Open person] [View position description]                      │                     │
│ │                                                                │                     │
│ ◇ 2 APPROVAL BOUNDARY                                            │                     │
│ │  Authority/limit text + confirm/escalate contact               │                     │
│ │                                                                │                     │
│ ○ 3 COVERAGE                                                     │                     │
│    Tori Courts · Tournaments & Rentals Supervisor                │                     │
├──────────────────────────────────────────────────────────────────┴─────────────────────┤
│ WHY THIS ROUTE ▾  matched responsibilities · services · plain-language reasons          │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ ALTERNATIVE ROUTES (if meaningful)                                                       │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

- Result heading row contains `Route found`, confidence word, and `Clear route`. Confidence is icon + text, never a percentage.
- Interpreted intent is a sentence/definition row, not a tag cloud. Use at most three taxonomy chips when those categories materially aid scanning.
- A 2 px amber vertical line connects numbered markers 1–3. Marker shapes differ: filled circle for responsible role, diamond outline for authority, ring for coverage. Shape + label protects against color-only meaning.
- The responsible person row has the strongest typographic weight. Name, title, and division remain together.
- Approval boundary is visually separate with a 3 px creek-teal left notch and mono treatment only for exact delegated limits. It never uses `Owner` language.
- Coverage states: `If the primary contact is unavailable` and explicitly adds “Coverage does not transfer approval authority.”
- Contact/coverage column uses aligned label/value rows, not mini-cards. Copy buttons are text-labeled on first appearance; subsequent compact controls may use icon + tooltip + accessible name.
- Suggested next step is the only local amber action. Examples: `Open intake checklist`, `Review authority limits`, or `Open responsible role`.
- `Why this route` is expanded on first routed result in the sales-demo seeded flow, collapsed thereafter only if the user collapses it. On mobile it follows the summary and must never be hover-only.
- Evidence groups: matched responsibilities, related services, reasoning bullets. Show maximum three items per group initially with `Show all evidence`.
- Alternatives are plain ranked rows with title, division, and one differentiating reason. Do not display internal rank numbers as quality scores.

#### Side inspector

- Activating a person opens a 400 px inspector at wide desktop while retaining the route result.
- It contains identity, role, synthetic contact, top responsibilities, supervisor, backup, and `Open full profile`.
- Inspector is a complementary landmark labeled with person and object type. Close restores focus to the exact opener.
- At 768–1023 px it becomes an in-flow region immediately after the triggering result. Below 768 px, navigate to the full profile by default; an optional bottom sheet is allowed only if it fits without nested scroll traps.

### 5.5 Mobile route layout

- Composer spans one column; textarea minimum 176 px. Division moves below textarea.
- Footer becomes stacked: route button full width, then keyboard hint omitted on coarse pointers.
- Result order is fixed: interpreted request → responsible person → approval boundary → coverage → next step → evidence → alternatives.
- The trail becomes three compact 28 px numbered markers with short connectors, all in normal flow.
- Contact rows wrap label over value; copy controls remain 44 px minimum. No horizontal scrolling.
- `Clear route` is tertiary at the end as well as in result heading if the heading remains visible.

---

## 6. People & roles directory (`/directory`)

### 6.1 Desktop layout

- Header row: title and short purpose left; view toggle (`Table`, `List`) and count right. Toggle uses segmented buttons with text and selected state, not icon-only.
- Search spans the content width above results. Visible label: `Search people and roles`; helper: “Name, title, division, responsibility, service, or authority.”
- At ≥1200 px use a 240 px filter rail plus fluid results. Rail is a plain left region separated by a vertical border, not a floating card.
- Filter groups: Division, Level, Directory status, Responsibility/service, Approval authority, Backup designated. Use checkboxes and searchable select where cardinality warrants it.
- Active filters appear above results as removable chips, with `Clear all` as text. Cap the visible chip row to two lines; overflow uses `More filters (n)`, not horizontal scrolling.
- Table columns: Person / role (min 280 px), Division (200 px), Level (144 px), Responsibility preview (min 260 px), Status (96 px), Coverage (112 px). Row height 56 px; header 44 px; sticky header only inside a clearly bounded scrolling region.
- Sort choices are Name, Role, Division, and Level. Announce direction in text to assistive technology; an arrow alone is insufficient.
- Entire rows are not buttons. Name is the primary link; embedded copy/secondary links have independent targets.
- Responsibility preview shows one sentence or two-line clamp with a visible `More` only when opened. Do not turn keywords into pills.

### 6.2 Desktop list view

Use when the user prefers more context:

- 88–104 px rows separated by hairlines.
- Left: 44 px avatar. Center: name, title, division, one responsibility line. Right: level/status text, backup indicator, `Open profile` link.
- No rounded container per person. Hover changes row surface only; the same information remains visible without hover.

### 6.3 Tablet/mobile transformation

- At <1024 px filters become a `Filters (n)` button. At <768 px it opens a full-height modal sheet with sticky header, in-flow groups, and footer actions `Clear` and `Apply filters`. Do not update the results behind the open modal until Apply.
- At <768 px table view is removed, not horizontally scrolled. Every result becomes a semantic `<article>` or linked heading plus `<dl>`:
  - avatar + name;
  - title;
  - division and level;
  - top responsibility;
  - status and backup availability;
  - `Open profile`.
- Search remains at top; count and sort move to a two-column row. On 320 px, stack count above sort.
- Pagination uses `Previous` and `Next` with current range (`1–20 of 75`), not infinite scroll. Returning from profile restores query, filters, sort, page, view, and scroll position.

### 6.4 Empty/error states

- No matches: `No people or roles match these filters.` Follow with a sentence naming the active constraints and `Clear filters`.
- Empty query with no data: explain that the demo dataset is unavailable, preserve filter controls disabled with adjacent reason, and provide `Retry directory`.
- Search request error does not erase current successful rows; mark them as previously loaded and expose Retry.

---

## 7. Person profile and full position description

### 7.1 Person profile (`/people/:personId`)

#### Desktop

- Top context link reads `Back to directory results` or `Back to route for “…”` based on navigation state; deep links fall back to `People & roles`.
- Header uses a two-column identity band, not a hero card:
  - left 8 columns: 72 px generated avatar, name at 32 px, pronouns in supporting text, title, division, level;
  - right 4 columns: synthetic contact definition list with email, extension, location, and copy controls.
- A visible line under contacts: `Fictional contact details for this demo.`
- Under header, a local section nav: Overview, Responsibilities, Authority, Reporting & coverage. Use anchors; active state is text + 2 px marker. Do not make every section a tab panel because all content should remain findable and printable.
- Main content is 8 columns / max 760 px. A 320 px relationship rail on wide screens contains supervisor chain, direct-report count, and backup.
- Overview: `Purpose`, job summary, short bio, and one `Field note` containing `funFact`.
- Responsibilities: portfolio lead, key duties, information stewarded, common questions. Duties use plain numbered/list structure.
- Authority: decision rights, approval limits, escalation triggers. Add literal note that delegated limits are fictional training data.
- Relationships: supervisor chain to Director in semantic ordered list; each item name + title. Backup row includes “Continuity coverage only; authority follows the stated role limits.” Direct reports show count and up to five links, then `View all n reports`.
- Related services links open the directory filtered to the division/service.
- Primary local action is `View position description`; contact copy is secondary.

#### Mobile

- Avatar is 56 px. Name and title wrap naturally; pronouns follow the name on a separate supporting line.
- Contact block follows identity and uses one row per field; no side rail.
- Section nav becomes a labeled native select/jump menu (`Jump to section`) sticky only if it does not cover focus or headings.
- Supervisor chain and coverage appear before the long responsibility detail to preserve context.
- Long lists use `Show all` only after at least three visible items; expansion is a button with `aria-expanded`.

### 7.2 Full position description (`/positions/:personId`)

#### Desktop

- Print-document posture on the dark app surface: no faux white sheet, no oversized card. Use a 760 px reading column plus 220 px sticky section index at ≥1200 px.
- Header labels the object type `Position description`, then title, division, level, incumbent link, reporting relationship, and `Last reviewed` only if real source data exists. Do not invent a review date.
- Sections in exact order:
  1. Position purpose (`purpose`)
  2. Job summary (`jobSummary`)
  3. Essential duties (`keyDuties`)
  4. Responsibility and authority matrix
  5. Decision rights (`decisionRights`)
  6. Approval limits (`approvalLimits`)
  7. Information stewardship (`informationOwned`)
  8. Systems and work context (`systems`, `location`)
  9. Recurring rhythms (`recurringRhythms`)
  10. Success measures (`successMeasures`)
  11. Escalation triggers (`escalationTriggers`)
  12. Common questions (`commonQuestions`)
- Matrix wide columns: Work area; role in work; authority/boundary; escalation. Where the source does not support a cell, use `Not separately specified in this demo data`, never `N/A`.
- The only elevated action region is a sticky but non-overlapping header group with `Print position description` and `Open incumbent profile`.

#### Mobile and print

- Mobile index becomes a native jump select above content.
- Matrix becomes repeated definition groups with explicit labels in the same semantic order; never horizontal-scroll primary content.
- Print switches to paper-50/white background and forest-950/black text, removes shell, texture, audio, avatar color fills, copy buttons, and sticky behavior. Links print with useful visible destinations only where non-noisy. Page breaks avoid splitting headings from first content and avoid splitting individual duties.

### 7.3 Not-found states

- Person: `This synthetic person is not in the current demo dataset.` Actions: `Browse people and roles`, `Route a request`.
- Position: `This position description is not available in the current demo dataset.` Offer the person profile if that object resolves; otherwise directory.

---

## 8. Organization map (`/org`)

### 8.1 Visual language and node recipe

#### Expanded person node (usable zoom)

- Size: 240×88 px; radius 6 px; `surface-secondary`; 1 px `border-strong`.
- Left division marker: 4 px vertical bar. Division colors are a controlled palette derived from existing semantic colors and light/dark values, but text labels always state division.
- Avatar: 40 px; name 15 px/600; title 13 px/1.35, max two lines; bottom metadata 12 px: level · abbreviated division.
- Selected: 3 px amber outline plus a 10×10 amber corner notch and `aria-selected` equivalent in synchronized outline.
- In lineage: 2 px creek-teal top/bottom marker and slightly lighter surface. Do not use teal fill alone.
- Search match: focus-style inset ring plus text `Match` in inspector/outline, not a glowing node.
- Connection lines are orthogonal or shallow-curved 1.5 px reporting edges. Selected lineage uses creek teal 2 px; all other edges use forest-600. No decorative cross-links.

#### Compressed node

- Size: 184×56 px.
- Shows title, level symbol, and `+n reports` where collapsed. Names may be omitted only below a zoom threshold if the title remains; the inspector/outline always has full identity.
- Dense supervisor groups collapse by division into a 220×64 px group node: division name, head name/title, `n supervisors hidden`, and `Expand division`.

#### Avatar visual recipe

Generate a deterministic local abstract “topographic monogram”; do not fetch portraits.

1. Hash `avatarSeed` with a small stable local function into three integers.
2. Select one of six approved background pairings using `forest-800`, `forest-700`, moss/creek values that preserve the monogram’s 4.5:1 contrast.
3. Render a circle or 8 px rounded square containing one or two initials in Inter 600.
4. Overlay one of four 1 px contour motifs in the outer 25% at opacity ≤0.16. The motif is decorative and clipped; it never crosses initials.
5. At 24 px and below, remove contour lines and show initials only.
6. Screen-reader name is supplied by surrounding person text; avatar SVG is `aria-hidden` unless it is the sole visible representation.
7. In forced colors, use a plain outlined shape and text initials. In print, monochrome outline.

This creates stable, respectful identity without synthetic headshots, stock imagery, gender inference, or live-presence cues.

### 8.2 Wide desktop layout

- Header utilities: search within map, division filter, `Visual map` / `Hierarchy list` view switch, tier legend.
- Work area height is `max(640px, calc(100vh - shell/header offsets))`, but page remains scrollable and the inspector never traps the document.
- Map occupies fluid left region; selected-node inspector is fixed within the layout at 400 px right, separated by a border.
- Floating map controls are the one allowed shadowed layer: Zoom in, Zoom out, Fit current branch, Reset view. All have labels or persistent tooltips and 44 px targets.
- Wheel scroll pans the page/map as expected; zoom occurs only through controls or modified wheel (`Ctrl`/`Cmd`) with an on-canvas hint announced once.
- Initial view fits the Director → relevant branch, not all 75 labels. With no selection, show executive level and six senior-manager branches, with division groups collapsed.
- Breadcrumb above canvas: Director / Senior manager / Division head / Selected person. It updates with selection and is keyboard operable.
- Inspector: identity, title/division/level, reports to, direct reports, backup, responsibility summary, `Open full profile`, `Center on this branch`.
- A minimap is omitted for R1; the small dataset and branch-fit controls are clearer and reduce duplicate visual noise.

### 8.3 Accessible outline as first-class view

- Use a tree only if robust tree keyboard behavior is implemented; otherwise use nested lists with disclosure buttons, which are easier to understand and equally valid.
- Tree model: each item has name, title, level, division, direct-report count, expanded state, and selected state.
- Keys: Up/Down previous/next visible node; Right expands or moves to first child; Left collapses or moves to parent; Home/End first/last visible node; Enter selects/opens inspector; Space toggles expansion; `*` may expand siblings only if documented.
- Typeahead matches names and titles within the outline.
- Visual map and outline share selection, expanded divisions, filters, and breadcrumb. Switching views moves focus to the corresponding selected node and announces the view change.
- Outline is not labeled as a fallback or accessibility-only mode.

### 8.4 Responsive behavior

- 1024–1439 px: inspector may occupy 360 px; if it would cover selected content, it becomes an in-flow panel below the canvas.
- 768–1023 px: map full width, inspector directly below. Controls stay above the canvas rather than overlaying labels.
- <768 px: hierarchy list is the default and visual map is an explicit secondary view. The list expands one branch at a time by default to control length.
- Mobile visual map, if opened, uses a 480 px minimum canvas height, explicit pan/zoom controls, and inspector below. It never forces horizontal page scroll; panning remains inside the labeled canvas.
- Map failure automatically activates the list, retains filters/selection if available, and explains that the visual view is unavailable.

---

## 9. Practice inbox (`/practice`, `/practice/:scenarioId`)

### 9.1 Desktop three-region layout

At ≥1200 px:

- 280 px scenario list / fluid reader / 340 px decision panel.
- All regions are separated by 1 px borders, not floating cards. The reader is the page’s visual center.
- Scenario list header: `Practice inbox`, progress `n of 33 reviewed`, filter by difficulty/category if supported, and `Reset practice` tertiary action.
- Rows are 72–88 px: subject/title, division, one-line situation preview, and state (`Not started`, `Ready to compare`, `Reviewed`). Unread uses weight + 3 px marker, never color alone.
- Message reader: from a clearly fictional intake source (or label `Synthetic request` if no sender field exists), subject, category/division, situation, practice prompt, and required intake context. Do not invent timestamps or senders not in the scenario data.
- Decision panel uses constrained searchable comboboxes: Responsible role and Approval/escalation role. Add a rationale group using selectable evidence statements or a text area only if scoring supports it.
- Primary action: `Compare decision`. No timer, points, streaks, confetti, or competitive score.

At 768–1199 px:

- Two panes: 280 px scenario list and reader/decision flow. Decision form follows message body.
- Feedback appears immediately after the user’s choices.

### 9.2 Mobile flow

- `/practice` is a scenario list with progress and filters.
- Selecting one navigates to `/practice/:scenarioId`; a `Back to practice inbox` link preserves scroll and progress.
- Detail order: scenario heading → situation → prompt → choices → compare → feedback → retry/next.
- Primary action full width. Combobox popovers fit within viewport and use a modal sheet at 320–375 px if needed.
- No sticky footer may cover form errors or focused controls.

### 9.3 Feedback composition

After comparison, lock the current selection while evaluating, then render adjacent feedback:

- Summary: `Aligned with the model route` or `Review one routing distinction`, with icon + text.
- Two-column at desktop, stacked mobile:
  - `Your decision`: chosen responsible role, approval/escalation role, rationale.
  - `Model route`: expected primary owner, expected backup, first supervisor-chain escalation.
- `Why`: scenario `routingReason`.
- `Authority caution`: scenario `cautionAuthorityNote`, visually distinct with warning icon and literal copy.
- `Information to gather`: `requiredIntakeFields` as checklist-style static list, not interactive completion.
- `Response expectation`: `expectedFirstResponse`.
- `Source responsibilities`: links to person/profile or position sections where the actual supporting duties appear.
- Actions: `Try again` clears answers but retains scenario; `Next scenario` advances; `Route this request` prefills `/route` and does not silently choose a winner.
- Announce a concise feedback summary politely; do not move focus. On submission, focus remains on the button unless the user invokes a `Skip to feedback` link inserted immediately after it.

### 9.4 Honest handling of missing fields

The actual scenario shape has no `from`, `subject`, `receivedAt`, `difficulty`, or explicit approver. Do not fabricate them. Use `title` as the visible subject, `Synthetic request` as the source label, and omit timestamps/difficulty. Treat the chain as escalation context, not proof of approval authority.

---

## 10. About this demo (`/about`)

### 10.1 Desktop layout

- Use a 760 px reading column with a 240 px sticky section index at wide widths.
- Intro is compact: product thesis, required disclosure copy, and one sentence on intended use.
- Dataset composition appears as a horizontal typographic statement, not metric cards or charts:
  `75 fictional people · 12 divisions · 33 practice scenarios`
  followed by a plain breakdown table for role counts.
- Sections:
  1. What Civic Canopy demonstrates
  2. Synthetic data and limitations
  3. Dataset composition
  4. How routing works (deterministic local matching; no external AI/network)
  5. Responsibility, authority, and backup definitions
  6. Accessibility preferences
  7. Keyboard shortcuts
  8. Reset and guided demo
- Limitations explicitly say: no authentication, editing, live directory, HRIS, ticketing, messaging, or policy authority.
- `Reset demo` is a danger-outline action in its own final section. Confirmation dialog lists scope: route input/results, directory state, map selection, practice progress, preferences only if those are included. Audio/motion preferences should normally remain unless the confirmation explicitly allows a separate checkbox.
- Guided demo launches only after activation and never auto-advances. It is a checklist with deep links, not spotlight overlays that obscure controls.

### 10.2 Mobile

- Section index becomes `Jump to section` select.
- Composition table uses two-column label/value rows.
- Preferences are native radio groups/selects with visible descriptions.
- Reset confirmation is a true modal with initial focus on heading or safe Cancel action and returns focus to Reset.

---

## 11. Motion choreography

Motion supports continuity, not personality theater.

### 11.1 Page and component sequence

| Event | Full/System motion | Reduced motion |
|---|---|---|
| Route page first view | Content paints immediately; Clearing route draws after 150 ms, 600 ms total | Final static SVG or omitted |
| Route result appears | Result region crossfades 180 ms; trail markers reveal together, not staggered more than 60 ms | Immediate content replacement; polite announcement |
| Evidence expand | 180 ms opacity with minimal 4 px translate; avoid large height animation | Immediate show/hide |
| Side inspector | 320 ms translate from logical inline end + fade | ≤10 ms crossfade |
| Mobile nav/filter sheet | 260–320 ms translate; scrim 180 ms | ≤10 ms crossfade |
| Map recenter | ≤320 ms, cancelable on pointer/key input | Instant |
| Node expand | 180 ms edge/node opacity and transform from parent | Instant |
| Practice feedback | 180 ms crossfade; no celebration | Immediate |
| Toast | 180 ms enter, 120 ms exit; stays long enough to read | Immediate appearance/disappearance |

### 11.2 Rules

- Use only opacity and transform for traveling UI; never animate giant text blocks by height.
- No spring/bounce, scale-pop buttons, count-up metrics, shimmer, pulse, or continuous action animation.
- Hover transitions are 120 ms and never move layout.
- Route results do not mimic streaming or typing.
- User input cancels map animation immediately.
- Motion setting has System, Reduced, Full. System follows the OS. Explicit Full may override OS reduction only after a deliberate user choice with descriptive copy.
- Reduced mode disables parallax, fireflies, animated contours, smooth zoom, spring motion, and sheet travel.

---

## 12. Accessible Web Audio ambience

Audio is optional atmosphere, off by default, never a feedback channel, and built locally with Web Audio after explicit activation.

### 12.1 Control behavior

- Persistent labeled control: `Ambience: Off`, available in desktop utility bar and mobile navigation sheet; About contains the same preference group.
- Activating opens a menu/radio group with `Off`, `Quiet`, `Standard` and descriptions. Default is Off.
- Quiet master gain: 0.12. Standard: 0.22. These are hard caps, not initial values to amplify later.
- First switch from Off creates/resumes `AudioContext` in the activation event. Never initialize or resume on page load.
- Switching Off ramps master gain to zero over ≤350 ms, stops/disconnects all sources, and closes or suspends the context. The visual state changes immediately to Off.
- Persist the enum locally. On reload, show the remembered value but remain silent until a new explicit activation in that browsing session; label it `Quiet (start)` if necessary so persistence never becomes autoplay.
- On `visibilitychange` hidden, ramp to zero in 200 ms and suspend. Do not auto-resume audibly when visible; require user activation if browser policy or user expectation is ambiguous.
- Audio control has no animated equalizer. A small speaker icon plus text is sufficient.

### 12.2 Synthesis recipe

Use a sparse, non-melodic graph:

1. **Wind bed:** one 8–12 second looping `AudioBuffer` generated once from seeded pink/brown noise in memory; high-pass around 90 Hz, low-pass around 900 Hz, then slow gain variation (0.015–0.035 before master) using an LFO below 0.08 Hz.
2. **Distant water texture:** separately seeded filtered noise through a gentle band-pass around 1.4 kHz, very low gain, with no obvious loop boundary.
3. **Nocturnal texture:** occasional soft, filtered noise grains at deterministic 12–30 second intervals, 600–1400 ms envelopes, no tonal oscillator, no identifiable animal/bird sound, no sudden attack.
4. Route all sources through a compressor/limiter with conservative settings and one master gain.
5. Randomness must be seeded per build/session to avoid unstable tests and should not change product outcomes.

No speech, melody, binaural tricks, notification motifs, bird calls, success chimes, hover sounds, or route-result sounds. Audio errors leave the setting Off and expose optional inline copy: `Ambience is unavailable in this browser. All features remain available.` Do not raise a disruptive alert.

### 12.3 Accessibility and testing

- Every state is visible text; no operation relies on hearing.
- Menu supports arrow keys, Enter/Space selection, Escape close/focus return.
- Automated tests assert no `AudioContext` before activation, gain caps, Off teardown, visibility suspension, persistence behavior, and no network request.
- Respect browser/OS volume. Never attempt to detect disability, headphones, or environmental context.

---

## 13. Responsive transformation matrix

| Width | Shell | Route | Directory | Profile/position | Org | Practice |
|---|---|---|---|---|---|---|
| ≥1440 | 248 px rail | 7/5 result + 400 px inspector where space permits | 240 px filters + table | reading column + relation/index rail | map + 400 px inspector | 280 / fluid / 340 three-region |
| 1200–1439 | rail or compact | 2 columns if each ≥360 | rail or filter popover + table | reduced side rail | map + 360 inspector | three regions if reader ≥420 |
| 1024–1199 | compact 72 px rail | 2 columns if valid | table + filter popover | one main + compact relationship rail | inspector may move below | two panes |
| 768–1023 | top header | one semantic column | stacked rows + filter sheet | all in flow; jump nav | map then inspector | list + reader/decision pane |
| 320–767 | top header | one column, compact trail | structured list, full-height filters | one column, jump select | outline default; map optional | list route then scenario detail |

Global checks at 320, 375, 768, 1024, 1440:

- no page-level horizontal scroll;
- no fixed region obscures focused content;
- all primary touch targets ≥44×44 px;
- text wraps without clipping at 200% zoom;
- tables transform rather than forcing primary horizontal scroll;
- landscape mobile does not depend on `100vh`;
- synthetic badge remains visible;
- essential evidence is never hover-only or hidden in visual map.

---

## 14. Keyboard flows

### 14.1 Global

1. Tab from browser chrome reveals `Skip to main content`.
2. Next focus enters global navigation or the page’s first useful control according to DOM order.
3. `Cmd/Ctrl+K` opens global search; Escape closes and restores focus.
4. `Shift+/` may open keyboard help only if it does not fire from editable controls; document the shortcut.
5. All overlays return focus to opener. Only true modals trap focus.

### 14.2 Route a request

1. Focus textarea; Enter adds line; `Cmd/Ctrl+Enter` submits.
2. Submit remains the focus anchor while result is announced politely.
3. Tab reaches interpreted summary actions, responsible person, position, authority/escalation, backup, next step, evidence disclosure, and alternatives in visual order.
4. Opening/closing inspector restores focus to the exact person link.
5. Clarification radios use native arrow behavior; Update route submits.

### 14.3 Directory and profile

1. Search combobox follows ARIA combobox behavior.
2. Filter rail uses native controls; Apply is required only in modal sheet mode.
3. Table rows expose links/buttons in normal tab order; arrow keys are not hijacked for the table.
4. Back from profile restores prior route state and focuses the opened person link, not the page top.
5. Jump navigation moves focus to the target heading (temporarily focusable) without losing context.

### 14.4 Organization map

1. Toolbar controls precede canvas/outline and inspector.
2. The visual canvas itself does not claim full keyboard equivalence; a nearby action switches to synchronized outline.
3. Outline uses documented tree/disclosure behavior from §8.3.
4. Selection updates inspector without focus jump; a `Skip to selected person details` link moves there on request.
5. Closing inspector returns to selected node in active view.

### 14.5 Practice

1. Scenario list uses ordinary links, not an application-style roving inbox unless fully implemented.
2. Choice comboboxes use grouped, role-rich options; Escape closes and retains query.
3. Compare preserves focus and adds `Skip to feedback` immediately after the action.
4. Retry returns focus to Responsible role control; Next moves to the next scenario heading.

---

## 15. Shared component behavior and states

Every interactive component defines default, hover, focus-visible, active, selected, disabled-with-reason, loading/busy, invalid/error, forced-colors, and reduced-motion states.

### 15.1 Focus

- 3 px `focus` ring with 2 px offset where adjacent surfaces need separation.
- Never remove outline without an equal or stronger replacement.
- In forced colors use `Highlight`, preserve borders, and remove textures/shadows.

### 15.2 Copy actions and toasts

- Copy buttons announce only the field label: `Email copied` or `Extension copied` in a polite live region.
- Toasts appear bottom-end on desktop and below the mobile top bar/in normal safe area; maximum two. They never carry critical-only information.
- If Clipboard API fails, expose selectable text and `Select email` fallback.

### 15.3 Loading

- Stable, non-shimmer skeletons only for known row/header geometry and only briefly.
- After 1.5 seconds use explicit progress copy.
- Busy controls preserve width and label context.
- Org load always offers or preloads the text outline independently.

### 15.4 Status language

- `Active` means included in the directory dataset, not online.
- Never show green presence dots, `Available now`, last-seen timestamps, or fake activity.
- Backup means designated continuity coverage; display that limitation where authority matters.

---

## 16. CSS/SVG implementation notes

- Map every `DESIGN_SYSTEM.md` token to CSS custom properties using its semantic name; avoid one-off colors.
- Root canvas: forest-950. Broad work areas: forest-900. Inspectors/filter zones: forest-850. Menus/dialogs only: forest-800 with the one legitimate overlay shadow.
- Use `color-scheme: dark` for native controls, then verify each browser.
- Use `accent-color` only where contrast and forced-colors behavior are acceptable; custom radio/check visuals must preserve native semantics.
- Keep control radius 6 px, freestanding panels ≤10 px, dialogs ≤14 px. Pills only for filters, statuses, tier legend.
- Use `text-wrap: balance` only on short headings; body copy remains normal.
- Long synthetic emails/titles use `overflow-wrap: anywhere` in value regions but names should wrap at spaces.
- SVG stroke widths use `vector-effect="non-scaling-stroke"` where zooming would otherwise distort hierarchy.
- Division markers require a stable local mapping by division ID. Pair every color with short name or full label.
- Avoid CSS `backdrop-filter`, gradients, large blur, glowing shadows, and alpha-layer stacks.
- Print stylesheet is mandatory for position descriptions and should also make person/profile pages readable.

---

## 17. Anti-slop review checklist

### Structure and hierarchy

- [ ] Each page has one clear `h1` and one primary task.
- [ ] No giant hero pushes the request composer below the first useful viewport.
- [ ] Space, alignment, headings, and dividers were tried before adding a surface or card.
- [ ] There is no generic wrapper card around the whole page.
- [ ] No nested rounded-card depth exceeds one level.
- [ ] No section is split into cards merely because fields differ.
- [ ] Tables and definition lists remain semantic at all responsive widths.

### Visual restraint

- [ ] Zero generic purple/blue “AI” gradients.
- [ ] Zero glassmorphism, frosted panels, animated gradient borders, or ambient glow around the composer.
- [ ] Shadows appear only on true overlays/floating map controls, maximum one elevation layer per local region.
- [ ] Corners are ≤14 px except true filter/status pills.
- [ ] Trail amber marks the next useful action, not every link or label.
- [ ] Nature texture remains outside dense reading/form areas and below 0.08 resting emphasis.
- [ ] No mascot, ranger cartoon, repeated tree bullets, fake seal, stock portrait, or real city visual identity.
- [ ] Generated avatars are abstract, deterministic, respectful, and not presence indicators.

### Product truth

- [ ] `Synthetic demo data` is visible on every primary page and in the shell.
- [ ] No UI implies HRIS, ticketing, messaging, authentication, or a live city integration.
- [ ] Person, position, responsibility, service, authority, approver, escalation, and backup are not conflated.
- [ ] Backup coverage is never described as automatic approval authority.
- [ ] No approver is inferred or invented when the data does not explicitly support it.
- [ ] Routing confidence uses High, Medium, or Needs clarification only—no percentage, score bar, or rank theater.
- [ ] No fake online dots, timestamps, senders, inbox activity, analytics, or achievement metrics.
- [ ] No fake typing, answer streaming, or “AI reasoning” reveal.
- [ ] Routing output remains deterministic and seeded examples do not silently change.

### Interaction quality

- [ ] Exactly one high-emphasis action appears per local action group.
- [ ] Primary actions have visible text; icon-only controls are secondary and have accessible names/tooltips.
- [ ] Critical content is not hover-only, map-only, sound-only, motion-only, or desktop-only.
- [ ] Every empty state states the constraint and offers a relevant next action.
- [ ] Errors preserve input and say what failed, what remains, and how to continue.
- [ ] Back navigation restores filters, query, page, scroll, and selected node.
- [ ] Overlay close restores focus to the exact opener.
- [ ] No autoplay tour, audio, motion gate, timer, confetti, streak, point, or leaderboard.

### Accessibility and responsive quality

- [ ] Keyboard-only flows complete route, directory/profile, org outline, and practice tasks.
- [ ] Search and choice comboboxes follow ARIA Authoring Practices.
- [ ] Visual map and hierarchy list expose equivalent relationships and synchronized state.
- [ ] Selection/status/authority never rely on color alone.
- [ ] Normal text meets 4.5:1; large text and meaningful graphics meet 3:1; focus is ≥3:1 against adjacent colors.
- [ ] 320 px and 400% zoom have no primary horizontal page scroll or clipped action.
- [ ] Touch targets are at least 44×44 CSS px.
- [ ] Reduced mode removes fireflies, drift, parallax, smooth zoom, and panel travel.
- [ ] Forced colors remove texture/shadows and preserve visible boundaries/focus.
- [ ] Audio defaults Off, requires explicit activation every audible session, stops within 350 ms, and is never needed for feedback.
- [ ] No runtime external network request is made.

---

## 18. Implementation handoff priorities

1. Build the shell, trust disclosure, route composer, and one deterministic route result as the visual/interaction reference slice.
2. Create shared person relationship, authority-boundary, copy, avatar, and responsive definition-list components.
3. Build directory and person/position pages, including state restoration and print.
4. Build the accessible hierarchy outline and shared selection model before adding the visual graph.
5. Add practice flow using actual scenario fields without inventing inbox metadata.
6. Add About/preferences/reset.
7. Add the Routing Clearing and optional Web Audio only after all critical tasks, responsive states, and reduced-motion behavior pass.
8. Run the anti-slop checklist at 320, 375, 768, 1024, and 1440 px, plus 200% zoom, forced colors, print, keyboard-only, and reduced motion.

The benchmark for quality is calm confidence: an unfamiliar request becomes a defensible handoff in under 45 seconds, and the visual craft is memorable only after the user notices how little friction stood between ambiguity and accountable action.
