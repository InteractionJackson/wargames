import { expect, it } from 'vitest';
import { FACTIONS } from './index.js';
import { getRule, ruleForKeyword, RULES } from './rules.js';

it('has unique rules', () => {
  expect(new Set(RULES.map((r) => r.id)).size).toBe(RULES.length);
});

it('finds a rule for every weapon keyword', () => {
  const keywords = new Set(FACTIONS.flatMap((f) => f.units).flatMap((u) => [...u.ranged, ...u.melee]).flatMap((w) => w.keywords));
  expect([...keywords].filter((k) => !ruleForKeyword(k))).toEqual([]);
});

it('reads values and picks the right rule', () => {
  expect(ruleForKeyword('RAPID FIRE 1')).toBe(getRule('rapid-fire'));
  expect(ruleForKeyword('LETHAL HITS: non-MONSTER/VEHICLE')).toBe(getRule('lethal-hits'));
  expect(ruleForKeyword('Feel No Pain 5+')).toBe(getRule('feel-no-pain'));
  expect(ruleForKeyword('Waaagh!')).toBeNull();
});
