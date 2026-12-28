// List-building rules. Section numbers refer to GW's 11th edition core rules.
import { getFaction } from '../data/index.js';

// 25.03. Skirmish is a house rule: half of Incursion.
export const SIZES = [
  { id: 'skirmish', name: 'Skirmish', points: 500, dp: 1, enhancements: 1, copies: 1, houseRule: true },
  { id: 'incursion', name: 'Incursion', points: 1000, dp: 2, enhancements: 2, copies: 2 },
  { id: 'strike-force', name: 'Strike Force', points: 2000, dp: 3, enhancements: 4, copies: 3 },
  { id: 'custom', name: 'Custom', points: null, dp: null, enhancements: null, copies: null },
];

export function getSize(army) {
  const size = SIZES.find((s) => s.id === army.size);
  return size.id === 'custom' ? { ...size, points: army.customPoints } : size;
}

const uid = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
export const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

export function createArmy({ name, faction, size, customPoints }) {
  return {
    id: uid(), name, faction, size, customPoints: customPoints ?? 3000, detachments: [], warlord: null, units: [],
  };
}

export function createUnit(sheet) {
  return {
    uid: uid(), id: sheet.id, models: sheet.tiers[0].sizes[0].models, wargear: {}, loadout: [], enhancement: null, attachedTo: null,
  };
}

export const sheetFor = (army, unit) => getFaction(army.faction).unitById[unit.id];
export const isCharacter = (sheet) => sheet.role === 'Character' || sheet.role === 'Epic Hero' || sheet.keywords.includes('Character');
export const isEpicHero = (sheet) => sheet.role === 'Epic Hero' || sheet.keywords.includes('Epic Hero');

// ── Points ──────────────────────────────────────────────────────────────────

/** Later copies of a unit can cost more, so price depends on which copy this is. */
export function basePoints(sheet, copy, models) {
  const tier = sheet.tiers.find((t) => copy >= t.from && (t.to === null || copy <= t.to));
  return (tier.sizes.find((s) => s.models === models) ?? tier.sizes[0]).points;
}

export function copyNumber(army, unit) {
  return army.units.filter((u) => u.id === unit.id).findIndex((u) => u.uid === unit.uid) + 1;
}

export function findEnhancement(army, key) {
  if (!key) return null;
  const [detachmentId, enhancementId] = key.split('/');
  const detachment = getFaction(army.faction).detachmentById[detachmentId];
  const enhancement = detachment?.enhancements.find((e) => e.id === enhancementId);
  return enhancement ? { ...enhancement, detachment } : null;
}

export function unitPoints(army, unit) {
  const sheet = sheetFor(army, unit);
  const wargear = sheet.wargear.reduce((sum, w) => sum + w.points * (unit.wargear[w.id] ?? 0), 0);
  return basePoints(sheet, copyNumber(army, unit), unit.models) + wargear + (findEnhancement(army, unit.enhancement)?.points ?? 0);
}

export const armyPoints = (army) => army.units.reduce((sum, unit) => sum + unitPoints(army, unit), 0);
export const usedDp = (army) =>
  army.detachments.reduce((sum, id) => sum + (getFaction(army.faction).detachmentById[id]?.dp ?? 0), 0);

// ── Limits ──────────────────────────────────────────────────────────────────

/** 25.03: Battleline and Dedicated Transports double the limit, Epic Heroes are always 1. */
export function copyLimit(size, sheet) {
  if (isEpicHero(sheet)) return 1;
  if (size.copies === null) return Infinity;
  const doubled = ['Battleline', 'Dedicated Transport'].some((k) => sheet.role === k || sheet.keywords.includes(k));
  return doubled ? size.copies * 2 : size.copies;
}

/** Why another copy can't be added, or null if it can. Going over points is allowed but flagged. */
export function blockedReason(army, sheet) {
  const have = army.units.filter((u) => u.id === sheet.id).length;
  const limit = copyLimit(getSize(army), sheet);
  if (have < limit) return null;
  if (isEpicHero(sheet)) return 'Already in your army';
  return `Limit of ${limit} reached`;
}

