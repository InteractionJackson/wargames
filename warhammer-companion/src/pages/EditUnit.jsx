import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import PointsBar from '../components/PointsBar.jsx';
import Screen from '../components/Screen.jsx';
import { Button, ChoiceRow, Section, StepperRow, SwitchRow } from '../components/ui.jsx';
import {
  basePoints, blockedReason, checkArmy, copyNumber, duplicateUnit, plural, removeUnit, resizeUnit, restoreUnit, sheetFor, unitLabel, unitPoints, weaponNames,
} from '../lib/army.js';
import { useArmies } from '../state/armies.js';

/** What a unit is made of. Changes apply straight away, so the points total stays in view. */
export default function EditUnit() {
  const { army, update } = useOutletContext();
  const { setToast } = useArmies();
  const { uid } = useParams();
  const navigate = useNavigate();
  const unit = army.units.find((u) => u.uid === uid);
  if (!unit) return <Screen title="Unit not found" back={{ to: `/army/${army.id}`, label: 'Army' }} />;

  const sheet = sheetFor(army, unit);
  const copy = copyNumber(army, unit);
  const sizes = sheet.tiers[0].sizes;
  const blocked = blockedReason(army, sheet);
  const problems = checkArmy(army).filter((c) => c.unit === uid && c.level === 'error');
  const names = weaponNames(sheet);
  const edit = (change) => update((a) => ({ ...a, units: a.units.map((u) => (u.uid === uid ? { ...u, ...change } : u)) }));
  const setWargear = (id, count) => edit({ wargear: { ...unit.wargear, [id]: count } });

  function remove() {
    const before = army;
    update((a) => removeUnit(a, uid));
    setToast({ text: `${unitLabel(army, unit)} removed`, undo: () => update((a) => restoreUnit(a, before, uid)) });
    navigate(`/army/${army.id}`);
  }

  function duplicate() {
    const result = duplicateUnit(army, uid);
    update(() => result.army);
    setToast({ text: `${sheet.name} duplicated` });
    navigate(`/army/${army.id}/unit/${result.unit.uid}`, { replace: true });
  }

  return (
    <Screen
      key={uid} title="Edit unit" subtitle={`${unitLabel(army, unit)}, ${plural(unitPoints(army, unit), 'point')}`}
      back={{ to: `/army/${army.id}/unit/${uid}`, label: unitLabel(army, unit) }}
      dock={<div className="md:hidden"><PointsBar army={army} /></div>}
    >
      {problems.map((p) => <p key={p.text} className="-mt-3 text-danger">{p.text}</p>)}

      {sizes.length > 1 && (
        <Section title="Squad size">
          <fieldset>
            <legend className="sr-only">Squad size</legend>
            {sizes.map((s) => (
              <ChoiceRow
                key={s.models} name="models" title={plural(s.models, 'model')} value={basePoints(sheet, copy, s.models)}
                checked={unit.models === s.models} onChange={() => edit(resizeUnit(unit, s.models))}
              />
            ))}
          </fieldset>
        </Section>
      )}

      {sheet.wargear.length > 0 && (
        <Section title="Wargear">
          {sheet.wargear.map((w) => (unit.models === 1 ? (
            <SwitchRow
              key={w.id} title={w.name} detail={`+${plural(w.points, 'point')}`} checked={Boolean(unit.wargear[w.id])}
              onChange={(on) => setWargear(w.id, on ? 1 : 0)}
            />
          ) : (
            <StepperRow
              key={w.id} title={w.name} detail={`+${plural(w.points, 'point')} each`} value={unit.wargear[w.id] ?? 0} max={unit.models}
              onChange={(n) => setWargear(w.id, n)}
            />
          )))}
        </Section>
      )}

      {names.length > 1 && (
        <Section title="Weapons carried" note="For your own notes. It doesn’t change points or get checked.">
          {names.map((name) => (
            <ChoiceRow
              key={name} type="checkbox" title={name} checked={unit.loadout.includes(name)}
              onChange={(e) => edit({ loadout: names.filter((n) => (n === name ? e.target.checked : unit.loadout.includes(n))) })}
            />
          ))}
        </Section>
      )}

      <div className="mt-4 space-y-3">
        <Button onClick={duplicate} disabled={Boolean(blocked)}>{blocked ? `Can’t duplicate: ${blocked.toLowerCase()}` : 'Duplicate unit'}</Button>
        <Button kind="danger" onClick={remove}>Remove unit</Button>
      </div>
    </Screen>
  );
}
