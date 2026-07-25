import { describe, expect, it } from 'vitest';
import { normalizeText, searchPeople, type SearchablePerson } from '../src/index.js';

const people: SearchablePerson[] = [
  {
    id: 'P024',
    name: 'Marigold Rivera',
    title: 'Procurement Services Supervisor',
    division: 'Finance, Revenue & Procurement',
    portfolio: 'Procurement Services',
    keyDuties: ['Coordinate vendor sourcing and purchasing requests.'],
    keywords: ['purchase', 'vendor', 'contract'],
    status: 'Active'
  },
  {
    id: 'P023',
    name: 'Áster Chen',
    title: 'Revenue & Cash Controls Supervisor',
    division: 'Finance, Revenue & Procurement',
    portfolio: 'Revenue & Cash Controls',
    keyDuties: ['Oversee register reconciliation and cash controls.'],
    keywords: ['cash', 'revenue', 'reconciliation'],
    status: 'Active'
  }
];

describe('normalization', () => {
  it('folds diacritics, punctuation, case, and repeated whitespace deterministically', () => {
    expect(normalizeText('  ÁRBOLES—Café,  Safety!  ')).toBe('arboles cafe safety');
  });
});

describe('people search', () => {
  it('finds a person by normalized responsibility keyword', () => {
    expect(searchPeople(people, 'VENDOR purchase').map(({ id }) => id)).toEqual(['P024']);
  });

  it('uses normalized name order as a stable tie-break', () => {
    expect(searchPeople(people, 'finance').map(({ id }) => id)).toEqual(['P023', 'P024']);
  });
});