# Civic Canopy — Product Specification

**Status:** Demo-ready product definition  
**Release:** R1 — Synthetic Atlas  
**Audience:** Product, design, engineering, QA, sales engineering  
**Product type:** Fictional municipal Parks & Recreation responsibility atlas  
**Normative language:** MUST, MUST NOT, SHOULD, and MAY are requirements keywords.

## 1. Product thesis

Civic Canopy helps municipal Parks & Recreation staff answer three questions quickly:

1. Who owns this work?
2. Who can approve or decide it?
3. Who covers it when the owner is unavailable?

The product combines a responsibility directory, authority atlas, reporting-chain map,
full position descriptions, natural-language request routing, and practice inbox.
It is a sales-quality demonstration, not a live government system.

## 2. Demo truth and scope

- All names, contact details, requests, policies, and organizational data are synthetic.
- Every primary page MUST show a persistent `Synthetic demo data` label.
- The first-run notice MUST say that no entries represent real employees or policy.
- Civic Canopy MUST NOT imply connection to a real city, HRIS, directory, or ticketing system.
- The fictional organization represents a city of approximately 100,000–600,000 residents.
- R1 contains exactly 75 people and exactly these role counts:
  - 1 Director
  - 1 Assistant Director / COO
  - 6 Senior Managers
  - 12 Division Heads
  - 55 Supervisors
- R1 has no authentication, editing, integrations, analytics export, or live messaging.
- R1 is a deterministic demo dataset; refreshes MUST NOT silently change names or routing answers.

## 3. Success definition

A first-time admin staff persona can:

- route an unfamiliar request to an accountable owner in under 45 seconds;
- distinguish responsibility from approval authority;
- inspect a person's supervisor chain and backup contact without losing context;
- find a person by name, role, division, responsibility, or authority;
- explain why a routing result was returned;
- practice triage in a safe inbox scenario;
- recognize the product as synthetic before acting on any contact information.

A sales presenter can demonstrate the complete value loop in 6–8 minutes without dead ends.

## 4. Primary personas

### 4.1 Administrative coordinator — Maya

Receives ambiguous public and internal requests. Needs a defensible handoff, not a list of names.
Maya values fast search, visible reasoning, backups, and copyable contact details.

### 4.2 Division administrator — Jordan

Knows the department broadly but not every role boundary. Needs position descriptions,
authority limits, reporting lines, and cross-division context.

### 4.3 Operations leader — Casey

Validates escalation paths and coverage. Needs the org map, span-of-control context,
and clear separation between accountable owner, consulted role, approver, and backup.

### 4.4 Sales presenter — Alex

Needs a reliable narrative, seeded examples, reset controls, stable data, and visually memorable
moments that never compromise enterprise credibility.

## 5. Jobs to be done

- When a request arrives in plain language, identify the best responsible role and explain why.
- When the owner cannot act, reveal a named backup and the next supervisor in the chain.
- When approval is needed, identify the role with decision authority rather than the task owner.
- When responsibility is disputed, inspect a full position description and related responsibilities.
- When learning the department, browse an understandable interactive hierarchy.
- When practicing triage, classify realistic messages and compare decisions with model answers.

## 6. Core object model

### 6.1 Person

Fields: `id`, `displayName`, `playfulNameNote`, `pronouns`, `title`, `tier`, `division`,
`email`, `phone`, `location`, `status`, `supervisorId`, `backupPersonIds`, `positionId`.

### 6.2 Position

Fields: `id`, `title`, `summary`, `essentialDuties`, `responsibilities`, `authorities`,
`consultedOn`, `qualifications`, `workContext`, `relatedServices`, `lastDemoReviewDate`.

### 6.3 Responsibility

Fields: `id`, `label`, `plainLanguageSummary`, `keywords`, `ownerPositionId`,
`approverPositionId`, `consultedPositionIds`, `backupPositionIds`, `serviceArea`, `examples`.

### 6.4 Authority

Fields: `id`, `label`, `authorityType`, `scope`, `limit`, `positionId`, `escalatesToPositionId`.
Authority types include approve, authorize, assign, inspect, recommend, and escalate.

