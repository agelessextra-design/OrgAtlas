# Civic Canopy Data Quality Review

**Audit scope:** `data/people.json`, `data/divisions.json`, and `data/scenarios.json`  
**Review lens:** realism, respectful humor, role differentiation, routing usefulness, and sales-demo quality  
**Disposition:** **Not yet sales-demo ready, despite passing structural validation.**

Civic Canopy is explicitly fictional. That is an asset: the cast should make administrators smile and remain memorable. The current data has a credible municipal service taxonomy and several strong practice cases, but its generated patterns are visible enough to make the organization feel synthetic in the wrong way. The biggest risks are not broken references; they are misleading authority/backup semantics, undifferentiated position descriptions, and seeded scenarios that often do not share a routing keyword with their intended owner.

## Executive scorecard

| Area | Result | Sales-demo assessment |
|---|---:|---|
| People | Exactly **75** | Pass |
| Role mix | **1 Director, 1 COO, 6 Senior Managers, 12 Division Heads, 55 Supervisors** | Pass |
| Divisions | **12** | Pass |
| Scenarios | **33** | Good breadth, incomplete role coverage |
| Hierarchy | One connected, acyclic reporting tree; spans match the design | Pass |
| Pronouns | **26 she/her, 25 he/him, 24 they/them** | Numerically balanced; presentation pattern feels mechanical |
| Supervisor scenario coverage | **33 of 55 supervisors represented; 22 have no scenario** | Needs work |
| Seeded scenario/owner keyword overlap | **16 of 33 have at least one direct overlap; 17 have none** | Blocker for routing demo |
| Exact shared position copy | 75/75 share the same normalized bio, purpose, summary, and fun-fact templates | Blocker for differentiation |
| Exact shared rhythms/triggers | 75/75 have the same recurring rhythms and escalation triggers | Major issue |
| Scenario first-response copy | 33/33 identical | Major issue |
| Structural validator | `DATA VALIDATION PASSED` | Necessary, not sufficient |

## What already works

1. **The macro-organization is believable.** The twelve divisions cover finance, people operations, planning/real estate, capital delivery, maintenance, natural resources, recreation, aquatics/sports, facilities, enterprise events, communications, and technology. For a fictional city of 100,000–600,000 residents, this is broad but defensible.
2. **The reporting structure is easy to explain.** The COO has six direct-report Senior Managers; every Senior Manager has two Division Heads; each Division Head has four or five Supervisors. This is an excellent demo hierarchy.
3. **Division missions are concise and differentiated.** Examples such as “Protect habitat and connect people to nature responsibly” and “Make information clear, service responsive, and participation meaningful” sound credible without becoming jargon-heavy.
4. **Many scenarios contain useful intake details and responsible cautions.** The cash variance, accommodation, public records, change order, youth safeguarding, pool contamination, event permit, media inquiry, and phishing cases model good administrative instincts.
5. **The humor is role-linked rather than random.** Names such as Willow Parks, Grant Ledger, Atlas Greene, Sylvie Arbor, and Clara Signal are memorable and generally stay on the professional side of whimsy.
6. **Pronoun representation is broad.** The corpus includes she/her, he/him, and they/them at every tier, including executive leadership.

---

# Priority findings

## P0 — Blockers before a live sales demo

### 1. “Owner” and “approver” are not actually modeled separately in scenarios

The product thesis asks who owns work, who can approve it, and who covers it. Each scenario contains an `expectedPrimaryOwnerId`, a backup, and a supervisor chain—but **no explicit recommended approver, authority type, approval threshold, consulted role, or alternative owner**. A supervisor chain is not an approval chain.

This is most visible in scenarios where approval is central:

