import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import Datasheet from '../components/Datasheet.jsx';
import Icon from '../components/Icon.jsx';
import Screen from '../components/Screen.jsx';
import { Button, ChoiceRow, PickerRow, Section, StepperRow, SwitchRow } from '../components/ui.jsx';
import { getFaction } from '../data/index.js';
import {
  attachBlockedReason, basePoints, blockedReason, checkArmy, copyNumber, duplicateUnit, enhancementOptions, findEnhancement,
  isCharacter, leadTargets, plural, removeUnit, resizeUnit, restoreUnit, sheetFor, unitLabel, unitPoints, weaponNames,
} from '../lib/army.js';
import { useArmies } from '../state/armies.js';

export default function ArmyUnit() {
  const { army, update } = useOutletContext();
  const { setToast } = useArmies();
  const { uid } = useParams();
  const navigate = useNavigate();
  const back = { to: `/army/${army.id}`, label: 'Army' };
  const unit = army.units.find((u) => u.uid === uid);
  if (!unit) return <Screen title="Unit not found" back={back} />;

  const faction = getFaction(army.faction);
  const sheet = sheetFor(army, unit);
  const copy = copyNumber(army, unit);
  const sizes = sheet.tiers[0].sizes;
  const enhancements = enhancementOptions(army, unit);
  const chosen = findEnhancement(army, unit.enhancement);
  const targets = leadTargets(army, unit);
  const blocked = blockedReason(army, sheet);
  const problems = checkArmy(army).filter((c) => c.unit === uid && c.level === 'error');
  const names = weaponNames(sheet);
  const supports = sheet.attaches === 'support';
  const edit = (change) => update((a) => ({ ...a, units: a.units.map((u) => (u.uid === uid ? { ...u, ...change } : u)) }));
  const setWargear = (id, count) => edit({ wargear: { ...unit.wargear, [id]: count } });

  function remove() {
    const before = army;
    update((a) => removeUnit(a, uid));
    setToast({ text: `${unitLabel(army, unit)} removed`, undo: () => update((a) => restoreUnit(a, before, uid)) });
    navigate(back.to);
  }

  function duplicate() {
    const result = duplicateUnit(army, uid);
    update(() => result.army);
    setToast({ text: `${sheet.name} duplicated` });
    navigate(`/army/${army.id}/unit/${result.unit.uid}`, { replace: true });
  }

  return (
    <Screen
      key={uid} title={unitLabel(army, unit)} back={back} backOnPhoneOnly
      subtitle={<><span className="tabular-nums">{plural(unitPoints(army, unit), 'point')}</span>, {sheet.chapter ?? sheet.role}</>}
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

      {(isCharacter(sheet) || sheet.attaches || enhancements.length > 0) && (
        <Section title="Role" note={isCharacter(sheet) && army.detachments.length === 0 ? 'Choose a detachment to see enhancements.' : null}>
          {isCharacter(sheet) && (
            <SwitchRow title="Warlord" checked={army.warlord === uid} onChange={(on) => update((a) => ({ ...a, warlord: on ? uid : null }))} />
          )}
          {sheet.attaches && (targets.length > 0 ? (
            <PickerRow
              label={supports ? 'Supports' : 'Leads'} sheetTitle={supports ? 'Supporting' : 'Leading'} none="Nobody"
              value={unit.attachedTo} onChange={(attachedTo) => edit({ attachedTo })}
              options={targets.map((t) => {
                const reason = attachBlockedReason(army, unit, t);
                return { value: t.uid, title: unitLabel(army, t), detail: reason, disabled: Boolean(reason) };
              })}
            />
          ) : (
            <p className="px-4 py-3 text-muted">
              {supports ? 'Must join a unit, but none in your army can take it.' : 'No units in your army for this unit to lead.'}
            </p>
          ))}
          {(enhancements.length > 0 || chosen) && (
            <PickerRow
              label="Enhancement" none="None" value={unit.enhancement} onChange={(enhancement) => edit({ enhancement })}
              options={[
                ...(chosen && !enhancements.some((e) => e.key === unit.enhancement)
                  ? [{ value: unit.enhancement, title: chosen.name, detail: 'Not available' }] : []),
                ...enhancements.map((e) => ({
                  value: e.key, title: e.name, detail: e.reason, price: e.points, disabled: Boolean(e.reason) && e.key !== unit.enhancement,
                })),
              ]}
            />
          )}
        </Section>
      )}

      <Datasheet sheet={sheet} faction={faction} linkTo={(id) => `/army/${army.id}/add/${id}`} />

      {names.length > 1 && (
        <Section title="Loadout" note="For your own notes. It doesn’t change points or get checked.">
          <details className="group">
            <summary className="flex min-h-14 list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <span className="block font-medium">Choose weapons carried</span>
                {unit.loadout.length > 0 && <span className="mt-0.5 block text-muted">{unit.loadout.join(', ')}</span>}
              </span>
              <Icon name="chevron" className="size-6 rotate-90 text-accent group-open:-rotate-90" />
            </summary>
            {names.map((name) => (
              <ChoiceRow
                key={name} type="checkbox" title={name} checked={unit.loadout.includes(name)}
                onChange={(e) => edit({ loadout: names.filter((n) => (n === name ? e.target.checked : unit.loadout.includes(n))) })}
              />
            ))}
          </details>
        </Section>
      )}

      <div className="mt-4 space-y-3">
        <Button onClick={duplicate} disabled={Boolean(blocked)}>{blocked ? `Can’t duplicate: ${blocked.toLowerCase()}` : 'Duplicate unit'}</Button>
        <Button kind="danger" onClick={remove}>Remove unit</Button>
      </div>
    </Screen>
  );
}