### 6.5 Routing result

Fields: `query`, `interpretedIntent`, `primaryOwner`, `approver`, `backup`, `confidenceBand`,
`matchedResponsibilities`, `reasoningBullets`, `suggestedNextStep`, `alternativeRoutes`.
Confidence MUST be expressed as High, Medium, or Needs clarification; no fake percentages.

### 6.6 Practice message

Fields: `id`, `from`, `subject`, `receivedAt`, `body`, `scenarioTags`, `difficulty`,
`recommendedOwner`, `recommendedApprover`, `rationale`, `status`.

## 7. Information architecture

### 7.1 Global navigation

1. **Route a request** — default landing page
2. **People & roles** — searchable directory
3. **Organization map** — interactive hierarchy
4. **Practice inbox** — guided scenarios
5. **About this demo** — dataset scope, limitations, reset, accessibility preferences

Global utilities:

- universal search trigger;
- audio ambience toggle;
- help / keyboard shortcuts;
- synthetic-data badge;
- presentation reset action.

### 7.2 URL model

- `/route`
- `/directory`
- `/people/:personId`
- `/positions/:positionId`
- `/org`
- `/practice`
- `/practice/:scenarioId`
- `/about`

Deep links SHOULD preserve filters, selected node, and scenario state in query parameters.
No private or authentic-looking identifiers may appear in URLs.

## 8. Page and component inventory

### 8.1 Global shell

- Civic Canopy wordmark
- primary navigation
- global synthetic-data banner
- command/search button
- page title and contextual trail
- optional ambience control
- accessibility preferences entry
- demo reset button
- responsive mobile navigation sheet
- global toast and inline alert regions

### 8.2 Route a request

- request composer with example prompts
- submit / route action
- clarification chip group
- interpreted-request summary
- primary owner result
- authority/approver result
- backup contact result
- `Why this route` evidence panel
- alternative routes list
- related position-description links
- clear query action

### 8.3 People & roles directory

- search input
- filter rail or filter sheet
- active-filter chips
- result count
- list/table view toggle where space permits
- sortable person rows
- compact responsibility preview
- tier, division, status, and authority filters
- empty state and clear-all action

### 8.4 Person detail

- identity and role header
- synthetic contact block
- responsibility summary
- authority summary
- supervisor chain
- direct-report count
- backup contacts
- related services
- link to full position description
- previous-context return action

### 8.5 Position detail

- position purpose
- essential duties
- responsibility matrix
- authority and limits
- consulted-on list
- qualifications
- work context
- incumbents, if applicable
- reporting relationship
- print-friendly presentation

### 8.6 Organization map

- tier legend
- zoom controls
- reset/fit control
- search-within-map
- division filters
- hierarchy canvas
- selected-node inspector
- breadcrumb chain
- accessible outline alternative
- minimap only if it improves orientation at desktop widths

### 8.7 Practice inbox

- scenario list
- message reader
- owner selection
- approver selection
- rationale field or selectable rationale
- submit decision action
- result comparison
- next scenario action
- progress indicator
- reset practice action

### 8.8 About this demo

- product thesis
- synthetic-data disclosure
- exact dataset composition
- limitations
- accessibility preferences
- audio and motion controls
- keyboard shortcuts
- data reset
- sales-demo guided tour launcher

## 9. User journeys

### Journey A — Route an ambiguous request

1. Maya opens Route a request.
2. She enters: “A youth league says the field lights failed before tonight’s game.”
3. The system presents its interpreted intent before the answer.
4. It identifies a primary owner, an approver if spending or closure is implicated, and a backup.
5. Maya expands `Why this route` and sees matched responsibilities in plain language.
6. She opens the owner in a context-preserving side inspector.
7. She copies synthetic contact details or opens the full position description.
8. A visible notice reminds her this is demo-only information.

Success: owner, authority, backup, and reason are all available without restarting the search.

### Journey B — Resolve an authority question

