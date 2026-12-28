// Imports points from Games Workshop's Munitorum Field Manual.
// Run: npm run import:points
//
// Nothing is written unless both factions pass every check, so a change to
// GW's page layout can't quietly put wrong points in the app.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const SITE = 'https://40k-rules.warhammer-community.com/en';
const FACTIONS = ['orks', 'space-marines'];
const data = join(dirname(fileURLToPath(import.meta.url)), '../src/data');

export const slug = (name) =>
  name.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const SMALL = new Set(['of', 'the', 'in', 'on', 'with', 'and']);
function titleCase(text) {
  return text
    .toLowerCase()
    .split(' ')
    .map((word, i) =>
      i > 0 && SMALL.has(word) ? word : word.replace(/(^['’]?|-)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()),
    )
    .join(' ');
}

const entities = { amp: '&', quot: '"', '#x27': "'", '#39': "'", lt: '<', gt: '>', nbsp: ' ' };
function toLines(html) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&(#?\w+);/g, (whole, name) => entities[name] ?? whole)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

const points = (line) => {
  const match = /^(?:[▲▼] \([+-]\d+\) )?(\d+) pts$/.exec(line ?? '');
  return match ? Number(match[1]) : null;
};

function parseDetachments(lines) {
  const detachments = [];
  let current = null;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^\dDP$/.test(lines[i + 1] ?? '')) {
      current = { id: slug(line), name: titleCase(line), dp: Number(lines[i + 1][0]), dispositions: [], unique: null, enhancements: [] };
      detachments.push(current);
      i += 1;
      while (lines[i + 1] && lines[i + 1] !== 'ENHANCEMENTS') {
        i += 1;
        if (lines[i].startsWith('UNIQUE: ')) current.unique = titleCase(lines[i].slice(8));
        else current.dispositions.push(titleCase(lines[i]));
      }
      i += 1;
    } else if (points(lines[i + 1]) !== null) {
      const upgrade = line.endsWith(' (Upgrade)');
      const name = line.replace(/ \(Upgrade\)$/, '');
      current.enhancements.push({ id: slug(name), name, points: points(lines[i + 1]), upgrade });
      i += 1;
    } else if (line === 'LEADER:') {
      // The enhancement also lets its bearer lead these units.
      current.enhancements.at(-1).alsoLeads = lines[i + 1].split(', ').map(slug);
      i += 1;
    } else {
      throw new Error(`Unexpected detachment line: ${JSON.stringify(line)}`);
    }
  }
  return detachments;
}

function parseUnits(lines) {
  const units = [];
  let unit = null;
  let section = null;
  let chapter = null;
  const isTier = (line) => /^YOUR (UNIT|\d)/.test(line ?? '');
  const isUnit = (i) =>
    isTier(lines[i + 1]) || (/^[▲▼]$/.test(lines[i + 1] ?? '') && isTier(lines[i + 2]));
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (isTier(line)) {
      const range = /^YOUR (\d+)(?:ST|ND|RD|TH)(?: TO (\d+)(?:ST|ND|RD|TH))?( \+)? UNITS? COSTS?$/.exec(line);
      if (!range && line !== 'YOUR UNIT COSTS') throw new Error(`Unexpected cost heading: ${line}`);
      const from = range ? Number(range[1]) : 1;
      const to = !range || range[3] ? null : Number(range[2] ?? range[1]);
      unit.tiers.push({ from, to, sizes: [] });
      section = 'tier';
    } else if (line === 'LEADER' || line === 'SUPPORT') {
      unit.attaches = line.toLowerCase();
      unit.attachesTo = lines[i + 1].split(', ').map(slug);
      i += 1;
    } else if (line === 'WARGEAR OPTIONS') {
      section = 'wargear';
    } else if (line === 'UPDATED' || line === 'BODYGUARD UNITS UPDATED') {
      // Change notes only.
    } else if (points(lines[i + 1]) !== null) {
      const cost = points(lines[i + 1]);
      if (section === 'wargear') {
        unit.wargear.push({ id: slug(line.replace(/^per /, '')), name: line.replace(/^per /, ''), points: cost });
      } else {
        const models = line.match(/\d+/g).reduce((sum, n) => sum + Number(n), 0);
        unit.tiers.at(-1).sizes.push({ models, points: cost });
      }
      i += 1;
    } else if (isUnit(i)) {
      unit = { id: slug(line), chapter, tiers: [], attaches: null, attachesTo: [], wargear: [] };
      units.push(unit);
      if (/^[▲▼]$/.test(lines[i + 1])) i += 1;
    } else if (isUnit(i + 1)) {
      chapter = titleCase(line); // Heading above units that belong to one chapter.
    } else {
      throw new Error(`Unexpected unit line: ${JSON.stringify(line)}`);
    }
  }
  return units;
}

export function parseFaction(html, faction) {
  const lines = toLines(html);
  const version = lines.find((line) => /^v\d+\.\d+$/.test(line));
  const start = lines.indexOf('DETACHMENTS');
  const footer = lines.indexOf('Terms of Website Use');
  const unitStart = lines.indexOf('UNITS');
  if (!version || start < 0 || footer < start || unitStart < footer) throw new Error('Page layout has changed');
  return {
    faction,
    version,
    source: `${SITE}/${faction}`,
    detachments: parseDetachments(lines.slice(start + 1, footer)),
    units: parseUnits(lines.slice(unitStart + 1)),
  };
}

export function findProblems(result, hasDatasheet = () => true) {
  const problems = [];
  const { units, detachments } = result;
  if (units.length < 40) problems.push(`only ${units.length} units found`);
  if (detachments.length < 10) problems.push(`only ${detachments.length} detachments found`);
  for (const list of [units, detachments]) {
    const ids = list.map((item) => item.id);
    ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => problems.push(`${id} appears twice`));
  }
  for (const d of detachments) {
    if (d.dp < 1 || d.dp > 3) problems.push(`${d.id} costs ${d.dp} detachment points`);
    if (d.enhancements.length === 0) problems.push(`${d.id} has no enhancements`);
    if (d.dispositions.length === 0) problems.push(`${d.id} has no force disposition`);
  }
  for (const u of units) {
    if (!hasDatasheet(u.id)) problems.push(`${u.id} has no datasheet file`);
    let next = 1;
    for (const [i, tier] of u.tiers.entries()) {
      if (tier.from !== next) problems.push(`${u.id} prices skip from copy ${next} to ${tier.from}`);
      if ((tier.to === null) !== (i === u.tiers.length - 1)) problems.push(`${u.id} prices don't cover every copy`);
      next = tier.to + 1;
      if (tier.sizes.length === 0) problems.push(`${u.id} has a price heading with no prices`);
      if (tier.sizes.map((s) => s.models).join() !== u.tiers[0].sizes.map((s) => s.models).join()) {
        problems.push(`${u.id} has different squad sizes per price`);
      }
      if (tier.sizes.some((s) => s.points < 10 || s.points > 3000)) problems.push(`${u.id} has an unlikely price`);
    }
  }
  return problems;
}

