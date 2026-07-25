#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = async (name) => JSON.parse(await readFile(path.join(root, 'data', name), 'utf8'));
const [people, divisions, scenarios] = await Promise.all([
  load('people.json'), load('divisions.json'), load('scenarios.json')
]);
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const present = (v) => typeof v === 'string' ? v.trim().length > 0 : Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined;
const unique = (values) => new Set(values).size === values.length;

const peopleFields = ['id','name','pronouns','level','title','division','portfolio','backupId','backupScope','backupReason','backupAuthorityLimit','location','email','phoneExtension','status','avatarSeed','shortBio','purpose','jobSummary','keyDuties','decisionRights','approvalLimits','informationOwned','systems','recurringRhythms','successMeasures','escalationTriggers','keywords','commonQuestions','funFact'];
const arrayFields = ['keyDuties','informationOwned','systems','recurringRhythms','successMeasures','escalationTriggers','keywords','commonQuestions'];
const richStrings = ['shortBio','purpose','jobSummary','decisionRights','approvalLimits','funFact'];
const expectedLevels = {'Director':1,'Assistant Director/COO':1,'Senior Manager':6,'Division Head':12,'Supervisor':55};

check(people.length === 75, `Expected 75 people; found ${people.length}`);
check(divisions.length === 12, `Expected 12 divisions; found ${divisions.length}`);
check(scenarios.length >= 55, `Expected at least 55 scenarios; found ${scenarios.length}`);
check(unique(people.map(p => p.id)), 'Person IDs must be unique');
check(unique(people.map(p => p.email)), 'Person emails must be unique');
check(unique(people.map(p => p.phoneExtension)), 'Phone extensions must be unique');
check(unique(divisions.map(d => d.id)), 'Division IDs must be unique');
check(unique(divisions.map(d => d.name)), 'Division names must be unique');
check(unique(scenarios.map(s => s.id)), 'Scenario IDs must be unique');
for (const [level, count] of Object.entries(expectedLevels)) {
  check(people.filter(p => p.level === level).length === count, `${level} count must be ${count}`);
}
check(people.every(p => Object.hasOwn(expectedLevels, p.level)), 'Unknown person level found');

const byPerson = new Map(people.map(p => [p.id, p]));
const byDivisionName = new Map(divisions.map(d => [d.name, d]));
for (const p of people) {
  for (const field of peopleFields) check(present(p[field]), `${p.id}: missing/nonempty required field ${field}`);
  check(p.reportsTo === null || byPerson.has(p.reportsTo), `${p.id}: invalid reportsTo ${p.reportsTo}`);
  check(p.reportsTo !== p.id, `${p.id}: reportsTo self-link`);
  check(byPerson.has(p.backupId), `${p.id}: invalid backupId ${p.backupId}`);
  check(p.backupId !== p.id, `${p.id}: backup self-link`);
  if (p.level === 'Supervisor') check(byPerson.get(p.backupId)?.division === p.division, `${p.id}: Supervisor backup must be in the same division`);
  if (p.level !== 'Director') check(p.reportsTo !== null, `${p.id}: only Director may have null reportsTo`);
  if (p.level === 'Director') check(p.reportsTo === null, `${p.id}: Director must have null reportsTo`);
  if (p.level !== 'Director' && p.level !== 'Assistant Director/COO' && p.level !== 'Senior Manager') {
    check(byDivisionName.has(p.division), `${p.id}: division does not match division metadata`);
  }
  for (const field of arrayFields) {
    check(Array.isArray(p[field]) && p[field].length > 0, `${p.id}: ${field} must be a nonempty array`);
    if (Array.isArray(p[field])) check(p[field].every(present), `${p.id}: ${field} contains an empty value`);
  }
  check(Array.isArray(p.keyDuties) && p.keyDuties.length >= 6 && p.keyDuties.length <= 10, `${p.id}: keyDuties must contain 6–10 entries`);
  for (const field of richStrings) check(typeof p[field] === 'string' && p[field].trim().length >= 30, `${p.id}: ${field} is not a rich description`);
  check(p.approvalLimits.startsWith('Illustrative training delegation'), `${p.id}: approvalLimits must be explicitly illustrative training data`);
}

