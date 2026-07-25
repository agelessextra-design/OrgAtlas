import { DatasetSchema, type Dataset, type Person } from '@civic-canopy/contracts';

export type SearchablePerson = Pick<
  Person,
  'id' | 'name' | 'title' | 'division' | 'portfolio' | 'keyDuties' | 'keywords' | 'status'
> & { level?: Person['level'] };

export interface RouteOptions {
  division?: string;
  topK?: number;
}

export interface RouteExplanation {
  matchedResponsibilities: string[];
  matchedKeywords: string[];
  matchedFields: string[];
}

export interface RouteRecommendation {
  person: SearchablePerson;
  rank: number;
  score: number;
  explanation: RouteExplanation;
}

export interface RouteResult {
  algorithmVersion: 'route-v1';
  recommendations: RouteRecommendation[];
  fallback: {
    reason: 'no-strong-match' | 'active-emergency';
    suggestedDivisionIds: string[];
  } | null;
}

export const validateDataset = (input: unknown): Dataset => {
  const dataset = DatasetSchema.parse(input);
  const peopleById = new Map(dataset.people.map((person) => [person.id, person]));
  const divisionsById = new Map(dataset.divisions.map((division) => [division.id, division]));

  if (peopleById.size !== dataset.people.length) throw new Error('Duplicate person id');
  if (divisionsById.size !== dataset.divisions.length) throw new Error('Duplicate division id');
  if (new Set(dataset.scenarios.map((scenario) => scenario.id)).size !== dataset.scenarios.length) {
    throw new Error('Duplicate scenario id');
  }

  for (const person of dataset.people) {
    if (person.reportsTo !== null && !peopleById.has(person.reportsTo)) {
      throw new Error(`Unknown reportsTo ${person.reportsTo} for ${person.id}`);
    }
    if (!peopleById.has(person.backupId)) throw new Error(`Unknown backupId ${person.backupId} for ${person.id}`);
    const seen = new Set<string>([person.id]);
    let current = person.reportsTo;
    while (current !== null) {
      if (seen.has(current)) throw new Error(`Reporting cycle involving ${person.id}`);
      seen.add(current);
      current = peopleById.get(current)?.reportsTo ?? null;
    }
  }

  for (const division of dataset.divisions) {
    for (const id of [division.seniorManagerId, division.divisionHeadId, ...division.supervisorIds, ...division.standardEscalationPath]) {
      if (!peopleById.has(id)) throw new Error(`Unknown person ${id} in division ${division.id}`);
    }
  }
  for (const scenario of dataset.scenarios) {
    if (!divisionsById.has(scenario.category)) throw new Error(`Unknown category ${scenario.category}`);
    for (const id of [scenario.expectedPrimaryOwnerId, scenario.expectedBackupId, ...scenario.supervisorChain]) {
      if (!peopleById.has(id)) throw new Error(`Unknown person ${id} in scenario ${scenario.id}`);
    }
  }
  return dataset;
};

export const normalizeText = (input: string): string =>
  input
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('en-US')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');

const tokensOf = (value: string): string[] => normalizeText(value).split(' ').filter(Boolean);

const scoreSearch = (person: SearchablePerson, queryTokens: readonly string[]): number => {
  const fields = [person.name, person.title, person.division, person.portfolio, ...person.keyDuties, ...person.keywords];
  const normalized = fields.map(normalizeText);
  return queryTokens.reduce((score, token) => score + normalized.reduce((sum, field) => sum + (field.includes(token) ? 1 : 0), 0), 0);
};

export const searchPeople = (
  people: readonly SearchablePerson[],
  query: string
): readonly SearchablePerson[] => {
  const tokens = tokensOf(query);
  const active = people.filter((person) => person.status === 'Active');
  const scored = active.map((person) => ({ person, score: tokens.length === 0 ? 1 : scoreSearch(person, tokens) }));
  const matches = scored.filter(({ score }) => score > 0);
  const bestScore = matches.reduce((best, { score }) => Math.max(best, score), 0);
  return matches
    .filter(({ score }) => score === bestScore)
    .sort((a, b) => b.score - a.score || normalizeText(a.person.name).localeCompare(normalizeText(b.person.name), 'en-US') || a.person.id.localeCompare(b.person.id))
    .map(({ person }) => person);
};

const stem = (word: string): string => word.replace(/(?:ing|ed|es|s)$/u, '');
const routingStopWords = new Set([
  'about', 'after', 'and', 'authority', 'be', 'before', 'case', 'commitment', 'concern',
  'confirm', 'confirmed', 'delegat', 'delegated', 'department', 'division', 'in', 'intake',
  'is', 'made', 'manager', 'must', 'need', 'needs', 'operat', 'operating', 'operation',
  'program', 'question', 'record', 'request', 'responsibility', 'role', 'same', 'scope',
  'service', 'servic', 'supervisor', 'team', 'the', 'their', 'this', 'timing', 'unrelated',
  'were', 'work', 'year', 'assign'
]);

const significantStems = (value: string): Set<string> => new Set(
  tokensOf(value)
    .map(stem)
    .filter((word) => word.length >= 3 && !routingStopWords.has(word))
);

const overlap = (value: string, caseTokens: ReadonlySet<string>): Set<string> =>
  new Set([...significantStems(value)].filter((word) => caseTokens.has(word)));

