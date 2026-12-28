// Checks every hand-editable datasheet for typos. Run: npm run check:data
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../src/data/datasheets');
const FACTIONS = ['orks', 'space-marines'];
const ROLES = [
  'Epic Hero', 'Character', 'Battleline', 'Infantry', 'Mounted', 'Beast', 'Swarm',
  'Monster', 'Vehicle', 'Dedicated Transport', 'Fortification',
];

const DICE = /^(\d+|\d*D[36](\+\d+)?)$/; // 3, D6, 2D3, D6+1
const ROLL = /^[2-7]\+$/; // 3+
const model = {
  M: /^(\d+"(\+)?|-)$/, T: /^\d+$/, SV: ROLL, W: /^\d+$/, LD: /^\d+\+$/, OC: /^(\d+|-)$/,
};
const INVULN = /^[2-7]\+\*?$/; // 5+* means it only applies sometimes
const weapon = { A: DICE, S: DICE, AP: /^(0|-\d)$/, D: DICE };
const SKILL = /^([2-6]\+|-)$/;

const problems = [];
let count = 0;
let checked = 0;
const unknown = [];

for (const faction of FACTIONS) {
  for (const file of readdirSync(join(root, faction)).filter((f) => f.endsWith('.json'))) {
    const at = `${faction}/${file}`;
    const bad = (msg) => problems.push(`${at}: ${msg}`);
    const test = (label, value, pattern) => {
      if (typeof value !== 'string' || !pattern.test(value)) {
        bad(`${label} is ${JSON.stringify(value)}`);
      }
    };

    let unit;
    try {
      unit = JSON.parse(readFileSync(join(root, faction, file), 'utf8'));
    } catch (error) {
      bad(`not valid JSON (${error.message})`);
      continue;
    }
    count += 1;
    if (unit.checked === true) checked += 1;

    if (!unit.name) bad('name is missing');
    if (unit.faction !== faction) bad(`faction should be "${faction}"`);
    if (!ROLES.includes(unit.role)) bad(`role is ${JSON.stringify(unit.role)}`);
    if (typeof unit.checked !== 'boolean') bad('checked must be true or false');
    for (const key of ['keywords', 'factionKeywords', 'models', 'ranged', 'melee', 'coreAbilities', 'abilities']) {
      if (!Array.isArray(unit[key])) {
        bad(`${key} must be a list`);
        unit[key] = [];
      }
    }

    for (const ability of unit.coreAbilities) {
      if (ability.endsWith('?')) unknown.push(`${at}: ${ability}`);
    }

    if (unit.models.length === 0) bad('has no stat line');
    for (const m of unit.models) {
      for (const [key, pattern] of Object.entries(model)) test(`${m.name} ${key}`, m[key], pattern);
      if (m.invuln !== null) test(`${m.name} invuln`, m.invuln, INVULN);
    }
    for (const [list, skill] of [['ranged', 'BS'], ['melee', 'WS']]) {
      for (const w of unit[list]) {
        for (const [key, pattern] of Object.entries(weapon)) test(`${w.name} ${key}`, w[key], pattern);
        test(`${w.name} ${skill}`, w[skill], SKILL);
        test(`${w.name} range`, w.range, list === 'melee' ? /^Melee$/ : /^\d+"$/);
        if (!Array.isArray(w.keywords)) bad(`${w.name} keywords must be a list`);
      }
    }
  }
}

console.log(`${count} datasheets, ${checked} marked as checked`);
if (unknown.length > 0) {
  console.log(`\n${unknown.length} value(s) to fill in (marked ?):\n${unknown.join('\n')}\n`);
}
if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('No problems found');
