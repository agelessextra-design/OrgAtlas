import peopleJson from '../../../../data/people.json' with { type: 'json' };
import scenariosJson from '../../../../data/scenarios.json' with { type: 'json' };
import divisionsJson from '../../../../data/divisions.json' with { type: 'json' };
import type { DemoData } from './data.js';

/** Test and static-demo adapter. Production loads the same records through /api/v1. */
export const canonicalData: DemoData = {
  people: peopleJson,
  scenarios: scenariosJson,
  divisions: divisionsJson
};