- **S001 Year-end purchase request:** procurement coordination is correct, but the approving role should vary by estimated cost, contract vehicle, and budget authority.
- **S011 Construction change order:** the owner can coordinate, but change authority depends on contract delegation and amount.
- **S021 Community center room conflict:** the note says fee waivers beyond delegation require approval, but the approver is not named.
- **S024 Tournament rental exception:** hours, vendors, alcohol, occupancy, fees, and security likely have different authorities.
- **S027 Major event permit coordination:** this is deliberately cross-functional, yet only one owner and the generic management chain are represented.
- **S028 Sponsorship proposal:** naming rights and exclusivity are reserved, but the actual decision path is absent.

**Demo risk:** A presenter cannot reliably demonstrate the product’s central distinction between responsibility and authority. The data may teach users to escalate everything upward rather than identify the correct decision-maker.

**Precise fix:** Add, per scenario:

- `expectedApproverId` (nullable when no separate approval is needed);
- `authorityType` (approve, authorize, inspect, recommend, assign, or escalate);
- `authorityReason` and `authorityLimitApplied`;
- `consultedOwnerIds` and `alternativeOwnerIds`;
- `clarifyingFacts` that can change the owner or approver.

For amount-sensitive cases, create two or three deterministic variants (for example, a $7,500 routine purchase, a $35,000 purchase, and an unbudgeted purchase) so the demo visibly changes the authority answer.

### 2. Backup assignments look algorithmic and sometimes operationally implausible

Backups are mostly “the next ID,” not like-for-like continuity coverage.

- All **12 Division Heads** back up a head in another division, forming a departmentwide ring (P009 → P010 → … → P020 → P009).
- Senior Managers also form a simple sequence rather than portfolio-paired coverage.
- Supervisor backups usually point to the next unrelated service within the division: Procurement → Grants Compliance; Cash Controls → Procurement; Youth Programs → Older Adult Services; Data Governance → Cybersecurity.
- **P063 Facility Security Supervisor backs up to P056 Aquatics Operations Supervisor**, crossing both division and Senior Manager portfolio. This is the clearest apparent data defect.
- The Director’s backup is the COO, which is realistic, but the COO’s backup being one Senior Manager needs an acting-authority explanation.

The dictionary says a backup is for first contact/continuity and does not inherit authority. That caveat is sound, but the UI and scenarios call these records the expected backup, which implies useful subject-matter coverage.

**Demo risk:** A buyer will click “If the primary contact is unavailable,” see an unrelated specialty, and question the entire responsibility model.

**Precise fix:**

1. Fix P063 immediately; assign an in-division, operationally plausible facility coverage role.
2. Decide what `backupId` means and rename/display it accordingly:
   - **Intake backup:** may acknowledge, preserve records, and contact the responsible leader; or
   - **Acting/functional backup:** can perform defined work and must be qualified/delegated.
3. Add `backupScope`, `backupReason`, and optionally `backupAuthorityLimit`.
4. Prefer paired or hub-and-spoke coverage based on adjacent competence, geography, or a deputy function—not ID order.
5. Add at least one scenario where a backup handles intake but must escalate a reserved decision, making the boundary teachable.

### 3. Position descriptions are mass-produced rather than role-specific

After replacing each record’s portfolio/division variable, all **75 of 75** records use the same:

- short-bio template;
- purpose template;
- job-summary template;
- fun-fact template.

Normalized decision-rights copy is also effectively identical across the corpus. Key duties follow one template per tier (with only a minor supervisor variation). All 75 people have the exact same five recurring rhythms and exact same five escalation triggers. `commonQuestions` and `informationOwned` are likewise portfolio substitutions rather than genuinely different content.

Examples of awkward generated prose:

- “Finance, Revenue & Procurement & People, Safety & Administration”
- “Planning, GIS & Real Estate & Capital Development & Project Delivery”
- “Ensure … advances [division] through equitable service, sound controls, and visible accountability.” repeated 75 times
- Every person “Keeps a small ‘bright idea’ card file…”

**Demo risk:** Opening a second or third person page reveals the template immediately. The product promises full position descriptions and role differentiation; the current copy makes the detail pages feel padded.

