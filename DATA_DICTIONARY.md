# Civic Canopy Parks & Recreation Data Dictionary

This package describes a wholly fictional municipal Parks & Recreation department for administration-routing practice. Names, addresses, extensions, emails, biographies, decisions, and scenarios are invented. The organization contains exactly 75 people: one Director, one Assistant Director/COO, six Senior Managers, twelve Division Heads, and fifty-five Supervisors.

## Files

| File | Grain | Purpose |
|---|---|---|
| `data/people.json` | One record per person/position | Organization chart, position description, authority, information stewardship, and routing vocabulary |
| `data/divisions.json` | One record per operating division | Division identity, leadership references, services, systems, measures, and escalation path |
| `data/scenarios.json` | One record per practice case | Realistic intake, expected routing, backup, escalation, and authority caution |
| `scripts/validate-data.mjs` | Executable specification | Validates cardinality, required fields, references, hierarchy, scenario chains, and rich descriptions |

All files use UTF-8 JSON with two-space indentation. IDs are stable opaque identifiers; consumers must not infer authority from numeric order.

## `people.json`

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Unique person identifier, formatted `P###` |
| `name` | string | Tasteful fictional display name |
| `pronouns` | string | Display pronouns supplied for the fictional person |
| `level` | enum | `Director`, `Assistant Director/COO`, `Senior Manager`, `Division Head`, or `Supervisor` |
| `title` | string | Full position title |
| `division` | string | Operating division name; executive leaders use `Executive Office` |
| `portfolio` | string | Services or outcomes for which the position is accountable |
| `reportsTo` | string or null | Person ID of direct supervisor; null only for the Director |
| `backupId` | string | Person ID designated for first-line continuity coverage; Supervisor backups are always in the same division |
| `backupScope` | string | Work the backup may perform to acknowledge intake, preserve records, and maintain continuity |
| `backupReason` | string | Operational reason this person is a credible continuity partner |
| `backupAuthorityLimit` | string | Explicit boundary: coverage never transfers reserved authority and remains subject to the backup's own written delegation |
| `location` | string | Fictional primary work location |
| `email` | string | Fictional `@civiccanopy.gov` address |
| `phoneExtension` | string | Unique fictional extension |
| `status` | string | Current directory status; all seed records are `Active` |
| `avatarSeed` | string | Stable non-sensitive seed for generated avatars |
| `shortBio` | string | Brief leadership style description |
| `purpose` | string | Why the position exists |
| `jobSummary` | string | Scope and accountabilities in prose |
| `keyDuties` | string[] | Six to ten principal duties |
| `decisionRights` | string | Decisions the role may make and governing boundaries |
| `approvalLimits` | string | Typed, explicitly illustrative training delegation covering budgeted requisitions, operating/service exceptions, and reserved authorities; never legal authorization |
| `informationOwned` | string[] | Records and information domains stewarded by the role |
| `systems` | string[] | Principal fictional or representative systems used by the role |
| `recurringRhythms` | string[] | Regular meetings, reviews, and planning cycles |
| `successMeasures` | string[] | Outcome or control measures used to evaluate the work |
| `escalationTriggers` | string[] | Conditions requiring prompt elevation |
| `keywords` | string[] | Lowercase search/routing terms |
| `commonQuestions` | string[] | Typical questions routed to the role |
| `funFact` | string | Light fictional detail; never used for routing or authority |

### Hierarchy and continuity rules

- `reportsTo` forms a directed, acyclic tree terminating at the one Director.
- The Assistant Director/COO reports to the Director; six Senior Managers report to the COO; each Senior Manager covers two divisions; each Division Head reports to the assigned Senior Manager; Supervisors report to their Division Head.
- Every `backupId` resolves and differs from the record's own ID. Every Supervisor backup belongs to the same division. `backupScope`, `backupReason`, and `backupAuthorityLimit` explain what continuity means for the pairing.
- A backup may acknowledge intake, preserve the record, maintain a scheduled handoff, and use their own current delegation. The designation does not transfer contract, personnel, closure, policy, fee, or public-statement authority.
- Because every person has one internal backup in a finite set, reciprocal or ring coverage can exist; cycle prohibition applies to the supervisory hierarchy.

