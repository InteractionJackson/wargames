import { useMemo } from 'react';
import { Outlet, useMatch, useParams } from 'react-router-dom';
import PointsBar from '../components/PointsBar.jsx';
import Screen from '../components/Screen.jsx';
import SplitView from '../components/SplitView.jsx';
import { BarLink, LinkRow, Section } from '../components/ui.jsx';
import { getFaction, groupByRole } from '../data/index.js';
import { checkArmy, findEnhancement, getSize, sheetFor, unitLabel, unitPoints } from '../lib/army.js';
import { useArmies } from '../state/armies.js';

function UnitList({ army, selected, adding }) {
  const faction = getFaction(army.faction);
  const size = getSize(army);
  const checks = checkArmy(army);
  const detachments = army.detachments.map((id) => faction.detachmentById[id]);

  function describe(unit) {
    const joined = army.units.filter((u) => u.attachedTo === unit.uid).map((u) => unitLabel(army, u));
    const host = army.units.find((u) => u.uid === unit.attachedTo);
    const text = [
      unit.models > 1 && `${unit.models} models`,
      army.warlord === unit.uid && 'Warlord',
      host && `with ${unitLabel(army, host)}`,
      joined.length > 0 && `joined by ${joined.join(' and ')}`,
      findEnhancement(army, unit.enhancement)?.name,
      ...sheetFor(army, unit).wargear.filter((w) => unit.wargear[w.id]).map((w) => `${unit.wargear[w.id]} × ${w.name}`),
      ...unit.loadout,
    ].filter(Boolean).join(', ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  return (
    <Screen
      title={army.name} subtitle={`${faction.name}, ${size.name}${size.houseRule ? ' (house rule)' : ''}`}
      back={{ to: '/', label: 'Armies' }}
      action={<BarLink to={`/army/${army.id}/settings`} aria-label="Edit army">Edit</BarLink>}
      dock={<PointsBar army={army} showAdd={!adding} />}
    >
      <Section
        title={detachments.length > 1 ? 'Detachments' : 'Detachment'}
        action={{ to: `/army/${army.id}/detachments`, text: detachments.length > 0 ? 'Edit' : 'Choose', label: detachments.length > 0 ? 'Edit detachments' : 'Choose detachments' }}
      >
        {detachments.map((d) => (
          <div key={d.id} className="px-4 py-3">
            <p className="font-medium">{d.name}</p>
            <p className="mt-0.5 text-muted">{d.enhancements.map((e) => `${e.name} ${e.points}`).join(', ')}</p>
          </div>
        ))}
        {detachments.length === 0 && <p className="flex min-h-14 items-center px-4 text-muted">None chosen</p>}
      </Section>
      {army.units.length === 0 && <p className="px-4 py-2 text-muted">No units yet.</p>}
      {groupByRole(army.units, (u) => sheetFor(army, u).role).map((group) => (
        <Section key={group.name} title={group.name}>
          {group.items.map((unit) => (
            <LinkRow
              key={unit.uid} to={`/army/${army.id}/unit/${unit.uid}`} current={selected === unit.uid}
              title={unitLabel(army, unit)} detail={describe(unit)} value={unitPoints(army, unit)}
              problem={checks.find((c) => c.unit === unit.uid && c.level === 'error')?.text}
              todo={checks.find((c) => c.unit === unit.uid && c.level === 'todo')?.short}
            />
          ))}
        </Section>
      ))}
    </Screen>
  );
}

export default function ArmyLayout() {
  const { id } = useParams();
  const { armies, updateArmy } = useArmies();
  const army = armies.find((a) => a.id === id);
  const atRoot = useMatch('/army/:id');
  const adding = useMatch('/army/:id/add/*');
  const unitMatch = useMatch('/army/:id/unit/:uid/*');
  const context = useMemo(() => ({ army, update: (change) => updateArmy(id, change) }), [army, id, updateArmy]);

  if (!army) {
    return (
      <Screen title="Army not found" back={{ to: '/', label: 'Armies' }}>
        <p className="-mt-4 text-muted">It was deleted, or saved on another device.</p>
      </Screen>
    );
  }

  return (
    <SplitView
      showDetail={!atRoot}
      list={<UnitList army={army} selected={unitMatch?.params.uid} adding={Boolean(adding)} />}
      detail={<Outlet context={context} />}
    />
  );
}