**Precise fix:** Rewrite by role family, not by string substitution.

- Give every Supervisor **3–4 duties unique to the service**, plus 2 shared people-management/control duties.
- Give every Division Head distinct cross-service tradeoffs and reserved decisions.
- Give Senior Managers explicit portfolio integration work rather than concatenated division names.
- Vary rhythms by work: daily dispatch for maintenance/security; seasonal readiness for aquatics; monthly close for finance; design gates for capital; content calendar for communications; patch/change windows for technology.
- Vary escalation triggers: tree failure and storm closure are not the same as records deadlines, cyber incidents, cash discrepancies, or safeguarding.
- Write 12–20 reusable but varied fun-fact patterns, then customize them. No fun fact should mention an authority, safety, or accessibility decision.
- Replace portfolio concatenations with human phrases, e.g. “financial stewardship and workforce administration” or “planning and capital delivery.”

### 4. Routing keywords do not support many of the seeded scenarios

Using lowercase tokens from each scenario title + situation, **17 of 33 intended owners have no direct overlap with their own `keywords` array**. Examples:

| Scenario | Intended owner | Missing demo-language concepts |
|---|---|---|
| S001 purchase request | Procurement Services | purchase, vendor, quote, equipment, bid |
| S003 grant reimbursement | Grants Compliance | grant, reimbursement, claim, eligible cost |
| S005 accommodation intake | HR Operations | accommodation, workplace adjustment, interactive process |
| S008 map correction | GIS & Spatial Data | GIS, map, layer, location, trailhead |
| S009 construction easement | Real Estate | easement, parcel, right-of-entry, access |
| S013 hazardous tree | Urban Forestry | tree, limb, hazard, arborist |
| S016 trail washout | Trails Stewardship | trail, washout, closure, erosion |
| S017 wildlife conflict | Open Space Rangers | coyote, wildlife, animal, conflict |
| S022 pool contamination | Aquatics | pool, contamination, closure, water quality |
| S025 HVAC outage | Building Systems | HVAC, cooling, boiler, outage, temperature |
| S027 major event permit | Special Events | event, festival, permit, attendance, alcohol |
| S028 sponsorship | Partnerships | sponsorship, naming rights, exclusivity, donor |
| S030 repeated 311 complaint | Customer Service & 311 | 311, complaint, resident, case, repeat report |
| S032 phishing | Cybersecurity | phishing, credentials, malicious link, compromised account |

A separate portfolio-token check found **12 people whose keyword list omits a literal portfolio term**, including GIS (P004/P032), 311 (P019/P069), art (P012/P039), and division-head tail services such as warranty, fleet, and improvement. This appears to come from a ten-keyword cap that favors the first words in long portfolios.

**Demo risk:** Seeded happy-path prompts can return weak or wrong results if the matcher relies on the declared routing vocabulary. Even if the implementation searches more fields, the explicit evidence panel will be hard to explain.

**Precise fix:**

- Build keywords from **resident/admin vocabulary and scenario language**, not just tokenized organization labels.
- Retain important acronyms and numbers (`GIS`, `311`, `HVAC`, `ADA` where contextually appropriate).
- Add common objects, symptoms, and actions: fountain, tree limb, vendor, reimbursement, naming rights, credentials, closure.
- Add disambiguators and negative/alternative cues where ownership overlaps.
- Require every seeded scenario to match at least **two high-value keywords or one exact example phrase** for its intended owner.
- Add an automated seeded-query routing test; do not merely check that arrays are nonempty.

---

## P1 — Major credibility and demo-quality issues

### 5. Approval limits are broad, repetitive, and sometimes semantically misleading

Approval limits are tier-generated:

- 55 Supervisors: identical **$10,000** routine-purchase language;
- 12 Division Heads: identical **$50,000** language;
- 6 Senior Managers: identical **$100,000** language;
- COO: **$250,000**;
- Director: broad charter/code/policy language.

