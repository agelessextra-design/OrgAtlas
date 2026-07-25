import { describe, expect, it } from 'vitest';
import peopleJson from '../../../data/people.json' with { type: 'json' };
import scenariosJson from '../../../data/scenarios.json' with { type: 'json' };
import { PersonSchema } from '@civic-canopy/contracts';
import { routeRequest } from '../src/index.js';

const people = PersonSchema.array().parse(peopleJson);
const scenarios = scenariosJson;

describe('canonical route-v1 quality', () => {
  it('keeps canonical expected owners reliably ranked without hiding ambiguity', () => {
    let topOne = 0;
    let topThree = 0;
    for (const scenario of scenarios) {
      const result = routeRequest(scenario.situation, people, { topK: 3 });
      const ids = result.recommendations.map(({ person }) => person.id);
      if (ids[0] === scenario.expectedPrimaryOwnerId) topOne += 1;
      if (ids.includes(scenario.expectedPrimaryOwnerId)) topThree += 1;
    }

    expect(topOne).toBe(scenarios.length);
    expect(topThree).toBe(scenarios.length);
  });

  it('routes the public procurement demonstration sentence to Procurement Services', () => {
    const result = routeRequest(
      'A program needs equipment delivered before fiscal close.',
      people,
      { topK: 3 }
    );

    expect(result.recommendations[0]?.person.id).toBe('P024');
  });
});
