import { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import Datasheet from '../components/Datasheet.jsx';
import Icon from '../components/Icon.jsx';
import PointsBar from '../components/PointsBar.jsx';
import Screen from '../components/Screen.jsx';
import { Button, SearchField, Section } from '../components/ui.jsx';
import { getFaction, groupByRole } from '../data/index.js';
import { basePoints, blockedReason, createUnit, plural } from '../lib/army.js';
import { matches } from '../lib/search.js';

const have = (army, sheet) => army.units.filter((u) => u.id === sheet.id).length;
const nextCost = (army, sheet) => basePoints(sheet, have(army, sheet) + 1, sheet.tiers[0].sizes[0].models);

function Row({ army, sheet, onAdd }) {
  const count = have(army, sheet);
  const blocked = blockedReason(army, sheet);
  const models = sheet.tiers[0].sizes[0].models;
  const detail = [sheet.chapter, models > 1 && `${models} models`].filter(Boolean).join(', ');
  return (
    <li className="flex">
      <Link to={`/army/${army.id}/add/${sheet.id}`} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-3 pl-4 -outline-offset-2">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium">{sheet.name}</span>
          {detail && <span className="text-muted">{detail}</span>}
          <span className="text-sm text-muted empty:-mt-0.5" aria-live="polite">
            {[count > 0 && !(blocked && count === 1) && `${count} in your army`, blocked].filter(Boolean).join('. ')}
          </span>
        </span>
        {!blocked && <span className="font-medium tabular-nums">{nextCost(army, sheet)}</span>}
      </Link>
      <button
        type="button" disabled={Boolean(blocked)} onClick={() => onAdd(sheet)} aria-label={`Add ${sheet.name}`}
        className="group grid w-12.5 shrink-0 place-items-center pr-1 text-accent -outline-offset-2 disabled:text-faint"
      >
        <span className="grid size-5.5 place-items-center rounded-full bg-tint group-disabled:bg-canvas"><Icon name="plus" className="size-4.5" /></span>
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
    <Screen
      title="Add unit" back={{ to: `/army/${army.id}`, label: 'Army' }}
      dock={<div className="md:hidden"><PointsBar army={army} /></div>}
    >
      <SearchField value={query} onChange={setQuery} label={`Search ${faction.name}`} />
      {groups.length === 0 && <p className="px-4 py-2 text-muted">No units match “{query}”.</p>}
      {groups.map((group) => (
        <Section key={group.name} title={group.name}>
          <ul>{group.items.map((sheet) => <Row key={sheet.id} army={army} sheet={sheet} onAdd={add} />)}</ul>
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