A purchase delegation can be realistic, but assigning the same generic commitment language to records, HR, public information, rangers, cyber, accessibility, and security roles implies that financial authority is their defining approval limit. “May approve commitments” also sits uneasily beside “contracts … follow reserved legal and executive authority.”

**Precise fix:** Split authority into typed entries:

- budgeted purchase/requisition approval;
- contract signature/change authority;
- fee refund/waiver authority;
- schedule/closure authority;
- personnel authority;
- public statement/release authority;
- safety/security incident authority;
- records/privacy authority.

Use `Not applicable` where a role has no special authority of that type. State who receives an escalation instead of saying only that reserved decisions “escalate.” Make all dollar amounts visibly illustrative and not legal advice.

### 6. The names move from charming to costume-like too often

The strongest names resemble plausible people with a subtle role echo: Willow Parks, Cedar Oakley, Morgan Northstar, Mason Bridge, Sylvie Arbor, Marina Lane, Grant Ledger, and Clara Signal.

The highest-risk names either read like job labels, overt puns, or invented mascot names:

- **Feeona Parks** — “fee on a parks” is too conspicuous and may sound like commentary on public fees.
- **Axel Fixer** — cartoon mechanic.
- **Ranger Hart** and **Coach Ellis** — occupational titles used as first names confuse name vs role.
- **Vera Volunteer, Cora Center, Vance Venue, Patty Partners** — direct portfolio repetition.
- **Crystal Clear, Callie Answer, Perry Better** — slogan/copy phrases rather than people.
- **Boiler Benning, Securea Gates, Sys Morgan, Digi Rowan, Cy Barr** — visibly constructed tech/facilities puns.
- **Miles Milestone** — alliterative gag.
- **Etta Agenda** — phrase-level pun.

A second group is usable but should not all appear together: Penny Balance, Reed Register, Drew Parcel, Aria Blueprint, Warren Close, Flora Wells, Trey Pathwell, Fielding Green, Sol Powers, Pressley Quinn, Dana Trust.

**Demo risk:** One playful name is a smile; five consecutive role-puns make the dataset look like a novelty directory. Safety/security/cyber roles especially should not sound unserious.

**Precise fix:** Keep roughly one subtle role-linked name per division and make the rest plausible, culturally varied fictional names. Rename the highest-risk list first. Avoid first names that are themselves titles (`Coach`, `Ranger`) and invented spellings designed only to complete a pun (`Securea`, `Feeona`). Preserve the synthetic disclosure instead of making every name prove fictionality.

### 7. Pronoun balance is commendable but visibly generated

The totals are unusually even: 26 she/her, 25 he/him, 24 they/them. More importantly, the records mostly repeat **she/her → he/him → they/them** in ID order across the hierarchy. Several conventionally gender-coded names are intentionally paired against expectation (for example Ada with he/him and Della with he/him). Any individual pairing is valid; the concern is the corpus-level algorithmic pattern, not a person’s pronouns.

**Demo risk:** The regular cycle makes inclusion look synthetic/tokenized, and a presenter may be distracted by buyer commentary about names rather than the product.

**Precise fix:** Preserve approximately the same overall representation and every tier’s inclusion, but shuffle assignments/names into a non-periodic distribution. Review names and pronouns together as fictional character identities, without treating culturally or gender-ambiguous names as errors. Consider whether the demo should include additional pronoun options only if the UI/data model supports them respectfully.

### 8. Scenario coverage is broad by division but thin by service and difficulty

There are 33 scenarios across all 12 divisions:

- 3 each for FIN, PSA, PRE, CAP, PMF, NRT, CRI, AAS, and TDP;
- 2 each for FAM, EEV, and CCE.