1. Jordan searches “approve emergency pool closure.”
2. Search results distinguish people, positions, responsibilities, and authorities.
3. Jordan selects an authority result.
4. The product shows scope, limits, responsible operator, approver, and escalation path.
5. Jordan opens the superior role while retaining a breadcrumb back to the authority.

Success: the UI never conflates “does the work” with “may authorize the decision.”

### Journey C — Explore a supervisor chain

1. Casey searches a supervisor by role-linked playful name.
2. The person page shows manager, chain to Director, backups, and direct reports.
3. Casey opens the org map centered on that person.
4. The map highlights only the relevant lineage and immediate reports by default.
5. Casey switches to the accessible outline and reaches the same information by keyboard.

Success: map and outline expose equivalent hierarchy and selection state.

### Journey D — Practice inbox triage

1. Maya opens a medium-difficulty synthetic message.
2. She chooses an owner and approver from constrained searchable controls.
3. She submits her decision.
4. The result shows aligned choices, missed considerations, and source responsibilities.
5. She retries or advances; progress is local to the demo session.

Success: feedback teaches routing logic rather than grading personality or confidence.

### Journey E — Sales presentation

1. Alex resets the demo.
2. Alex begins with an inbox-shaped request and routes it in natural language.
3. Alex reveals the evidence panel and explains ownership versus authority.
4. Alex follows the backup into the supervisor chain and opens the org map.
5. Alex completes one practice scenario.
6. Alex closes on dataset breadth, transparency, and applicability to a real implementation.

Success: all steps work from seeded content and can be completed in 6–8 minutes.

## 10. Interaction behavior

### 10.1 Search and routing

- Submit on button activation or `Cmd/Ctrl+Enter`; plain Enter adds a line in multiline input.
- Do not route while the user is typing.
- Debounced directory suggestions MAY appear after two characters and 200–300 ms.
- Suggestions MUST group by People, Positions, Responsibilities, and Authorities.
- Routing answers MUST show interpreted intent and evidence; never present an unexplained magic answer.
- Clarification MUST precede a low-confidence route when two owners are materially plausible.
- Each route MUST provide a deterministic seeded response for sales-demo examples.

### 10.2 Context and navigation

- Side inspectors MAY support quick inspection but MUST have equivalent full-page URLs.
- Closing an inspector returns focus to its opener.
- Back navigation restores search query, filters, scroll position, and selected map node.
- Copy actions confirm success in a polite live region and visible toast.
- Destructive reset actions require confirmation and explain their scope.

### 10.3 Organization map

- Initial map view fits the relevant hierarchy rather than all 75 labels at once.
- Wheel scrolling MUST NOT unexpectedly zoom the map; zoom requires controls or modified gesture.
- Keyboard users can move parent, child, previous sibling, and next sibling.
- Selection is not encoded by color alone.
- Dense areas collapse by division and disclose hidden-node counts.
- The outline view is first-class, not a fallback disclaimer.

### 10.4 Practice feedback

- No countdown timers.
- Submission locks the current selection only while feedback is evaluated.
- Correctness feedback uses text and icon, not green/red alone.
- Retry clears answers but preserves the scenario.
- Reset clears practice progress after confirmation.

## 11. Responsive behavior

### Wide desktop — 1440 px and above

- Persistent left navigation; content max width approximately 1440 px.
- Routing result may use a 7/5 evidence-to-contact split.
- Directory supports compact table view.
- Org map and inspector can coexist.

### Desktop — 1024–1439 px

- Persistent or compact navigation.
- Two-column result layouts remain when each column stays at least 360 px.
- Filter rail may collapse into a popover.

### Tablet — 768–1023 px

- Navigation collapses to header control.
- Tables transform to semantic stacked rows without losing labels.
- Org inspector becomes a bottom sheet or subsequent region.
- Primary actions stay visible without sticky overlays obscuring content.

### Mobile — 320–767 px

- Single-column flow.
- Routing evidence follows answer summary; it is never hidden by default behind hover.
- Filters open as a full-height sheet with Apply and Clear actions.
- Org map defaults to the accessible outline; visual map remains optional.
- Contact and action rows wrap without horizontal scrolling.
- Touch targets are at least 44 × 44 CSS px.

