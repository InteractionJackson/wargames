import { useMemo } from 'react';
import { Outlet, useMatch, useParams } from 'react-router-dom';
import PointsBar from '../components/PointsBar.jsx';
import Screen from '../components/Screen.jsx';
import SplitView from '../components/SplitView.jsx';
import { Button, Card, LinkRow, Section } from '../components/ui.jsx';
import { getFaction, groupByRole } from '../data/index.js';
import { checkArmy, findEnhancement, getSize, sheetFor, unitLabel, unitPoints } from '../lib/army.js';
import { useArmies } from '../state/armies.js';

function UnitList({ army, selected }) {
  const faction = getFaction(army.faction);
  const size = getSize(army);
  const checks = checkArmy(army);
  const detachments = army.detachments.map((id) => faction.detachmentById[id].name);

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
      action={<Button to={`/army/${army.id}/settings`} kind="plain">Edit</Button>}
    >
      <Card className="mt-6">
        <LinkRow
          to={`/army/${army.id}/detachments`} current={selected === 'detachments'}
          title={detachments.length > 1 ? 'Detachments' : 'Detachment'} detail={detachments.join(', ') || 'None chosen'}
        />
      </Card>
      {army.units.length === 0 && <p className="mt-8 text-muted">No units yet.</p>}
      {groupByRole(army.units, (u) => sheetFor(army, u).role).map((group) => (
        <Section key={group.name} title={group.name}>
          <Card>
            {group.items.map((unit) => (
              <LinkRow
                key={unit.uid} large to={`/army/${army.id}/unit/${unit.uid}`} current={selected === unit.uid}
                title={unitLabel(army, unit)} detail={describe(unit)} value={unitPoints(army, unit)}
                problem={checks.find((c) => c.unit === unit.uid && c.level === 'error')?.text}
                todo={checks.find((c) => c.unit === unit.uid && c.level === 'todo')?.short}
              />
            ))}
          </Card>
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
  const unitMatch = useMatch('/army/:id/unit/:uid');
  const detachments = useMatch('/army/:id/detachments');
  const context = useMemo(() => ({ army, update: (change) => updateArmy(id, change) }), [army, id, updateArmy]);

  if (!army) {
    return (
      <Screen title="Army not found" back={{ to: '/', label: 'Armies' }}>
        <p className="mt-2 text-muted">It was deleted, or saved on another device.</p>
      </Screen>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <SplitView
        showDetail={!atRoot}
        list={
          <>
            <div className="min-h-0 flex-1">
              <UnitList army={army} selected={unitMatch?.params.uid ?? (detachments && 'detachments')} />
            </div>
            <PointsBar army={army} showAdd={!adding} className="max-md:hidden" />
          </>
        }
        detail={<Outlet context={context} />}
      />
      <PointsBar army={army} showAdd={Boolean(atRoot)} className="md:hidden" />
    </div>
  );
}