Only **33 of 55 Supervisors** appear as primary owners; **22 have zero scenario coverage**. Missing demo-worthy services include Budget, Accounting, Learning & Workforce Development, Executive Administration, Development Review, Park Impact Fees, Capital Program Controls, Accessibility & Public Art, Skilled Trades & Fleet, Habitat Restoration, Environmental Education, Older Adult Services, Arts & Cultural Programs, Athletic Leagues, Energy & Sustainability, Facility Security, Venue Operations, Concessions, Community Engagement, Digital Content & Brand, and Business Systems.

The scenarios also lack explicit difficulty, ambiguity, sender/body realism, and model-answer dimensions described in the product spec. Most have one obvious portfolio noun and one correct owner. Few require clarification or show competing routes.

**Precise fix:**

- Add 12–18 cases so each Supervisor appears at least once, or deliberately define a smaller curated set and ensure every division’s most demo-relevant services are represented.
- Label scenarios `easy`, `medium`, or `ambiguous`.
- Add believable sender, subject, timestamp, and 2–5 sentence message body for practice-inbox presentation.
- Include at least six cross-division cases and six cases where a missing fact changes the route.
- Cover routine, urgent, seasonal, equity/accessibility, financial, privacy, reputational, and continuity situations.

### 9. Response-time language is identical and not urgent enough for urgent cases

All **33 of 33** scenarios say: “Acknowledge within one business day, or immediately for safety, safeguarding, cyber, or continuity conditions.” This copy is reasonable as a global policy, but it is not a scenario-specific expected response.

A hanging limb over a playground, possible workplace injury, pool contamination, youth safeguarding concern, HVAC failure affecting vulnerable users, and compromised credentials need an immediate action expectation—not a one-business-day sentence with a generic exception clause.

**Precise fix:** Separate:

- `acknowledgementTarget`;
- `immediateAction`;
- `serviceTarget` or next-update target;
- `afterHoursRoute`.

Use a small controlled vocabulary such as `Immediate`, `Within 1 hour`, `Same business day`, and `Within 1 business day`, with specific first actions. Avoid pretending to provide real emergency instructions; direct fictional urgent cases to the department’s established emergency procedure.

### 10. Several scenarios need a more realistic cross-functional route

Strong cases are currently flattened to one owner:

- **S004 Workplace injury:** operational supervisor/emergency response + Safety/Risk + HR/claims as appropriate.
- **S008 Public-map error:** GIS owns the data fix, but operations/communications may own field signage and public notice.
- **S011 Change order:** Construction Management coordinates; Capital Controls and procurement/finance may approve.
- **S013 Hazardous tree:** Forestry assesses; district maintenance or rangers may secure the site; communications may be consulted if closure is material.
- **S020 Youth incident:** program owner, safeguarding/HR/legal channel, and possibly emergency reporting are distinct.
- **S025 HVAC outage:** Building Systems handles the asset; facility/program operations handle relocation/closure; procurement may handle emergency purchase.
- **S027 Festival:** events, facility/venue operations, security, risk, permits, concessions, communications, and finance all have defined parts.
- **S030 Broken fountain complaint:** Customer Service owns resident communication/case continuity, while maintenance or facilities owns the repair.
- **S032 Phishing:** Cybersecurity owns containment; privacy/records and leadership may be consulted based on impact.

**Precise fix:** Add coordinator, operating owner, approver, consulted roles, and “route changes if…” conditions. Keep one primary coordinator for clarity, but do not imply sole authority.

---

## P2 — Polish and maintainability

### 11. Two intake fields misspell “reporter”

- S013: `reportor contact`
- S026: `reportor`

**Fix:** Change both to `reporter` (or better, `reporting person/contact`). Add a spellcheck/lint pass for human-facing strings.

### 12. Acronym casing is degraded inside prose

Generated lowercase substitutions produce `gis` in sentences and questions. `GIS`, `HR`, `HVAC`, `311`, and similar tokens should follow house style.

**Fix:** Store a display label separately from normalized search terms; never lowercase a portfolio label to manufacture prose.

### 13. Division metadata is credible but over-standardized