/** Why a detachment can't be picked, or null if it can. */
export function detachmentBlockedReason(army, detachment) {
  if (army.detachments.includes(detachment.id)) return null;
  const { detachmentById } = getFaction(army.faction);
  const clash = army.detachments.map((id) => detachmentById[id]).find((d) => detachment.unique && d.unique === detachment.unique);
  if (clash) return `Can’t be combined with ${clash.name}`;
  const size = getSize(army);
  if (size.dp === null) return null;
  // Incursion may take one 3-point detachment on its own.
  if (size.id === 'incursion' && detachment.dp === 3 && army.detachments.length === 0) return null;
  const left = size.dp - usedDp(army);
  if (detachment.dp <= left) return null;
  if (detachment.dp > size.dp && !(size.id === 'incursion' && detachment.dp === 3)) return `Too big for ${size.name}`;
  return left > 0 ? `Needs ${detachment.dp}, you have ${left} left` : 'No detachment points left';
}

// ── Leaders ─────────────────────────────────────────────────────────────────

export function leadTargets(army, unit) {
  const sheet = sheetFor(army, unit);
  if (!sheet.attaches) return [];
  const extra = findEnhancement(army, unit.enhancement)?.alsoLeads ?? [];
  const allowed = [...sheet.attachesTo, ...extra];
  return army.units.filter((u) => allowed.includes(u.id));
}

/** 24.22: one leader and one support unit per bodyguard unit. */
export function attachBlockedReason(army, unit, target) {
  const { attaches } = sheetFor(army, unit);
  const other = army.units.find(
    (u) => u.uid !== unit.uid && u.attachedTo === target.uid && sheetFor(army, u).attaches === attaches,
  );
  return other ? `already has ${sheetFor(army, other).name}` : null;
}

// ── Enhancements ────────────────────────────────────────────────────────────

/** Extra copies of the same Upgrade don't count towards the limit (25.04). */
export function usedEnhancements(army) {
  const counted = new Set();
  let total = 0;
  for (const unit of army.units) {
    const e = findEnhancement(army, unit.enhancement);
    if (!e || (e.upgrade && counted.has(e.id))) continue;
    counted.add(e.id);
    total += 1;
  }
  return total;
}

/** Enhancements this unit could take, each with a reason if it isn't available. */
export function enhancementOptions(army, unit) {
  const sheet = sheetFor(army, unit);
  const { detachmentById } = getFaction(army.faction);
  if (isEpicHero(sheet)) return [];
  const others = { ...army, units: army.units.filter((u) => u.uid !== unit.uid) };
  const taken = others.units.map((u) => findEnhancement(army, u.enhancement)?.id).filter(Boolean);
  const limit = getSize(army).enhancements ?? Infinity;
  const full = usedEnhancements(others) >= limit;
  return army.detachments.flatMap((id) =>
    detachmentById[id].enhancements
      .filter((e) => e.upgrade || isCharacter(sheet))
      .map((e) => {
        const count = taken.filter((t) => t === e.id).length;
        let reason = null;
        if (!e.upgrade && count > 0) reason = 'already used';
        else if (e.upgrade && count >= 3) reason = 'used 3 times';
        else if (full && !(e.upgrade && count > 0)) reason = 'limit reached';
        return { ...e, key: `${id}/${e.id}`, reason };
      }),
  );
}

// ── Checks ──────────────────────────────────────────────────────────────────

/**
 * Everything wrong or missing. `error` breaks a rule, `todo` is unfinished,
 * `note` is something the app can't judge. `unit` and `page` say where to fix it.
 */
