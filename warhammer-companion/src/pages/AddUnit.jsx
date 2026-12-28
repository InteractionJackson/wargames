import { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import Datasheet from '../components/Datasheet.jsx';
import Icon from '../components/Icon.jsx';
import Screen from '../components/Screen.jsx';
import { Button, Card, SearchField, Section } from '../components/ui.jsx';
import { getFaction, groupByRole } from '../data/index.js';
import { basePoints, blockedReason, createUnit, plural } from '../lib/army.js';
import { matches } from '../lib/search.js';

const have = (army, sheet) => army.units.filter((u) => u.id === sheet.id).length;
const nextCost = (army, sheet) => basePoints(sheet, have(army, sheet) + 1, sheet.tiers[0].sizes[0].models);

function Row({ army, sheet, onAdd }) {
  const count = have(army, sheet);
  const blocked = blockedReason(army, sheet);
  const models = sheet.tiers[0].sizes[0].models;
  return (
    <li className="flex items-center gap-1 pr-2">
      <Link to={`/army/${army.id}/add/${sheet.id}`} className="flex min-h-18 min-w-0 flex-1 items-center gap-3 py-3 pl-4 -outline-offset-2">
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-semibold">{sheet.name}</span>
          <span className="block text-sm text-muted">{[sheet.chapter, models > 1 && `${models} models`].filter(Boolean).join(', ')}</span>
          <span className="block text-sm" aria-live="polite">
            {[count > 0 && !(blocked && count === 1) && `${count} in your army`, blocked].filter(Boolean).join('. ')}
          </span>
        </span>
        {!blocked && <span className="font-semibold tabular-nums">{nextCost(army, sheet)}</span>}
      </Link>
      <button
        type="button" disabled={Boolean(blocked)} onClick={() => onAdd(sheet)} aria-label={`Add ${sheet.name}`}
        className="grid size-14 shrink-0 place-items-center text-accent disabled:text-muted disabled:opacity-40"
      >
        <span className="grid size-10 place-items-center rounded-full bg-canvas"><Icon name="plus" /></span>
      </button>
    </li>
  );
}

export function AddUnitList() {
  const { army, update } = useOutletContext();
  const [query, setQuery] = useState('');
  const faction = getFaction(army.faction);
  const groups = groupByRole(faction.units.filter((u) => matches(query, u.name, u.chapter, u.role)));
  const add = (sheet) => update((a) => ({ ...a, units: [...a.units, createUnit(sheet)] }));

  return (
    <Screen title="Add unit" back={{ to: `/army/${army.id}`, label: 'Army' }}>
      <SearchField value={query} onChange={setQuery} label={`Search ${faction.name}`} />
      {groups.length === 0 && <p className="mt-8 text-muted">No units match “{query}”.</p>}
      {groups.map((group) => (
        <Section key={group.name} title={group.name}>
          <Card as="ul">{group.items.map((sheet) => <Row key={sheet.id} army={army} sheet={sheet} onAdd={add} />)}</Card>
        </Section>
      ))}
    </Screen>
  );
}

export function AddUnitPreview() {
  const { army, update } = useOutletContext();
  const { unitId } = useParams();
  const navigate = useNavigate();
  const faction = getFaction(army.faction);
  const sheet = faction.unitById[unitId];
  const back = { to: `/army/${army.id}/add`, label: 'Add unit' };
  if (!sheet) return <Screen title="Unit not found" back={back} />;
  const blocked = blockedReason(army, sheet);

  function add() {
    const unit = createUnit(sheet);
    update((a) => ({ ...a, units: [...a.units, unit] }));
    navigate(`/army/${army.id}/unit/${unit.uid}`, { replace: true });
  }

  return (
    <Screen
      key={sheet.id} title={sheet.name} subtitle={sheet.chapter ?? sheet.role} back={back}
      footer={<Button kind="primary" disabled={Boolean(blocked)} onClick={add}>{blocked ?? `Add for ${plural(nextCost(army, sheet), 'point')}`}</Button>}
    >
      <Datasheet sheet={sheet} faction={faction} linkTo={(id) => `/army/${army.id}/add/${id}`} />
    </Screen>
  );
}