All 12 divisions share the exact same four service principles and exact same office-hours sentence, including “emergency coverage per operating plan.” Shared department principles are appropriate, but repeating them inside every division record creates noise. Office hours are less credible for maintenance, rangers, facilities, security, aquatics, and event operations, which routinely operate evenings/weekends.

**Fix:** Move departmentwide principles to a department-level object. Give divisions 1–2 distinctive operating principles. Separate public office hours from operating/dispatch coverage and state realistic seasonal/after-hours patterns.

### 14. Measures and systems repeat at leadership tiers without role context

There are only 19 distinct success-measure sets and 19 distinct system sets across 75 people, mainly inherited by portfolio. Shared measures are useful, but a Division Head, field Supervisor, and Senior Manager should not look evaluated or equipped identically.

**Fix:** Keep common division measures, then add role-level measures and system permissions/use cases. Example: Urban Forestry may care about hazard inspection cycle and tree survival; its Division Head may care about district backlog, fleet readiness, and canopy-equity delivery.

### 15. Scenario routing reasons and practice prompts are template statements

Every routing reason follows “The [portfolio] Supervisor owns the operating record, first decision, and coordinated handoff…” and every prompt asks the same four actions with a substituted portfolio.

**Fix:** Write 2–3 evidence bullets per case that cite facts from the situation. Vary the practice task: choose an owner, identify a missing fact, distinguish coordinator from approver, pick an after-hours route, or explain why an attractive alternative is wrong.

---

# Recommended remediation sequence

## Before the next sales rehearsal

1. Fix the P063 → P056 cross-division backup and audit every backup for a stated, plausible coverage reason.
2. Add explicit scenario approver/authority fields and model at least six high-value cases end-to-end.
3. Expand keywords so all 33 seeded prompts deterministically reach the intended owner; require two evidence terms per happy-path query.
4. Rewrite the 8–12 people most likely to be opened during the sales narrative (including the field-lights path, owner, backup, leadership chain, and one practice case) so their descriptions are unmistakably differentiated.
5. Rename the highest-risk mascot/pun names visible in those paths.
6. Replace generic response timing for urgent scenarios.
7. Correct `reportor` and acronym casing.

## Before calling the full dataset release-ready

1. Rewrite all 75 roles by service family with unique duties, decisions, rhythms, triggers, and fun facts.
2. Build a typed authority matrix and use it in both people records and scenarios.
3. Cover all 55 Supervisor services or explicitly document intentional exclusions.
4. Add ambiguous/cross-division scenarios, alternatives, consultations, and clarification logic.
5. De-pattern names/pronouns while preserving inclusive representation.
6. Add qualitative automated checks described below.

# Suggested quality gates

The current validator proves referential integrity but not product quality. Add checks for:

- normalized-template duplication thresholds by field;
- exact-duplicate `recurringRhythms`, `escalationTriggers`, and `expectedFirstResponse` prevalence;
- scenario coverage by division and Supervisor;
- seeded query → intended owner routing result;
- minimum scenario/owner keyword or example-phrase overlap;
- important acronym preservation (`GIS`, `311`, `HR`, `HVAC`);
- cross-division backup exceptions requiring `backupReason`;
- approver present whenever a caution mentions approval, authority, waiver, contract, closure, permit, naming, or release;
- spellcheck of human-facing copy;
- periodic pronoun assignment detection as a review warning, not a validity failure;
- no name token that duplicates the role label unless explicitly approved in a playful-name review list.

# Bottom line

The fictional premise is sound, the organizational skeleton is strong, and the scenario topics show good municipal instincts. The data should retain a light touch of parks-and-civic humor. However, the current corpus smiles too hard in the names and not enough in the writing: the characters are punnier than their otherwise identical position descriptions. Sales quality will improve most by making responsibility and authority truly distinct, making backups operationally credible, giving each role a recognizable point of view, and ensuring the exact seeded language routes reliably.
