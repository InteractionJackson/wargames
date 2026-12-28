import { describe, expect, it } from 'vitest';
import { FACTIONS, getFaction, groupByRole } from '../data/index.js';
import {
  armyPoints, attachBlockedReason, basePoints, blockedReason, checkArmy, copyLimit, createArmy, createUnit,
  detachmentBlockedReason, duplicateArmy, duplicateUnit, enhancementOptions, exportText, getSize, leadTargets,
  removeUnit, repairArmy, resizeUnit, restoreUnit, SIZES, unitPoints, usedEnhancements,
} from './army.js';

const sheet = (faction, id) => getFaction(faction).unitById[id];
function build(faction, size, unitIds, extra = {}) {
  const army = { ...createArmy({ name: 'Test', faction, size }), ...extra };
  army.units = unitIds.map((id) => createUnit(sheet(faction, id)));
  return army;
}
const errors = (army) => checkArmy(army).filter((c) => c.level === 'error').map((c) => c.text);
const todos = (army) => checkArmy(army).filter((c) => c.level === 'todo').map((c) => c.text);
const marines = (...args) => build('space-marines', ...args);
const orks = (...args) => build('orks', ...args);

describe('data', () => {
  it('gives every priced unit a datasheet and a role group', () => {
    for (const faction of FACTIONS) {
      expect(faction.units.every((u) => u.name && u.models.length > 0)).toBe(true);
      expect(groupByRole(faction.units).flatMap((g) => g.items)).toHaveLength(faction.units.length);
    }
  });
});

describe('points', () => {
  it('matches the characters in the War Grump screenshots', () => {
    const army = marines('strike-force', ['adrax-agatone', 'captain', 'chaplain', 'lieutenant'], { detachments: ['forgefathers-seekers'] });
    army.units[1].enhancement = 'forgefathers-seekers/forged-in-battle';
    army.units[2].enhancement = 'forgefathers-seekers/immolator';
    army.units[3].enhancement = 'forgefathers-seekers/adamantine-mantle';
    expect(army.units.map((u) => unitPoints(army, u))).toEqual([90, 115, 80, 70]);
  });

  it('matches the datasheet list screenshot', () => {
    const prices = ['aggressor-squad', 'assault-intercessors-with-jump-packs', 'astraeus', 'ballistus-dreadnought', 'bladeguard-veteran-squad'];
    expect(prices.map((id) => { const s = sheet('space-marines', id); return basePoints(s, 1, s.tiers[0].sizes[0].models); }))
      .toEqual([95, 90, 550, 150, 95]);
  });

  it('charges more for later copies', () => {
    const army = orks('strike-force', ['boyz', 'boyz', 'boyz', 'boyz']);
    army.units[3].models = 20;
    expect(army.units.map((u) => unitPoints(army, u))).toEqual([85, 85, 85, 180]);
    expect(armyPoints(removeUnit(army, army.units[0].uid))).toBe(85 + 85 + 170);
  });

  it('adds wargear', () => {
    const army = marines('strike-force', ['impulsor']);
    army.units[0].wargear = { 'orbital-comms-array': 1 };
    expect(armyPoints(army)).toBe(100);
  });

  it('allows exactly the limit and flags one step over', () => {
    const army = orks('custom', ['boyz'], { customPoints: 85 });
    expect(errors(army)).toEqual([]);
    expect(errors({ ...army, customPoints: 80 })).toEqual(['5 points over the limit']);
  });
});

describe('sizes', () => {
  it('has Skirmish at half of Incursion', () => {
    const [skirmish, incursion] = SIZES;
    for (const key of ['points', 'dp', 'enhancements', 'copies']) expect(skirmish[key] * 2).toBe(incursion[key]);
  });

  it('doubles Battleline and Transports, and keeps Epic Heroes at one', () => {
    const limits = (size) => ['captain', 'intercessor-squad', 'rhino', 'adrax-agatone'].map((id) => copyLimit(getSize({ size }), sheet('space-marines', id)));
    expect(limits('skirmish')).toEqual([1, 2, 2, 1]);
    expect(limits('incursion')).toEqual([2, 4, 4, 1]);
    expect(limits('strike-force')).toEqual([3, 6, 6, 1]);
    expect(limits('custom')).toEqual([Infinity, Infinity, Infinity, 1]);
  });

  it('stops a copy past the limit and flags it if the size shrinks', () => {
    const army = marines('incursion', ['captain', 'captain']);
    expect(blockedReason(army, sheet('space-marines', 'captain'))).toBe('Limit of 2 reached');
    expect(errors(army)).toEqual([]);
    expect(errors({ ...army, size: 'skirmish' })).toEqual(['2 × Captain, the limit is 1']);
  });
});

