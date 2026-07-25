
export interface Person {
  id: string; name: string; pronouns: string; level: string; title: string; division: string;
  portfolio: string; reportsTo: string | null; backupId: string | null; location: string;
  email: string; phoneExtension: string; status: string; avatarSeed: string; shortBio: string;
  purpose: string; jobSummary: string; keyDuties: string[]; decisionRights: string;
  approvalLimits: string; escalationTriggers: string[]; informationOwned: string[];
  commonQuestions: string[]; keywords: string[]; systems: string[]; recurringRhythms: string[];
  successMeasures: string[]; funFact: string; backupScope?: string; backupReason?: string;
  backupAuthorityLimit?: string;
}

export interface Scenario {
  id: string; title: string; category: string; division: string; situation: string;
  expectedPrimaryOwnerId?: string; expectedBackupId?: string; expectedApproverId?: string | null;
  authorityType?: string; authorityReason?: string; authorityLimitApplied?: string;
  consultedOwnerIds?: string[]; alternativeOwnerIds?: string[]; clarifyingFacts?: string[];
  difficulty?: string; sender?: string; subject?: string; messageBody?: string;
  acknowledgementTarget?: string; immediateAction?: string; afterHoursRoute?: string;
  supervisorChain?: string[]; routingReason?: string; requiredIntakeFields: string[];
  cautionAuthorityNote?: string; expectedFirstResponse?: string; practicePrompt: string;
}

export interface Division {
  id: string; name: string; shortName: string; mission: string; servicePortfolio: string[];
}
export interface DemoData { people: Person[]; scenarios: Scenario[]; divisions: Division[] }
export interface DataClient { load(): Promise<DemoData> }
export interface RouteExplanation { matchedResponsibilities: string[]; matchedKeywords: string[]; matchedFields: string[] }
export interface RouteRecommendation { person: Person; rank: number; explanation: RouteExplanation }
export interface RouteResult { algorithmVersion: string; recommendations: RouteRecommendation[]; fallback: null | { reason: string; suggestedDivisionIds: string[] } }
export interface RoutingClient { route(caseText: string): Promise<RouteResult> }
export interface ScenarioClient { reveal(id: string): Promise<Scenario> }
interface Envelope<T> { data: T; meta: Record<string, unknown> }


const readEnvelope = async <T>(response: Response): Promise<T> => {
  if (!response.ok) throw new Error('Demo dataset is unavailable.');
  const body: unknown = await response.json();
  if (body === null || typeof body !== 'object' || !('data' in body)) throw new Error('The demo service returned an invalid response.');
  return (body as Envelope<T>).data;
};

export function createHttpDataClient(baseUrl = '/api/v1'): DataClient {
  return { async load() {
    const [peopleResponse, scenariosResponse, divisionsResponse] = await Promise.all([
      fetch(`${baseUrl}/people?limit=100`), fetch(`${baseUrl}/scenarios?limit=100`), fetch(`${baseUrl}/divisions?limit=100`)
    ]);
    const people = await readEnvelope<Person[]>(peopleResponse);
    const scenarios = await readEnvelope<Scenario[]>(scenariosResponse);
    return {
      people,
      scenarios,
      divisions: await readEnvelope<Division[]>(divisionsResponse)
    };
  } };
}

export function createHttpRoutingClient(baseUrl = '/api/v1'): RoutingClient {
  return { async route(caseText) {
    const response = await fetch(`${baseUrl}/routing`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ caseText, topK: 3 })
    });
    return readEnvelope<RouteResult>(response);
  } };
}

export function createHttpScenarioClient(baseUrl = '/api/v1'): ScenarioClient {
  return { async reveal(id) {
    return readEnvelope<Scenario>(await fetch(`${baseUrl}/scenarios/${id}/reveal`, { method: 'POST' }));
  } };
}

export function createLocalScenarioClient(data: DemoData): ScenarioClient {
  return { reveal(id) {
    const scenario = data.scenarios.find((item) => item.id === id);
    return scenario ? Promise.resolve(scenario) : Promise.reject(new Error('Practice case is unavailable.'));
  } };
}

const tokens = (value: string): string[] => value.toLowerCase().match(/[a-z0-9]+/g) ?? [];
export function createLocalRoutingClient(data: DemoData): RoutingClient {
  return { route(caseText) {
    const wanted = new Set(tokens(caseText).filter((token) => token.length > 2));
    const ranked = data.people.map((person) => {
      const evidence = [person.portfolio, ...person.keyDuties];
      const matchedResponsibilities = evidence.filter((line) => tokens(line).some((token) => wanted.has(token)));
      const matchedKeywords = person.keywords.filter((keyword) => tokens(keyword).some((token) => wanted.has(token)));
      const score = matchedResponsibilities.length * 6 + matchedKeywords.length * 4 + tokens(person.title).filter((token) => wanted.has(token)).length * 3;
      return { person, score, explanation: { matchedResponsibilities, matchedKeywords, matchedFields: [...(matchedResponsibilities.length ? ['responsibilities'] : []), ...(matchedKeywords.length ? ['keywords'] : [])] } };
    }).filter(({ score }) => score >= 4).sort((a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name)).slice(0, 3);
    const recommendations = ranked.map(({ person, explanation }, index) => ({ person, explanation, rank: index + 1 }));
    return Promise.resolve({ algorithmVersion: 'route-v1-local', recommendations, fallback: recommendations.length ? null : { reason: 'no-strong-match', suggestedDivisionIds: [] } });
  } };
}
