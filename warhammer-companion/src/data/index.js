// Joins GW's points with the hand-edited datasheets.
import orkPoints from './points/orks.json';
import marinePoints from './points/space-marines.json';

const sheets = import.meta.glob('./datasheets/*/*.json', { eager: true, import: 'default' });

function build(id, name, points) {
  const units = points.units.map((entry) => ({
    ...sheets[`./datasheets/${id}/${entry.id}.json`],
    ...entry,
  }));
  return {
    id,
    name,
    version: points.version,
    source: points.source,
    units,
    detachments: points.detachments,
    unitById: Object.fromEntries(units.map((u) => [u.id, u])),
    detachmentById: Object.fromEntries(points.detachments.map((d) => [d.id, d])),
  };
}

export const FACTIONS = [
  build('space-marines', 'Space Marines', marinePoints),
  build('orks', 'Orks', orkPoints),
];
export const getFaction = (id) => FACTIONS.find((f) => f.id === id);

export const ROLE_GROUPS = [
  { name: 'Characters', roles: ['Epic Hero', 'Character'] },
  { name: 'Battleline', roles: ['Battleline'] },
  { name: 'Infantry', roles: ['Infantry'] },
  { name: 'Mounted', roles: ['Mounted'] },
  { name: 'Monsters', roles: ['Monster'] },
  { name: 'Vehicles', roles: ['Vehicle'] },
  { name: 'Transports', roles: ['Dedicated Transport'] },
  { name: 'Fortifications', roles: ['Fortification'] },
];

export function groupByRole(items, roleOf = (item) => item.role) {
  return ROLE_GROUPS.map(({ name, roles }) => ({
    name,
    items: items.filter((item) => roles.includes(roleOf(item))),
  })).filter((group) => group.items.length > 0);
}