describe('detachments', () => {
  const reason = (size, picked, id) => detachmentBlockedReason(marines(size, [], { detachments: picked }), getFaction('space-marines').detachmentById[id]);

  it('spends detachment points', () => {
    expect(reason('strike-force', ['forgefathers-seekers'], 'gauntlet-task-force')).toBeNull();
    expect(reason('strike-force', ['forgefathers-seekers'], 'ceramite-sentinels')).toBe('Needs 2, you have 1 left');
    expect(reason('skirmish', [], 'ceramite-sentinels')).toBe('Too big for Skirmish');
  });

  it('allows one 3-point detachment alone at Incursion only', () => {
    expect(reason('incursion', [], 'gladius-task-force')).toBeNull();
    expect(reason('incursion', ['gauntlet-task-force'], 'gladius-task-force')).not.toBeNull();
    expect(reason('skirmish', [], 'gladius-task-force')).not.toBeNull();
    expect(errors(marines('incursion', [], { detachments: ['gladius-task-force'] }))).toEqual([]);
    expect(errors(marines('incursion', [], { detachments: ['gladius-task-force', 'gauntlet-task-force'] }))).toHaveLength(1);
  });

  it('keeps detachments with the same unique tag apart', () => {
    expect(reason('strike-force', ['assault-brethren'], 'tactical-brethren')).toBe('Can’t be combined with Assault Brethren');
  });
});

describe('enhancements', () => {
  it('offers Characters everything and other units only Upgrades', () => {
    const army = orks('strike-force', ['warboss', 'boyz', 'ghazghkull-thraka'], { detachments: ['green-tide'] });
    const names = army.units.map((u) => enhancementOptions(army, u).map((e) => e.name));
    expect(names).toEqual([["'Ardboyz", 'Ferocious Show Off'], ["'Ardboyz"], []]);
  });

  it('counts repeated Upgrades once and stops at three', () => {
    const army = orks('strike-force', ['boyz', 'boyz', 'boyz', 'boyz'], { detachments: ['green-tide'] });
    army.units.slice(0, 3).forEach((u) => { u.enhancement = 'green-tide/ardboyz'; });
    expect(usedEnhancements(army)).toBe(1);
    expect(enhancementOptions(army, army.units[3])[0].reason).toBe('used 3 times');
  });

  it('blocks a second use and flags a missing detachment', () => {
    const army = marines('strike-force', ['captain', 'chaplain'], { detachments: ['forgefathers-seekers'] });
    army.units[0].enhancement = 'forgefathers-seekers/immolator';
    expect(enhancementOptions(army, army.units[1]).find((e) => e.id === 'immolator').reason).toBe('already used');
    expect(errors({ ...army, detachments: [] })).toEqual(['Captain’s Immolator needs the Forgefather’s Seekers detachment']);
  });

  it('allows one enhancement across an attached unit', () => {
    const army = marines('strike-force', ['captain', 'lieutenant', 'sternguard-veteran-squad'], { detachments: ['forgefathers-seekers'] });
    const [captain, lieutenant, squad] = army.units;
    captain.enhancement = 'forgefathers-seekers/immolator';
    lieutenant.enhancement = 'forgefathers-seekers/adamantine-mantle';
    captain.attachedTo = squad.uid;
    expect(errors(army)).toEqual([]);
    lieutenant.attachedTo = squad.uid;
    expect(errors(army)).toHaveLength(1);
  });
});

