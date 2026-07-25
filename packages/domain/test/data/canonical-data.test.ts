import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { validateDataset } from '../../src/index.js';

const root = new URL('../../../../', import.meta.url);

async function loadDataset() {
  const load = async (name: string): Promise<unknown> =>
    JSON.parse(await readFile(new URL(`data/${name}`, root), 'utf8')) as unknown;
  return {
    people: await load('people.json'),
    divisions: await load('divisions.json'),
    scenarios: await load('scenarios.json')
  };
}

describe('canonical data invariants', () => {
  it('validates the exact 75-person tier distribution and hierarchy', async () => {
    const dataset = await loadDataset();
    const { people } = dataset as {
      people: Array<{ id: string; level: string; reportsTo: string | null }>;
    };
    const countAtLevel = (level: string) => people.filter((person) => person.level === level).length;

    expect(people).toHaveLength(75);
    expect({
      director: countAtLevel('Director'),
      assistantDirectorCoo: countAtLevel('Assistant Director/COO'),
      seniorManager: countAtLevel('Senior Manager'),
      divisionHead: countAtLevel('Division Head'),
      supervisor: countAtLevel('Supervisor')
    }).toEqual({
      director: 1,
      assistantDirectorCoo: 1,
      seniorManager: 6,
      divisionHead: 12,
      supervisor: 55
    });
    expect(people.filter((person) => person.reportsTo === null).map((person) => person.id)).toEqual([
      'P001'
    ]);
    expect(() => {
      validateDataset(dataset);
    }).not.toThrow();
  });
});