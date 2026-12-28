// Short reminders in our own words. `section` is the number in GW's core rules,
// which are the only authority: https://40k-rules.warhammer-community.com/en/core-rules
export const RULE_GROUPS = [
  {
    name: 'The turn',
    rules: [
      { id: 'command-phase', name: 'Command phase', section: '08', points: ['Both players gain 1 CP.', 'Take a battle-shock roll for each of your units that is battle-shocked, or at half strength or less.', 'Then use abilities that happen in the Command phase.'] },
      { id: 'movement-phase', name: 'Movement phase', section: '09', points: ['Normal move: up to M. The unit must start and end away from the enemy.', 'Advance: add a D6 to M, but no charging or actions this turn.', 'Fall back: up to M to leave a fight, but no shooting, charging or actions this turn.', 'A battle-shocked unit falling back must use Desperate Escape, which means a hazard roll for each model.'] },
      { id: 'shooting-phase', name: 'Shooting phase', section: '10', points: ['A unit that is unengaged and didn’t advance shoots normally.', 'After advancing, only Assault weapons can shoot.', 'While engaged, only Close-quarters weapons can shoot, and only at units you are fighting. Monsters and Vehicles have their own exceptions.'] },
      { id: 'charge-phase', name: 'Charge phase', section: '11', points: ['Pick a unit within 12" of an enemy. It can’t be engaged, or have advanced or fallen back this turn.', 'Roll 2D6 for the maximum distance.', 'The charge works only if the unit can end engaged with every target it chose.', 'A unit that charges fights first this turn.'] },
      { id: 'fight-phase', name: 'Fight phase', section: '12', points: ['Both players pile in up to 3", starting with the player whose turn it is.', 'Players then take turns choosing a unit to fight. Fights First units go before the rest.', 'Units that charged or are engaged can fight.', 'Finish with consolidation moves.'] },
    ],
  },
  {
    name: 'Attacks',
    rules: [
      { id: 'hit-roll', name: 'Hit roll', section: '05.01', points: ['Roll a D6 per attack and meet the weapon’s BS or WS.', 'An unmodified 1 always misses.', 'An unmodified 6 always hits and is a critical hit.'] },
      { id: 'wound-roll', name: 'Wound roll', section: '05.02', points: ['Strength at least double Toughness: 2+', 'Strength higher: 3+', 'Equal: 4+', 'Strength lower: 5+', 'Strength half Toughness or less: 6+', 'An unmodified 1 always fails. An unmodified 6 is a critical wound.'] },
      { id: 'save-roll', name: 'Save roll', section: '05.03', points: ['The defender rolls a D6 for each wound and subtracts the weapon’s AP.', 'Meeting SV stops the damage.', 'An invulnerable save ignores AP.', 'An unmodified 1 always fails.'] },
      { id: 'mortal-wounds', name: 'Mortal wounds', section: '06.02', points: ['Each one removes 1 wound with no save roll.', 'They go on already wounded models first, and on Characters last.', 'Resolve normal damage before mortal wounds.'] },
      { id: 'cover', name: 'Benefit of cover', section: '13.08', points: ['The attacker’s BS is 1 worse, so 3+ becomes 4+.', 'Infantry, Beasts and Swarms get it when every model is within a terrain area.', 'Any unit gets it when terrain partly hides every model.'] },
      { id: 'objectives', name: 'Controlling objectives', section: '14.02', points: ['Add up the OC of your models in range.', 'The higher total controls the objective, checked at the end of every phase and turn.', 'A tie means nobody controls it, unless it was already secured.'] },
    ],
  },
  {
    name: 'Weapon abilities',
    rules: [
      { id: 'anti', name: 'Anti', section: '24.03', points: ['Against the named keyword, an unmodified wound roll of the number shown is a critical wound.'] },
      { id: 'assault', name: 'Assault', section: '24.04', points: ['Can shoot after the unit advances.'] },
      { id: 'blast', name: 'Blast', section: '24.05', points: ['Add 1 attack for every 5 models in the target.', 'Blast with a number adds that many per 5 models instead.'] },
      { id: 'cleave', name: 'Cleave', section: '24.06', points: ['Add the number shown in attacks for every 5 models in the target.', 'Only when all of the weapon’s attacks go into one unit.'] },
      { id: 'close-quarters', name: 'Close-quarters', section: '24.07', points: ['Can shoot while engaged, at units you are fighting.', 'Otherwise, a model fires either these or its other ranged weapons, not both. Monsters and Vehicles are exempt.'] },
      { id: 'devastating-wounds', name: 'Devastating wounds', section: '24.10', points: ['A critical wound becomes mortal wounds equal to the weapon’s D, with no save.', 'Each critical wound can damage only one model. Any excess is lost.'] },
      { id: 'extra-attacks', name: 'Extra attacks', section: '24.11', points: ['Used as well as the model’s other melee weapon, not instead of it.'] },
      { id: 'hazardous', name: 'Hazardous', section: '24.15', points: ['After the unit finishes attacking, make one hazard roll per Hazardous weapon used. A 1 or 2 fails.'] },
      { id: 'heavy', name: 'Heavy', section: '24.16', points: ['+1 to hit in your Shooting phase if the unit is unengaged, wasn’t set up this turn, and no model moved more than 3".'] },
      { id: 'ignores-cover', name: 'Ignores cover', section: '24.18', points: ['The target gets no benefit of cover.', 'It has no effect on units with Stealth.'] },
      { id: 'indirect-fire', name: 'Indirect fire', section: '24.19', points: ['Can target units nobody in the unit can see.', 'The target has cover, and you can’t re-roll hits.', 'Unmodified hit rolls of 1 to 5 miss. If the unit stayed still and a friendly unit can see the target, only 1 to 3 miss.'] },
      { id: 'lance', name: 'Lance', section: '24.21', points: ['+1 to wound if the unit charged this turn.'] },
      { id: 'lethal-hits', name: 'Lethal hits', section: '24.23', points: ['A critical hit can wound automatically.', 'You can choose to roll instead, to try for a critical wound.'] },
      { id: 'melta', name: 'Melta', section: '24.25', points: ['Add the number shown to D against targets within half range.'] },
      { id: 'one-shot', name: 'One shot', section: '24.26', points: ['Can be used once per battle.'] },
      { id: 'pistol', name: 'Pistol', section: '24.27', points: ['The older name for Close-quarters. The rules are identical.'] },
      { id: 'precision', name: 'Precision', section: '24.28', points: ['You can put the damage on a Character you can see in the target unit.'] },
      { id: 'psychic', name: 'Psychic', section: '24.29', points: ['You can ignore modifiers to BS, WS and the hit roll.'] },
      { id: 'rapid-fire', name: 'Rapid fire', section: '24.30', points: ['Add the number shown in attacks against targets within half range.'] },
      { id: 'sustained-hits', name: 'Sustained hits', section: '24.36', points: ['A critical hit scores the number shown in extra hits.'] },
      { id: 'torrent', name: 'Torrent', section: '24.37', points: ['Hits automatically, so there is no BS.'] },
      { id: 'twin-linked', name: 'Twin-linked', section: '24.38', points: ['You can re-roll the wound roll.'] },
    ],
  },
  {
    name: 'Unit abilities',
    rules: [
      { id: 'damaged', name: 'Damaged', section: '24.39', points: ['−1 to hit while the model has the number of wounds shown, or fewer, left.'] },
      { id: 'deadly-demise', name: 'Deadly demise', section: '24.08', points: ['When the model is destroyed, roll a D6.', 'On a 6, every unit within 6" suffers the number of mortal wounds shown.'] },
      { id: 'deep-strike', name: 'Deep strike', section: '24.09', points: ['When arriving from reserves, set up anywhere more than 8" from all enemy units.', 'Every model in the unit needs the ability.'] },
      { id: 'feel-no-pain', name: 'Feel no pain', section: '24.12', points: ['Roll a D6 for each wound about to be lost. Meeting the number shown ignores it.'] },
      { id: 'fights-first', name: 'Fights first', section: '24.13', points: ['Chosen to fight before units without it, if every model has it.'] },
      { id: 'firing-deck', name: 'Firing deck', section: '24.14', points: ['The transport can fire one ranged weapon each from up to the number shown of models inside.', 'Units inside can’t shoot again that turn.'] },
      { id: 'hover', name: 'Hover', section: '24.17', points: ['Doesn’t lose 2" of movement when it takes to the skies.'] },
      { id: 'infiltrators', name: 'Infiltrators', section: '24.20', points: ['Deploy anywhere more than 8" from the enemy’s deployment zone and units.', 'Every model in the unit needs the ability.'] },
      { id: 'leader', name: 'Leader', section: '24.22', points: ['Joins one of the units listed on its datasheet when you build your army.', 'A unit can have one Leader and one Support unit.'] },
      { id: 'lone-operative', name: 'Lone operative', section: '24.24', points: ['Can only be seen from within 12", or the distance shown.', 'Doesn’t apply while it is part of an attached unit, unless every model has it.'] },
      { id: 'scouts', name: 'Scouts', section: '24.31', points: ['Before the battle, move up to the distance shown and end more than 8" from the enemy.', 'If it starts in reserves, it can deploy in your zone instead.'] },
      { id: 'stealth', name: 'Stealth', section: '24.33', points: ['Always has the benefit of cover against ranged attacks, if every model has it.'] },
      { id: 'super-heavy-walker', name: 'Super-heavy walker', section: '24.35', points: ['Can move through enemy models, except Titanic ones, and through terrain up to 4" high.'] },
      { id: 'support', name: 'Support', section: '24.34', points: ['Joins a unit alongside its Leader when you build your army.', 'Unlike a Leader, it must join one.'] },
    ],
  },
  {
    name: 'Building an army',
    rules: [
      { id: 'army-size', name: 'Battle sizes', section: '25.03', points: ['Incursion: 1,000 points, 2 detachment points, 2 enhancements, 2 of each unit.', 'Strike Force: 2,000 points, 3 detachment points, 4 enhancements, 3 of each unit.', 'Battleline and Dedicated Transports can be taken twice as often. Epic Heroes are limited to one.', 'Skirmish, at 500 points, is a house rule in this app with half of Incursion’s limits.'] },
      { id: 'enhancements', name: 'Enhancements and Upgrades', section: '25.04', points: ['Enhancements go on Characters, never Epic Heroes. Each can be used once.', 'Upgrades can go on other units too, up to three times. Only the first counts towards your limit, but you pay for each.', 'An attached unit can have only one between all its members.'] },
      { id: 'warlord', name: 'Warlord', section: '25.04', points: ['Choose one Character to lead your army.'] },
    ],
  },
];

export const RULES = RULE_GROUPS.flatMap((g) => g.rules);
export const getRule = (id) => RULES.find((r) => r.id === id);
export const ruleUrl = (rule) => `https://40k-rules.warhammer-community.com/en/core-rules#${rule.section}`;

/** Finds the rule behind a datasheet keyword, e.g. "RAPID FIRE 1" or "Feel No Pain 5+". */
export function ruleForKeyword(keyword) {
  const text = keyword.toLowerCase().replace(/[^a-z]+/g, '-');
  return RULES.filter((r) => text === r.id || text.startsWith(`${r.id}-`)).sort((a, b) => b.id.length - a.id.length)[0] ?? null;
}