function describeChanges(before, after) {
  const changes = [];
  const price = (u) => u.tiers.map((t) => t.sizes.map((s) => s.points).join('/')).join(', then ');
  for (const u of after.units) {
    const old = before.units.find((o) => o.id === u.id);
    if (!old) changes.push(`new: ${u.id}`);
    else if (price(old) !== price(u)) changes.push(`${u.id}: ${price(old)} → ${price(u)}`);
  }
  for (const o of before.units) if (!after.units.some((u) => u.id === o.id)) changes.push(`removed: ${o.id}`);
  return changes;
}

async function main() {
  const results = await Promise.all(
    FACTIONS.map(async (faction) => {
      const response = await fetch(`${SITE}/${faction}`);
      if (!response.ok) throw new Error(`${faction}: GW's site answered ${response.status}`);
      const result = parseFaction(await response.text(), faction);
      const problems = findProblems(result, (id) => existsSync(join(data, 'datasheets', faction, `${id}.json`)));
      return { faction, result, problems };
    }),
  );

  const problems = results.flatMap((r) => r.problems.map((p) => `${r.faction}: ${p}`));
  if (problems.length > 0) {
    console.error(`Nothing was saved. ${problems.length} problem(s):\n${problems.join('\n')}`);
    process.exit(1);
  }

  for (const { faction, result } of results) {
    const file = join(data, 'points', `${faction}.json`);
    const before = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
    writeFileSync(file, `${JSON.stringify(result, null, 2)}\n`);
    console.log(`${faction} ${result.version}: ${result.units.length} units, ${result.detachments.length} detachments`);
    if (before) console.log(describeChanges(before, result).map((c) => `  ${c}`).join('\n') || '  no unit price changes');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
