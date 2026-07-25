import { describe, expect, it } from 'vitest';
import { routeRequest, type SearchablePerson } from '../src/index.js';

const candidates: SearchablePerson[] = [
  {
    id: 'P060',
    name: 'Juniper Bell',
    title: 'Athletic Field Operations Supervisor',
    division: 'Park Operations & Maintenance',
    portfolio: 'Athletic Fields & Field Lighting',
    keyDuties: ['Coordinate repairs for athletic field lighting and game readiness.'],
    keywords: ['field lights', 'athletic field', 'repair', 'game'],
    status: 'Active'
  },
  {
    id: 'P024',
    name: 'Marigold Rivera',
    title: 'Procurement Services Supervisor',
    division: 'Finance, Revenue & Procurement',
    portfolio: 'Procurement Services',
    keyDuties: ['Coordinate purchasing requests.'],
    keywords: ['purchase', 'vendor'],
    status: 'Active'
  }
];

describe('deterministic routing', () => {
  it('ranks core responsibility evidence above incidental terms and explains the match', () => {
    const result = routeRequest(
      'A youth league says the field lights failed before tonight’s game.',
      candidates,
      { topK: 2 }
    ) as {
      recommendations: Array<{
        person: { id: string };
        explanation: { matchedResponsibilities: string[] };
      }>;
      algorithmVersion: string;
    };

    expect(result.algorithmVersion).toBe('route-v1');
    expect(result.recommendations[0]?.person.id).toBe('P060');
    expect(result.recommendations[0]?.explanation.matchedResponsibilities).toContain(
      'athletic field lighting'
    );
  });

  it('returns an explicit no-strong-match fallback instead of inventing certainty', () => {
    const result = routeRequest('Question about an unrelated service', candidates) as {
      fallback: { reason: string } | null;
    };

    expect(result.fallback).toEqual({ reason: 'no-strong-match', suggestedDivisionIds: [] });
  });

  it('keeps active emergencies out of the ordinary administrative queue', () => {
    const result = routeRequest('A child is drowning in the pool right now.', candidates);

    expect(result.recommendations).toEqual([]);
    expect(result.fallback).toEqual({ reason: 'active-emergency', suggestedDivisionIds: [] });
  });

  it('does not mistake an administrative emergency-authority question for an active incident', () => {
    const result = routeRequest('Who maintains athletic field lights for an emergency closure review?', candidates);

    expect(result.fallback?.reason).not.toBe('active-emergency');
    expect(result.recommendations[0]?.person.id).toBe('P060');
  });
});