const normalizedSetKey = (values) => [...values].map(value => value.trim().toLowerCase()).sort().join('|');
check(new Set(people.map(p => normalizedSetKey(p.recurringRhythms))).size >= 40, 'At least 40 differentiated recurring-rhythm sets are required');
check(new Set(people.map(p => normalizedSetKey(p.escalationTriggers))).size >= 40, 'At least 40 differentiated escalation-trigger sets are required');
check(new Set(people.map(p => p.approvalLimits.trim().toLowerCase())).size >= 25, 'At least 25 differentiated approval-limit statements are required');

// Every reportsTo chain must terminate at the sole Director without a cycle.
const director = people.find(p => p.level === 'Director');
for (const p of people) {
  const seen = new Set(); let cursor = p;
  while (cursor?.reportsTo !== null) {
    check(!seen.has(cursor.id), `${p.id}: cycle in reportsTo chain at ${cursor.id}`);
    if (seen.has(cursor.id)) break;
    seen.add(cursor.id); cursor = byPerson.get(cursor.reportsTo);
    if (!cursor) break;
  }
  if (cursor) check(cursor.id === director.id, `${p.id}: reportsTo chain does not terminate at Director`);
}

const assignedSupervisors = [];
for (const d of divisions) {
  for (const field of ['id','name','shortName','mission','seniorManagerId','divisionHeadId','supervisorIds','primaryLocation','servicePortfolio','systemsOfRecord','coreMeasures','servicePrinciples','standardEscalationPath','publicContact','officeHours']) check(present(d[field]), `${d.id}: missing division field ${field}`);
  check(byPerson.get(d.seniorManagerId)?.level === 'Senior Manager', `${d.id}: seniorManagerId is not a Senior Manager`);
  check(byPerson.get(d.divisionHeadId)?.level === 'Division Head', `${d.id}: divisionHeadId is not a Division Head`);
  check(byPerson.get(d.divisionHeadId)?.division === d.name, `${d.id}: division head division mismatch`);
  check(Array.isArray(d.supervisorIds) && d.supervisorIds.length >= 4 && d.supervisorIds.length <= 5, `${d.id}: expected 4–5 supervisors`);
  for (const id of d.supervisorIds ?? []) {
    assignedSupervisors.push(id);
    check(byPerson.get(id)?.level === 'Supervisor', `${d.id}: ${id} is not a Supervisor`);
    check(byPerson.get(id)?.division === d.name, `${d.id}: ${id} division mismatch`);
    check(byPerson.get(id)?.reportsTo === d.divisionHeadId, `${d.id}: ${id} does not report to division head`);
  }
  const expectedPath = [d.divisionHeadId,d.seniorManagerId,'P002','P001'];
  check(JSON.stringify(d.standardEscalationPath) === JSON.stringify(expectedPath), `${d.id}: standard escalation path mismatch`);
}
check(unique(assignedSupervisors), 'A supervisor is assigned to more than one division');
check(assignedSupervisors.length === 55, `Division metadata assigns ${assignedSupervisors.length}, not 55, supervisors`);
check(people.filter(p => p.level === 'Supervisor').every(p => assignedSupervisors.includes(p.id)), 'A supervisor is absent from division metadata');