### Extreme and print states

- At 200% zoom, no information or action is clipped at 1280 × 1024 viewport.
- Position descriptions print in high-contrast, low-ink form without decorative contours.
- Landscape mobile MUST remain usable; avoid viewport-height traps.

## 12. Loading, empty, error, and offline states

### Loading

- Use stable skeleton blocks only where layout is known.
- Do not use skeleton text for more than 1.5 seconds; switch to explicit progress copy.
- Keep the submitted query visible while routing.
- Map loading shows a labeled progress region and an accessible outline placeholder.

### Empty

- New route: “Describe the request you need to place.” plus three varied examples.
- No directory matches: identify active constraints and offer `Clear filters`.
- No backups: “No designated backup in this demo dataset” and show supervisor escalation.
- No practice progress: invite the user to start, without fake achievement metrics.

### Error

- Preserve user input and selections.
- State what failed, what remains available, and the next action.
- Route failure offers Retry and Browse directory.
- Map failure automatically offers the hierarchy outline.
- Copy failure exposes selectable text.
- Never use “Something went wrong” as the only message.

### Offline / unavailable demo data

- Show a page-level status banner.
- Keep previously loaded content readable.
- Disable unavailable actions with adjacent explanation.
- Do not imply that a municipal system is down; say “Demo dataset is unavailable.”

## 13. Accessibility, motion, and audio

- Target WCAG 2.2 AA.
- All functions MUST be operable with keyboard alone.
- Visible focus indicators MUST have at least 3:1 contrast against adjacent colors.
- Text contrast MUST be at least 4.5:1; large text at least 3:1.
- Landmark order, heading levels, labels, descriptions, and errors MUST be programmatic.
- Route results and practice feedback use polite live regions; no disruptive focus jump.
- Search combobox behavior MUST follow ARIA Authoring Practices.
- The org outline MUST expose hierarchy via tree semantics or an equally understandable list.
- Names MUST NOT be the sole indication of role, tier, division, or responsibility.
- Playful names MUST remain respectful and readable by screen readers.
- Audio is off by default and starts only after explicit user activation.
- Audio control includes Off, Quiet, and Standard; no autoplay and no hidden audio.
- Audio preference persists locally and is visible from every page.
- Ambience MUST stop immediately when Off is selected.
- All critical feedback is visual and textual; audio is never required.
- Respect `prefers-reduced-motion` on first load.
- Reduced motion disables parallax, fireflies, animated contours, spring movement, and smooth zoom.
- A visible Motion setting supports System, Reduced, and Full.
- Motion settings never override an OS reduction with more motion unless the user explicitly chooses Full.
- No flashing, strobing, rapid brightness changes, or more than three flashes per second.

## 14. Product copy style

### Voice

- Competent public-service colleague: calm, precise, warm, and non-theatrical.
- Use direct verbs: Route, Review, Compare, Open, Clear, Copy.
- Prefer “responsible for” over “owns” in formal detail; “owner” is acceptable in compact UI.
- Explain government concepts in plain language without flattening real distinctions.
- Address the user as “you” only when giving instructions.
- Keep sentences short, but do not fragment every label.

### Naming

- Playful names MAY reference parks, trees, trails, weather, or civic fieldcraft.
- Names MUST look like plausible fictional people, not jokes or mascots.
- Never use a pun in safety, error, authority, or accessibility copy.
- Always pair a person name with a role in routing results.

### Required disclosure copy

Primary badge: `Synthetic demo data`  
Expanded notice: `Civic Canopy uses fictional people, contact details, requests, and policies for demonstration. Do not use this information for real municipal work.`

### Example interface copy

- Composer label: `What needs to be routed?`
- Composer hint: `Describe the request, decision, location, and urgency if known.`
- Evidence action: `Why this route`
- Backup label: `If the primary contact is unavailable`
- Needs-clarification heading: `One detail will improve this route`
- Empty directory: `No people or roles match these filters.`
- Map outline action: `View hierarchy as a list`

