import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { DatasetSchema, PersonSchema } from '../src/index.js';

const root = new URL('../../../', import.meta.url);

async function readJson(name: string): Promise<unknown> {
  return JSON.parse(await readFile(new URL(`data/${name}`, root), 'utf8')) as unknown;
}

describe('canonical rich person contract', () => {
  it('accepts every field in the actual people.json person shape', async () => {
    const people = (await readJson('people.json')) as unknown[];

    const result = PersonSchema.safeParse(people[0]);

    expect(result.success).toBe(true);
  });

  it('accepts the complete canonical people, divisions, and scenarios dataset', async () => {
    const dataset = {
      people: await readJson('people.json'),
      divisions: await readJson('divisions.json'),
      scenarios: await readJson('scenarios.json')
    };

    expect(DatasetSchema.safeParse(dataset).success).toBe(true);
  });
});