const authorityTypes = new Set(['approve','authorize','inspect','recommend','assign','escalate','none']);
const difficulties = new Set(['easy','medium','ambiguous']);
const tokenSet = value => new Set(value.toLowerCase().match(/[a-z0-9]+/g) ?? []);
for (const s of scenarios) {
  for (const field of ['id','title','category','division','situation','expectedPrimaryOwnerId','expectedBackupId','authorityType','authorityReason','authorityLimitApplied','consultedOwnerIds','alternativeOwnerIds','clarifyingFacts','difficulty','sender','subject','messageBody','acknowledgementTarget','immediateAction','afterHoursRoute','supervisorChain','routingReason','requiredIntakeFields','cautionAuthorityNote','expectedFirstResponse','practicePrompt']) check(present(s[field]), `${s.id}: missing scenario field ${field}`);
  check(Object.hasOwn(s, 'expectedApproverId'), `${s.id}: expectedApproverId must be present and may be null`);
  const owner = byPerson.get(s.expectedPrimaryOwnerId);
  check(owner?.level === 'Supervisor', `${s.id}: primary owner must be a Supervisor`);
  check(byPerson.has(s.expectedBackupId), `${s.id}: invalid backup`);
  check(owner?.backupId === s.expectedBackupId, `${s.id}: expected backup does not match owner record`);
  check(s.expectedPrimaryOwnerId !== s.expectedBackupId, `${s.id}: owner and backup cannot match`);
  check(byDivisionName.has(s.division), `${s.id}: invalid division`);
  check(byDivisionName.get(s.division)?.id === s.category, `${s.id}: category/division mismatch`);
  check(owner?.division === s.division, `${s.id}: owner/division mismatch`);
  check(authorityTypes.has(s.authorityType), `${s.id}: invalid authorityType ${s.authorityType}`);
  check(difficulties.has(s.difficulty), `${s.id}: invalid difficulty ${s.difficulty}`);
  check(typeof s.authorityReason === 'string' && s.authorityReason.trim().length >= 25, `${s.id}: authorityReason must explain the authority posture`);
  check(typeof s.authorityLimitApplied === 'string' && s.authorityLimitApplied.trim().length >= 20, `${s.id}: authorityLimitApplied must identify the boundary`);
  check(s.expectedApproverId === null || byPerson.has(s.expectedApproverId), `${s.id}: invalid expectedApproverId ${s.expectedApproverId}`);
  if (['approve','authorize','escalate'].includes(s.authorityType)) check(typeof s.expectedApproverId === 'string', `${s.id}: ${s.authorityType} cases require a named approver`);
  for (const field of ['consultedOwnerIds','alternativeOwnerIds']) {
    check(Array.isArray(s[field]), `${s.id}: ${field} must be an array`);
    check(Array.isArray(s[field]) && unique(s[field]), `${s.id}: ${field} must not contain duplicates`);
    for (const id of s[field] ?? []) check(byPerson.has(id), `${s.id}: ${field} contains invalid person ${id}`);
  }
  check(Array.isArray(s.clarifyingFacts) && s.clarifyingFacts.length > 0 && s.clarifyingFacts.every(present), `${s.id}: clarifyingFacts must contain a route-changing fact`);
  check(typeof s.messageBody === 'string' && s.messageBody.trim().length >= 80, `${s.id}: messageBody must be at least 80 characters`);
  check(typeof s.immediateAction === 'string' && s.immediateAction.trim().length >= 20, `${s.id}: immediateAction must be specific`);
  check(typeof s.afterHoursRoute === 'string' && s.afterHoursRoute.trim().length >= 20, `${s.id}: afterHoursRoute must be specific`);
  check(Array.isArray(s.requiredIntakeFields) && s.requiredIntakeFields.length >= 5, `${s.id}: requires at least five intake fields`);
  check(Array.isArray(s.supervisorChain) && s.supervisorChain.length > 0, `${s.id}: missing supervisor chain`);
  if (owner) {
    const actual = []; let cursor = owner;
    while (cursor.reportsTo) { actual.push(cursor.reportsTo); cursor = byPerson.get(cursor.reportsTo); if (!cursor || actual.length > people.length) break; }
    check(JSON.stringify(actual) === JSON.stringify(s.supervisorChain), `${s.id}: supervisor chain does not match primary owner`);
    const promptTokens = tokenSet(`${s.title} ${s.subject} ${s.situation} ${s.messageBody}`);
    const overlap = owner.keywords.filter(keyword => promptTokens.has(keyword.toLowerCase()));
    check(overlap.length >= 2, `${s.id}: intended owner ${owner.id} has fewer than two matching routing keywords`);
  }
}
const coveredSupervisors = new Set(scenarios.map(s => s.expectedPrimaryOwnerId));
for (const p of people.filter(p => p.level === 'Supervisor')) check(coveredSupervisors.has(p.id), `${p.id}: Supervisor has no practice scenario`);

const combinedHumanText = JSON.stringify({people, scenarios});
check(!/\breportor\b/i.test(combinedHumanText), 'Human-facing copy contains misspelling “reportor”');
check(!/lorem ipsum|\bTBD\b|\bTODO\b/i.test(combinedHumanText), 'Placeholder prose remains in sales-demo data');

if (errors.length) {
  console.error(`DATA VALIDATION FAILED (${errors.length} error${errors.length === 1 ? '' : 's'}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('DATA VALIDATION PASSED');
console.log(JSON.stringify({people:people.length,levels:expectedLevels,divisions:divisions.length,scenarios:scenarios.length,supervisorAssignments:assignedSupervisors.length}, null, 2));