## 15. Sales-demo narrative

### Act 1 — The handoff problem (60 seconds)

Open a seeded practice message about failed field lights. Frame the cost of tribal knowledge:
requests bounce, authority is unclear, and backups live in private spreadsheets.

### Act 2 — Explainable routing (2 minutes)

Route the message in natural language. Pause on interpreted intent, primary responsibility,
approval authority, backup, and matched evidence. Emphasize explainability over chatbot theater.

### Act 3 — Organizational context (2 minutes)

Open the responsible supervisor, follow the chain, and center the org map. Show that the atlas
connects the service catalog to real reporting and coverage relationships.

### Act 4 — Learning loop (90 seconds)

Complete the same scenario in Practice inbox. Compare the user's choice to the model answer
and cite the position description. Emphasize onboarding and consistency.

### Act 5 — Trust and extensibility (60 seconds)

Open About this demo. State clearly that all data is synthetic, show the exact 75-person scope,
and distinguish the sales concept from a production implementation.

### Presenter guardrails

- Do not call routing “AI magic.”
- Do not imply live integration.
- Do not hide the synthetic-data notice.
- Do not claim automation replaces staff judgment.
- If asked about accuracy, point to evidence, clarification, and governance requirements.

## 16. Explicit anti-slop rules

1. No generic purple/blue AI gradients.
2. No glassmorphism or translucent card soup.
3. No decorative card around every paragraph or field.
4. No excessive pills; reserve pills for filters, statuses, and compact taxonomy.
5. No rounded rectangle where a divider, table row, or plain section works better.
6. No mascot, cartoon ranger, or character clutter.
7. No fake live activity, fake analytics, fake confidence percentages, or fake integrations.
8. No unlabeled icon-only primary actions.
9. No hover-only detail or desktop-only critical path.
10. No autoplay audio, autoplay tour, or motion gate before content.
11. No giant hero headline that pushes the product below the fold.
12. No randomized routing results in a sales demo.
13. No generic “Ask anything” copy; prompts must establish routing scope.
14. No conflation of person, position, responsibility, service, and authority.
15. No invented legal claims or realistic emergency instructions.
16. No real city seals, logos, employee names, addresses, phone numbers, or domains.
17. No nature metaphor in every sentence; fieldcraft is a visual accent, not a gimmick.
18. No low-contrast forest-on-forest text.
19. No parallax on text, forms, tables, or essential controls.
20. No dead-end empty state; every empty state offers a relevant next action.

## 17. Machine-checkable acceptance criteria

The following YAML is normative and intended for automated QA ingestion.

