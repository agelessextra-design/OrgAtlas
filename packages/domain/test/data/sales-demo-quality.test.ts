import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const root = new URL('../../../../', import.meta.url);

interface Person {
  id: string;
  name: string;
  level: string;
  division: string;
  portfolio: string;
  reportsTo: string | null;
  backupId: string;
  keywords: string[];
  approvalLimits: string;
  recurringRhythms: string[];
  escalationTriggers: string[];
}

interface Scenario {
  id: string;
  expectedPrimaryOwnerId: string;
  expectedBackupId: string;
  expectedApproverId: string | null;
  authorityType: 'approve' | 'authorize' | 'inspect' | 'recommend' | 'assign' | 'escalate' | 'none';
  authorityReason: string;
  authorityLimitApplied: string;
  consultedOwnerIds: string[];
  alternativeOwnerIds: string[];
  clarifyingFacts: string[];
  difficulty: 'easy' | 'medium' | 'ambiguous';
  sender: string;
  subject: string;
  messageBody: string;
  acknowledgementTarget: string;
  immediateAction: string;
  afterHoursRoute: string;
  situation: string;
  title: string;
  requiredIntakeFields: string[];
}

async function load<T>(name: string): Promise<T> {
  return JSON.parse(await readFile(new URL(`data/${name}`, root), 'utf8')) as T;
}

const normalizedSetKey = (values: string[]) =>
  [...values].map((value) => value.trim().toLowerCase()).sort().join('|');

const tokens = (value: string) =>
  new Set(value.toLowerCase().match(/[a-z0-9]+/g) ?? []);

const collectStrings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value !== null && typeof value === 'object') return Object.values(value).flatMap(collectStrings);
  return [];
};

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

describe('sales-demo data quality', () => {
  it('gives every supervisor a practice case with explicit authority semantics', async () => {
    const people = await load<Person[]>('people.json');
    const scenarios = await load<Scenario[]>('scenarios.json');
    const supervisors = people.filter((person) => person.level === 'Supervisor');
    const covered = new Set(scenarios.map((scenario) => scenario.expectedPrimaryOwnerId));

    expect(scenarios.length).toBeGreaterThanOrEqual(55);
    expect(supervisors.filter((person) => !covered.has(person.id))).toEqual([]);
    for (const scenario of scenarios) {
      expect(Object.hasOwn(scenario, 'expectedApproverId')).toBe(true);
      expect(scenario.expectedApproverId === null || typeof scenario.expectedApproverId === 'string').toBe(true);
      expect(scenario).toEqual(
        expect.objectContaining({
          authorityType: expect.stringMatching(/^(approve|authorize|inspect|recommend|assign|escalate|none)$/),
          authorityReason: expect.stringMatching(/\S.{24,}/),
          authorityLimitApplied: expect.stringMatching(/\S.{19,}/),
          consultedOwnerIds: expect.any(Array),
          alternativeOwnerIds: expect.any(Array),
          clarifyingFacts: expect.arrayContaining([expect.stringMatching(/\S/)]),
          difficulty: expect.stringMatching(/^(easy|medium|ambiguous)$/),
          sender: expect.stringMatching(/\S/),
          subject: expect.stringMatching(/\S/),
          messageBody: expect.stringMatching(/\S.{79,}/),
          acknowledgementTarget: expect.stringMatching(/\S/),
          immediateAction: expect.stringMatching(/\S.{19,}/),
          afterHoursRoute: expect.stringMatching(/\S.{19,}/)
        })
      );
    }
  });

  it('uses plausible same-division continuity coverage for supervisors', async () => {
    const people = await load<Person[]>('people.json');
    const byId = new Map(people.map((person) => [person.id, person]));
    const invalid = people
      .filter((person) => person.level === 'Supervisor')
      .filter((person) => byId.get(person.backupId)?.division !== person.division)
      .map((person) => ({ person: person.id, backup: person.backupId }));

    expect(invalid).toEqual([]);
  });

  it('differentiates position rhythms, escalation triggers, and approval limits', async () => {
    const people = await load<Person[]>('people.json');
    const rhythmSets = new Set(people.map((person) => normalizedSetKey(person.recurringRhythms)));
    const triggerSets = new Set(people.map((person) => normalizedSetKey(person.escalationTriggers)));
    const approvalLimits = new Set(people.map((person) => person.approvalLimits.trim().toLowerCase()));

    expect(rhythmSets.size).toBeGreaterThanOrEqual(40);
    expect(triggerSets.size).toBeGreaterThanOrEqual(40);
    expect(approvalLimits.size).toBeGreaterThanOrEqual(25);
  });

  it('aligns every seeded scenario with its intended owner vocabulary', async () => {
    const people = await load<Person[]>('people.json');
    const scenarios = await load<Scenario[]>('scenarios.json');
    const byId = new Map(people.map((person) => [person.id, person]));
    const failures = scenarios.flatMap((scenario) => {
      const owner = byId.get(scenario.expectedPrimaryOwnerId);
      if (!owner) return [scenario.id];
      const promptTokens = tokens(`${scenario.title} ${scenario.subject} ${scenario.situation} ${scenario.messageBody}`);
      const overlap = owner.keywords.filter((keyword) => promptTokens.has(keyword.toLowerCase()));
      return overlap.length >= 2 ? [] : [`${scenario.id}:${owner.id}:${overlap.join(',')}`];
    });

    expect(failures).toEqual([]);
  });

  it('contains no known placeholder prose, misspellings, or costume-like names', async () => {
    const peopleText = await readFile(new URL('data/people.json', root), 'utf8');
    const scenarioText = await readFile(new URL('data/scenarios.json', root), 'utf8');
    const people = JSON.parse(peopleText) as Person[];
    const retiredNames = new Set([
      'Feeona Parks', 'Axel Fixer', 'Ranger Hart', 'Coach Ellis', 'Vera Volunteer',
      'Cora Center', 'Vance Venue', 'Patty Partners', 'Crystal Clear', 'Callie Answer',
      'Perry Better', 'Boiler Benning', 'Securea Gates', 'Sys Morgan', 'Digi Rowan',
      'Cy Barr', 'Miles Milestone', 'Etta Agenda'
    ]);

    expect(people.filter((person) => retiredNames.has(person.name))).toEqual([]);
    expect(`${peopleText}\n${scenarioText}`).not.toMatch(/\breportor\b/i);
    expect(`${peopleText}\n${scenarioText}`).not.toMatch(/lorem ipsum|\bTBD\b|\bTODO\b/i);
  });

  it('preserves canonical service-name casing inside position copy', async () => {
    const people = await load<Person[]>('people.json');
    const serviceNames = people
      .filter((person) => person.level === 'Supervisor' && person.portfolio.includes(' '))
      .map((person) => person.portfolio);
    const strings = collectStrings(people);
    const failures: string[] = [];

    for (const canonical of serviceNames) {
      const variants = [canonical, canonical.replaceAll(' & ', ' and ')];
      for (const variant of new Set(variants)) {
        const pattern = new RegExp(`\\b${escapeRegex(variant)}\\b`, 'giu');
        for (const text of strings) {
          for (const match of text.matchAll(pattern)) {
            if (match[0] !== canonical) failures.push(`${match[0]} -> ${canonical}`);
          }
        }
      }
    }

    expect([...new Set(failures)]).toEqual([]);
  });
});