export function checkArmy(army) {
  const found = [];
  const add = (level, text, where = {}) => found.push({ level, text, ...where });
  const size = getSize(army);
  const { detachmentById } = getFaction(army.faction);
  const rows = army.units.map((unit) => ({ unit, sheet: sheetFor(army, unit), enhancement: findEnhancement(army, unit.enhancement) }));

  const over = armyPoints(army) - size.points;
  if (over > 0) add('error', `${plural(over, 'point')} over the limit`);

  // Detachments
  const picked = army.detachments.map((id) => detachmentById[id]);
  if (picked.length === 0) add('todo', 'Choose a detachment', { page: 'detachments' });
  const dp = usedDp(army);
  const singleBig = size.id === 'incursion' && picked.length === 1 && dp === 3;
  if (size.dp !== null && dp > size.dp && !singleBig) {
    add('error', `Detachments cost ${dp} of ${plural(size.dp, 'detachment point')}`, { page: 'detachments' });
  }
  for (const tag of new Set(picked.map((d) => d.unique).filter(Boolean))) {
    const same = picked.filter((d) => d.unique === tag);
    if (same.length > 1) add('error', `${same.map((d) => d.name).join(' and ')} can’t be combined`, { page: 'detachments' });
  }

  // Copies of each unit
  for (const id of new Set(army.units.map((u) => u.id))) {
    const same = rows.filter((r) => r.unit.id === id);
    const limit = copyLimit(size, same[0].sheet);
    if (same.length > limit) {
      add('error', `${same.length} × ${same[0].sheet.name}, the limit is ${limit}`, { unit: same.at(-1).unit.uid });
    }
  }

  // Enhancements
  if (size.enhancements !== null && usedEnhancements(army) > size.enhancements) {
    add('error', `${plural(usedEnhancements(army), 'enhancement')}, the limit is ${size.enhancements}`);
  }
  const enhanced = rows.filter((r) => r.enhancement);
  for (const { unit, sheet, enhancement } of enhanced) {
    const where = { unit: unit.uid };
    if (!army.detachments.includes(enhancement.detachment.id)) {
      add('error', `${sheet.name}’s ${enhancement.name} needs the ${enhancement.detachment.name} detachment`, where);
    }
    if (isEpicHero(sheet)) add('error', `${sheet.name} is an Epic Hero and can’t have an enhancement`, where);
    else if (!enhancement.upgrade && !isCharacter(sheet)) add('error', `${sheet.name} can’t have ${enhancement.name}`, where);
  }
  for (const id of new Set(enhanced.map((r) => r.enhancement.id))) {
    const same = enhanced.filter((r) => r.enhancement.id === id);
    const limit = same[0].enhancement.upgrade ? 3 : 1;
    if (same.length > limit) {
      add('error', `${same[0].enhancement.name} is used ${same.length} times, the limit is ${limit}`, { unit: same.at(-1).unit.uid });
    }
  }

  // Leaders and support
  for (const { unit, sheet } of rows) {
    const joined = rows.filter((r) => r.unit.attachedTo === unit.uid);
    for (const type of ['leader', 'support']) {
      const same = joined.filter((r) => r.sheet.attaches === type);
      if (same.length > 1) add('error', `${sheet.name} has ${same.length} ${type} units, the limit is 1`, { unit: same.at(-1).unit.uid });
    }
    const group = [{ sheet, enhancement: findEnhancement(army, unit.enhancement) }, ...joined].filter((r) => r.enhancement);
    if (joined.length > 0 && group.length > 1) {
      add('error', `${sheet.name} and its leaders have ${group.length} enhancements between them, the limit is 1`, { unit: unit.uid });
    }
    if (sheet.attaches === 'support' && !unit.attachedTo) {
      add('todo', `${sheet.name} must join a unit`, { unit: unit.uid, short: 'Must join a unit' });
    }
    if (unit.attachedTo && !leadTargets(army, unit).some((t) => t.uid === unit.attachedTo)) {
      add('error', `${sheet.name} can’t lead that unit`, { unit: unit.uid });
    }
  }

  // Warlord
  if (army.units.length > 0 && !army.units.some((u) => u.uid === army.warlord)) {
    const first = rows.find((r) => isCharacter(r.sheet));
    if (first) add('todo', 'Choose a Warlord', { unit: first.unit.uid });
    else add('todo', 'Add a Character to be your Warlord', { page: 'add' });
  }
  if (army.units.length === 0) add('todo', 'Add your first unit', { page: 'add' });

  const chapters = [...new Set(rows.map((r) => r.sheet.chapter).filter(Boolean))];
  if (chapters.length > 1) {
    add('note', `You have units from ${chapters.join(' and ')}. Check your codex allows it`);
  }
  return found;
}

// ── Changes ─────────────────────────────────────────────────────────────────

export function removeUnit(army, unitUid) {
  return {
    ...army,
    warlord: army.warlord === unitUid ? null : army.warlord,
    units: army.units
      .filter((u) => u.uid !== unitUid)
      .map((u) => (u.attachedTo === unitUid ? { ...u, attachedTo: null } : u)),
  };
}

/** A copy keeps size and wargear, but not things only one unit can have. */
export function duplicateUnit(army, unitUid) {
  const i = army.units.findIndex((u) => u.uid === unitUid);
  const copy = { ...army.units[i], uid: uid(), enhancement: null, attachedTo: null };
  return { army: { ...army, units: army.units.toSpliced(i + 1, 0, copy) }, unit: copy };
}