```yaml
acceptance_criteria:
  - id: DATA-001
    assertion: dataset.people.total == 75
  - id: DATA-002
    assertion: dataset.people.by_tier.director == 1
  - id: DATA-003
    assertion: dataset.people.by_tier.assistant_director_coo == 1
  - id: DATA-004
    assertion: dataset.people.by_tier.senior_manager == 6
  - id: DATA-005
    assertion: dataset.people.by_tier.division_head == 12
  - id: DATA-006
    assertion: dataset.people.by_tier.supervisor == 55
  - id: DATA-007
    assertion: sum(dataset.people.by_tier.values) == dataset.people.total
  - id: TRUST-001
    assertion: page.all(route, directory, person, position, org, practice, about).contains_text("Synthetic demo data")
  - id: TRUST-002
    assertion: dataset.contains_real_people == false
  - id: TRUST-003
    assertion: app.claims_live_integration == false
  - id: ROUTE-001
    assertion: route.seeded_queries.count >= 3
  - id: ROUTE-002
    assertion: route.result.has_all(primary_owner, interpreted_intent, confidence_band, reasoning_bullets, suggested_next_step)
  - id: ROUTE-003
    assertion: route.result.confidence_band in ["High", "Medium", "Needs clarification"]
  - id: ROUTE-004
    assertion: route.result.fake_percentage_confidence == false
  - id: ROUTE-005
    assertion: route.low_confidence.prompts_for_clarification == true
  - id: AUTH-001
    assertion: responsibility.owner_field != responsibility.approver_field
  - id: AUTH-002
    assertion: authority.detail.has_all(scope, limit, position, escalation_path)
  - id: DIR-001
    assertion: directory.search.supports_all(name, title, division, responsibility, authority)
  - id: DIR-002
    assertion: directory.no_results.has_action("Clear filters")
  - id: PERSON-001
    assertion: person.detail.has_all(title, division, supervisor_chain, backup_contacts, position_link)
  - id: POSITION-001
    assertion: position.detail.has_all(summary, essential_duties, responsibilities, authorities, qualifications, work_context)
  - id: ORG-001
    assertion: org.visual_map.has_equivalent("accessible_outline")
  - id: ORG-002
    assertion: org.selection.uses_color_only == false
  - id: ORG-003
    assertion: org.wheel_scroll_zooms_without_modifier == false
  - id: PRACTICE-001
    assertion: practice.scenarios.count >= 3
  - id: PRACTICE-002
    assertion: practice.feedback.has_all(recommended_owner, rationale, source_responsibilities)
  - id: STATE-001
    assertion: form.error.preserves_user_input == true
  - id: STATE-002
    assertion: loading.layout_shift_score <= 0.1
  - id: STATE-003
    assertion: error.generic_only_message == false
  - id: A11Y-001
    assertion: wcag.target == "2.2 AA"
  - id: A11Y-002
    assertion: keyboard.primary_flows_pass == true
  - id: A11Y-003
    assertion: contrast.normal_text >= 4.5
  - id: A11Y-004
    assertion: contrast.large_text >= 3.0
  - id: A11Y-005
    assertion: touch_target.minimum_css_px == 44
  - id: A11Y-006
    assertion: zoom.at_200_percent.has_loss_of_content == false
  - id: MOTION-001
    assertion: prefers_reduced_motion.disables_all(parallax, fireflies, animated_contours, spring_motion, smooth_zoom)
  - id: MOTION-002
    assertion: motion.control.options == ["System", "Reduced", "Full"]
  - id: AUDIO-001
    assertion: audio.default == "Off"
  - id: AUDIO-002
    assertion: audio.requires_explicit_activation == true
  - id: AUDIO-003
    assertion: audio.is_required_for_feedback == false
  - id: RESPONSIVE-001
    assertion: viewport.width_320.has_horizontal_content_scroll == false
  - id: RESPONSIVE-002
    assertion: viewport.width_768.directory_filters_mode == "sheet_or_popover"
  - id: RESPONSIVE-003
    assertion: viewport.width_1440.org_map_and_inspector_can_coexist == true
  - id: DEMO-001
    assertion: demo.reset.restores_seeded_state == true
  - id: DEMO-002
    assertion: demo.happy_path.maximum_minutes <= 8
  - id: SLOP-001
    assertion: visual.generic_ai_gradient_count == 0
  - id: SLOP-002
    assertion: visual.autoplay_audio_count == 0
  - id: SLOP-003
    assertion: visual.unexplained_glass_card_count == 0
```

## 18. Release readiness checklist

- [ ] Exactly 75 synthetic people pass tier-count assertions.
- [ ] Every primary page exposes the synthetic-data label.
- [ ] Three seeded routing requests complete deterministically.
- [ ] Responsibility and authority are visibly distinct in every relevant result.
- [ ] All person pages expose a supervisor chain and backup or explicit no-backup state.
- [ ] All position pages include complete job-description sections.
- [ ] Org map and outline remain synchronized.
- [ ] Practice inbox includes at least three graded scenarios.
- [ ] Empty, loading, error, and unavailable-data states are reviewed.
- [ ] Keyboard, screen-reader, zoom, contrast, and reduced-motion checks pass.
- [ ] Audio defaults off and can be stopped instantly.
- [ ] Mobile route, directory, person, org outline, and practice flows pass at 320 px.
- [ ] Demo reset restores known state.
- [ ] Presenter can complete the narrative in 6–8 minutes.
- [ ] Anti-slop review finds no prohibited patterns.