const matchedPhrases = (values: readonly string[], normalizedCase: string): string[] => {
  const caseTokens = new Set(tokensOf(normalizedCase).filter((word) => !routingStopWords.has(stem(word))).map(stem));
  const matches = values.flatMap((value) => {
    const words = tokensOf(value);
    const sequences: string[] = [];
    for (let length = Math.min(4, words.length); length >= 2; length -= 1) {
      for (let index = 0; index <= words.length - length; index += 1) {
        const phraseWords = words.slice(index, index + length);
        const significant = phraseWords.filter((word) => word.length >= 4 && !routingStopWords.has(stem(word)));
        const overlap = significant.filter((word) => caseTokens.has(stem(word))).length;
        if (normalizedCase.includes(phraseWords.join(' ')) || overlap >= 2) {
          sequences.push(phraseWords.join(' '));
        }
      }
    }
    if (sequences.length > 0) return sequences;
    return words.filter((word) => word.length >= 4 && !routingStopWords.has(stem(word)) && caseTokens.has(stem(word)));
  });
  return [...new Set(matches)].sort((a, b) => b.length - a.length || a.localeCompare(b));
};

const activeEmergencyPatterns = [
  /\b(?:active|structure|building|wildland) fire\b/,
  /\b(?:child|person|someone) (?:is )?(?:drowning|not breathing|unconscious)\b/,
  /\bactive shooter\b/,
  /\b(?:immediate danger|life[- ]threatening|medical emergency|gas leak|explosion|missing child)\b/,
  /\bemergency\b.{0,40}\b(?:right now|happening now|in progress|currently active)\b/,
  /\b(?:right now|happening now|in progress|currently active)\b.{0,40}\bemergency\b/
] as const;

const isActiveEmergency = (caseText: string): boolean => {
  const normalizedCase = normalizeText(caseText);
  return activeEmergencyPatterns.some((pattern) => pattern.test(normalizedCase));
};

export const routeRequest = (
  caseText: string,
  people: readonly SearchablePerson[],
  options: RouteOptions = {}
): RouteResult => {
  if (isActiveEmergency(caseText)) {
    return {
      algorithmVersion: 'route-v1',
      recommendations: [],
      fallback: { reason: 'active-emergency', suggestedDivisionIds: [] }
    };
  }

  const normalizedCase = normalizeText(caseText);
  const caseTokens = significantStems(caseText);
  const topK = Math.max(1, Math.min(options.topK ?? 3, 10));
  const division = options.division === undefined ? undefined : normalizeText(options.division);

  const scoredCandidates = people
    .filter((person) => person.status === 'Active')
    .filter((person) => division === undefined || normalizeText(person.division) === division)
    .map((person) => {
      const matchedResponsibilities = matchedPhrases([person.portfolio, ...person.keyDuties], normalizedCase);
      const matchedKeywords = person.keywords.filter((keyword) => overlap(keyword, caseTokens).size > 0);
      const keywordEvidence = new Set(matchedKeywords.flatMap((keyword) => [...overlap(keyword, caseTokens)]));
      const portfolioEvidence = overlap(person.portfolio, caseTokens);
      const titleEvidence = overlap(person.title, caseTokens);
      const dutyEvidence = new Set(person.keyDuties.flatMap((duty) => [...overlap(duty, caseTokens)]));
      const exactPortfolioBonus = normalizedCase.includes(normalizeText(person.portfolio)) ? 12 : 0;
      const operationalOwnerBonus = person.level === 'Supervisor' ? 3 : 0;
      const score = keywordEvidence.size * 7
        + portfolioEvidence.size * 6
        + titleEvidence.size * 5
        + Math.min(dutyEvidence.size, 6) * 2
        + exactPortfolioBonus
        + operationalOwnerBonus;
      const matchedFields = [
        ...(portfolioEvidence.size > 0 || dutyEvidence.size > 0 ? ['responsibilities'] : []),
        ...(matchedKeywords.length > 0 ? ['keywords'] : []),
        ...(titleEvidence.size > 0 ? ['title'] : [])
      ];
      return { person, score, explanation: { matchedResponsibilities, matchedKeywords, matchedFields } };
    })
    .filter(({ score }) => score >= 7);
  const bestScore = scoredCandidates.reduce((best, { score }) => Math.max(best, score), 0);
  const candidates = scoredCandidates
    .filter(({ score }) => score >= bestScore * 0.6)
    .sort((a, b) => b.score - a.score || normalizeText(a.person.name).localeCompare(normalizeText(b.person.name), 'en-US') || a.person.id.localeCompare(b.person.id))
    .slice(0, topK)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));

  return {
    algorithmVersion: 'route-v1',
    recommendations: candidates,
    fallback: candidates.length === 0 ? { reason: 'no-strong-match', suggestedDivisionIds: [] } : null
  };
};

export interface OrgNode {
  person: Person;
  supervisor: Person | null;
  backup: Person;
  directReports: Person[];
  supervisorChain: Person[];
}

export const getOrgNode = (people: readonly Person[], personId: string): OrgNode | null => {
  const byId = new Map(people.map((person) => [person.id, person]));
  const person = byId.get(personId);
  if (!person) return null;
  const supervisor = person.reportsTo === null ? null : byId.get(person.reportsTo) ?? null;
  const backup = byId.get(person.backupId);
  if (!backup) throw new Error(`Unknown backupId ${person.backupId}`);
  const directReports = people.filter((candidate) => candidate.reportsTo === person.id)
    .sort((a, b) => normalizeText(a.name).localeCompare(normalizeText(b.name), 'en-US'));
  const supervisorChain: Person[] = [];
  const seen = new Set([person.id]);
  let current = supervisor;
  while (current) {
    if (seen.has(current.id)) throw new Error(`Reporting cycle involving ${person.id}`);
    seen.add(current.id);
    supervisorChain.push(current);
    current = current.reportsTo === null ? null : byId.get(current.reportsTo) ?? null;
  }
  return { person, supervisor, backup, directReports, supervisorChain };
};