export function duplicateArmy(army) {
  const ids = Object.fromEntries(army.units.map((u) => [u.uid, uid()]));
  return {
    ...army,
    id: uid(),
    name: `${army.name} copy`,
    warlord: ids[army.warlord] ?? null,
    units: army.units.map((u) => ({ ...u, uid: ids[u.uid], attachedTo: ids[u.attachedTo] ?? null })),
  };
}

export function exportText(army) {
  const faction = getFaction(army.faction);
  const size = getSize(army);
  const lines = [
    army.name,
    `${faction.name}, ${size.name}${size.houseRule ? ' (house rule)' : ''}`,
    `${armyPoints(army).toLocaleString('en-GB')} of ${size.points.toLocaleString('en-GB')} points`,
    army.detachments.map((id) => faction.detachmentById[id].name).join(', ') || 'No detachment',
    '',
  ];
  for (const unit of army.units) {
    const sheet = sheetFor(army, unit);
    const host = army.units.find((u) => u.uid === unit.attachedTo);
    lines.push(`${sheet.name}${unit.models > 1 ? ` × ${unit.models}` : ''}: ${unitPoints(army, unit)} points`);
    const details = [
      army.warlord === unit.uid && 'Warlord',
      ...unit.loadout,
      ...sheet.wargear.filter((w) => unit.wargear[w.id]).map((w) => `${unit.wargear[w.id]} × ${w.name}`),
      unit.enhancement && `Enhancement: ${findEnhancement(army, unit.enhancement)?.name}`,
      host && `Attached to ${sheetFor(army, host).name}`,
    ].filter(Boolean);
    lines.push(...details.map((d) => `- ${d}`), '');
  }
  lines.push(`Points: Munitorum Field Manual ${faction.version}`);
  return lines.join('\n');
}

/** Puts a removed unit back where it was, keeping any edits made since. */
export function restoreUnit(army, before, unitUid) {
  const index = before.units.findIndex((u) => u.uid === unitUid);
  const wasLedBy = before.units.filter((u) => u.attachedTo === unitUid).map((u) => u.uid);
  const units = army.units.map((u) => (wasLedBy.includes(u.uid) && !u.attachedTo ? { ...u, attachedTo: unitUid } : u));
  units.splice(index, 0, before.units[index]);
  return { ...army, units, warlord: army.warlord ?? (before.warlord === unitUid ? unitUid : null) };
}

/** Changes squad size and trims wargear that no longer fits. */
export function resizeUnit(unit, models) {
  const wargear = Object.fromEntries(Object.entries(unit.wargear).map(([id, n]) => [id, Math.min(n, models)]));
  return { ...unit, models, wargear };
}

/** Numbers repeated units, e.g. "Boyz 2", so they can be told apart. */
export function unitLabel(army, unit) {
  const { name } = sheetFor(army, unit);
  const repeated = army.units.filter((u) => u.id === unit.id).length > 1;
  return repeated ? `${name} ${copyNumber(army, unit)}` : name;
}

/** Weapon choices, with firing modes such as "Plasma gun - standard" merged. */
export const weaponNames = (sheet) =>
  [...new Set([...sheet.ranged, ...sheet.melee].map((w) => w.name.split(/ [-–] /)[0]))];

/**
 * Makes a saved army safe to open after the data changes. Returns what had to go,
 * because silently losing a unit would be worse than saying so.
 */
export function repairArmy(saved) {
  const faction = getFaction(saved?.faction);
  if (!faction || !Array.isArray(saved.units) || !SIZES.some((s) => s.id === saved.size)) return null;
  const lost = saved.units.filter((u) => !faction.unitById[u.id]).map((u) => u.id);
  const units = saved.units
    .filter((u) => faction.unitById[u.id])
    .map((u) => {
      const sizes = faction.unitById[u.id].tiers[0].sizes.map((s) => s.models);
      return { wargear: {}, loadout: [], ...u, models: sizes.includes(u.models) ? u.models : sizes[0] };
    });
  const uids = units.map((u) => u.uid);
  return {
    lost,
    army: {
      ...saved,
      detachments: (saved.detachments ?? []).filter((id) => faction.detachmentById[id]),
      units: units.map((u) => ({
        ...u,
        attachedTo: uids.includes(u.attachedTo) ? u.attachedTo : null,
        enhancement: findEnhancement(saved, u.enhancement) ? u.enhancement : null,
      })),
    },
  };
}