describe('leaders', () => {
  it('lets one leader and one support join the same unit', () => {
    const army = marines('strike-force', ['captain', 'chaplain', 'lieutenant', 'intercessor-squad']);
    const [captain, chaplain, lieutenant, squad] = army.units;
    captain.attachedTo = squad.uid;
    expect(leadTargets(army, chaplain)).toEqual([squad]);
    expect(attachBlockedReason(army, chaplain, squad)).toBe('already has Captain');
    expect(attachBlockedReason(army, lieutenant, squad)).toBeNull();
  });

  it('requires support units to join something', () => {
    expect(todos(marines('strike-force', ['lieutenant']))).toContain('Lieutenant must join a unit');
    expect(todos(marines('strike-force', ['captain']))).not.toContain('Captain must join a unit');
  });

  it('lets an enhancement add a unit to lead', () => {
    const army = orks('strike-force', ['warboss', 'kommandos'], { detachments: ['taktikal-brigade'] });
    expect(leadTargets(army, army.units[0])).toEqual([]);
    army.units[0].enhancement = 'taktikal-brigade/kill-kommanda';
    expect(leadTargets(army, army.units[0])).toEqual([army.units[1]]);
  });
});

describe('changes', () => {
  it('releases leaders and the Warlord when a unit goes', () => {
    const army = marines('strike-force', ['captain', 'intercessor-squad']);
    army.units[0].attachedTo = army.units[1].uid;
    army.warlord = army.units[0].uid;
    expect(removeUnit(army, army.units[1].uid).units[0].attachedTo).toBeNull();
    expect(removeUnit(army, army.units[0].uid).warlord).toBeNull();
  });

  it('puts a removed unit back with its leader and Warlord, keeping later edits', () => {
    const before = marines('strike-force', ['captain', 'intercessor-squad', 'impulsor']);
    before.units[0].attachedTo = before.units[1].uid;
    const later = removeUnit(before, before.units[1].uid);
    later.name = 'Renamed';
    expect(restoreUnit(later, before, before.units[1].uid)).toEqual({ ...before, name: 'Renamed' });
  });

  it('trims wargear when a squad shrinks', () => {
    const unit = { ...createUnit(sheet('orks', 'nobz')), models: 10, wargear: { 'paired-krumpas': 8 } };
    expect(resizeUnit(unit, 5).wargear).toEqual({ 'paired-krumpas': 5 });
  });

  it('opens old saves safely and says what was lost', () => {
    const army = marines('strike-force', ['captain', 'intercessor-squad']);
    army.units[0].attachedTo = army.units[1].uid;
    army.units[1].id = 'no-longer-exists';
    army.units[0].models = 99;
    const { army: repaired, lost } = repairArmy(JSON.parse(JSON.stringify(army)));
    expect(lost).toEqual(['no-longer-exists']);
    expect(repaired.units).toHaveLength(1);
    expect(repaired.units[0]).toMatchObject({ models: 1, attachedTo: null });
    expect(repairArmy({ faction: 'necrons' })).toBeNull();
    expect(repairArmy(null)).toBeNull();
  });

  it('copies armies with their attachments', () => {
    const army = marines('strike-force', ['captain', 'intercessor-squad']);
    army.units[0].attachedTo = army.units[1].uid;
    army.warlord = army.units[0].uid;
    const copy = duplicateArmy(army);
    expect(copy.units[0].attachedTo).toBe(copy.units[1].uid);
    expect(copy.warlord).toBe(copy.units[0].uid);
    expect(copy.units[1].uid).not.toBe(army.units[1].uid);
  });

  it('copies a unit without its enhancement', () => {
    const army = marines('strike-force', ['captain']);
    army.units[0].enhancement = 'forgefathers-seekers/immolator';
    expect(duplicateUnit(army, army.units[0].uid).army.units[1].enhancement).toBeNull();
  });
});

it('passes a finished army and exports it', () => {
  const army = marines('incursion', ['captain', 'intercessor-squad'], { detachments: ['forgefathers-seekers'] });
  army.units[0].attachedTo = army.units[1].uid;
  army.warlord = army.units[0].uid;
  expect(checkArmy(army)).toEqual([]);
  expect(exportText(army)).toContain('Captain: 90 points\n- Warlord\n- Attached to Intercessor Squad');
});