## `divisions.json`

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Three-letter division code used by scenarios |
| `name` / `shortName` | string | Formal and abbreviated names |
| `mission` | string | Division's public-service purpose |
| `seniorManagerId` | string | Assigned Senior Manager |
| `divisionHeadId` | string | Accountable Division Head |
| `supervisorIds` | string[] | Four or five supervisors belonging to the division |
| `primaryLocation` | string | Fictional main workplace |
| `servicePortfolio` | string[] | Division service lines |
| `systemsOfRecord` | string[] | Principal operating systems |
| `coreMeasures` | string[] | Division performance measures |
| `servicePrinciples` | string[] | Shared operating norms |
| `standardEscalationPath` | string[] | Division Head → Senior Manager → COO → Director |
| `publicContact` | string | Fictional shared mailbox |
| `officeHours` | string | Standard availability and emergency-coverage note |

The twelve required divisions are represented once each. Supervisor allocation is 5 each in the first seven divisions and 4 each in the remaining five, totaling 55.

## `scenarios.json`

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Unique practice scenario ID, `S###` |
| `title` | string | Short case label |
| `category` | string | Division code |
| `division` | string | Formal division name |
| `situation` | string | Concise intake narrative |
| `expectedPrimaryOwnerId` | string | Supervisor expected to own first routing and operating record |
| `expectedBackupId` | string | Continuity backup copied from the primary owner's person record |
| `expectedApproverId` | string or null | Separate approving role when the case requires one; null means there is no separate approver in the model answer |
| `authorityType` | enum | Model-answer posture: `approve`, `authorize`, `inspect`, `recommend`, `assign`, `escalate`, or `none` |
| `authorityReason` | string | Why that authority posture applies to the facts presented |
| `authorityLimitApplied` | string | Delegation boundary used in the model answer |
| `consultedOwnerIds` | string[] | Other roles whose expertise or operating responsibility should inform the route |
| `alternativeOwnerIds` | string[] | Plausible competing routes considered during the exercise |
| `clarifyingFacts` | string[] | Missing or conditional facts that can change ownership, consultation, or approval |
| `difficulty` | enum | `easy`, `medium`, or `ambiguous` |
| `sender` | string | Fictional sender display and non-deliverable example address |
| `subject` | string | Practice-inbox subject line |
| `messageBody` | string | Realistic sender message of at least 80 characters |
| `acknowledgementTarget` | string | Case-specific target and content for acknowledging intake |
| `immediateAction` | string | First responsible administrative action, distinct from a final decision |
| `afterHoursRoute` | string | Case-specific route to the established duty/continuity channel, without inventing emergency instructions |
| `supervisorChain` | string[] | Actual chain above the owner, ending with the Director |
| `routingReason` | string | Why the selected portfolio is primary |
| `requiredIntakeFields` | string[] | Minimum facts needed to begin responsible handling |
| `cautionAuthorityNote` | string | Safety, privacy, legal, procurement, or delegated-authority boundary |
| `expectedFirstResponse` | string | General acknowledgement expectation; urgent cases override routine timing |
| `practicePrompt` | string | Instruction for an administrator using the case as an exercise |

Scenario ownership identifies the **coordinator**, not necessarily the approver or sole subject-matter authority. `expectedApproverId` is deliberately separate, and consulted/alternative roles make cross-functional seams visible. Staff must follow established emergency and continuity procedures, law, labor agreements, procurement rules, records schedules, privacy requirements, and current written delegations. Dollar limits are fictional training data, not legal authorization.

The dataset contains at least one practice case for every Supervisor. Each case has at least two literal routing-vocabulary overlaps with the intended owner's `keywords`; this supports deterministic sales demonstrations while the clarifying facts and alternatives preserve realistic ambiguity.

## Validation

From the repository root:

```bash
node scripts/validate-data.mjs
```

A successful run prints `DATA VALIDATION PASSED`, the exact level counts, 12 divisions, the scenario count, and 55 supervisor assignments, then exits 0. Validation also enforces same-division Supervisor continuity, backup semantics, typed authority fields, resolvable approver/consulted/alternative references, Supervisor scenario coverage, message richness, intended-owner vocabulary overlap, and differentiated rhythms, escalation triggers, and illustrative approval limits.
