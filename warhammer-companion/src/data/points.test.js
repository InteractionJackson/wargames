import { describe, expect, it } from 'vitest';
import { findProblems, parseFaction } from '../../scripts/import-points.mjs';

const page = (units) => `<p>v9.9</p><h2>DETACHMENTS</h2><p>GREEN TIDE</p><p>1DP</p><p>TAKE AND HOLD</p>
<p>ENHANCEMENTS</p><p>&#x27;Ardboyz (Upgrade)</p><p>▲ (+5) 25 pts</p><p>Terms of Website Use</p><h2>UNITS</h2>${units}`;

describe('points import', () => {
  it('reads price changes, copies and leaders', () => {
    const result = parseFaction(page(`<p>BOYZ</p><p>▲</p><p>YOUR 1ST TO 3RD UNITS COST</p><p>10 models</p><p>▲ (+5) 85 pts</p>
      <p>YOUR 4TH + UNIT COSTS</p><p>10 models</p><p>95 pts</p><p>LEADER</p><p>NOBZ, BURNA BOYZ</p>`), 'orks');
    expect(result.detachments[0].enhancements[0]).toEqual({ id: 'ardboyz', name: "'Ardboyz", points: 25, upgrade: true });
    expect(result.units[0]).toMatchObject({
      id: 'boyz', attaches: 'leader', attachesTo: ['nobz', 'burna-boyz'],
      tiers: [{ from: 1, to: 3, sizes: [{ models: 10, points: 85 }] }, { from: 4, to: null, sizes: [{ models: 10, points: 95 }] }],
    });
  });

  it('refuses a page it does not understand', () => {
    expect(() => parseFaction('<p>Down for maintenance</p>', 'orks')).toThrow('layout has changed');
    expect(() => parseFaction(page('<p>SOMETHING NEW</p>'), 'orks')).toThrow('Unexpected unit line');
  });

  it('reports gaps in prices', () => {
    const result = parseFaction(page('<p>BOYZ</p><p>YOUR 1ST TO 2ND UNITS COST</p><p>10 models</p><p>85 pts</p>'), 'orks');
    expect(findProblems(result)).toContain("boyz prices don't cover every copy");
  });
});
