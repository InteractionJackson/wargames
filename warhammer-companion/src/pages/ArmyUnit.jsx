import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import Datasheet from '../components/Datasheet.jsx';
import Icon from '../components/Icon.jsx';
import Screen from '../components/Screen.jsx';
import { Button, Card, ChoiceRow, Section, SelectRow, StepperRow, SwitchRow } from '../components/ui.jsx';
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
      subtitle={<><strong className="font-semibold text-ink tabular-nums">{plural(unitPoints(army, unit), 'point')}</strong>, {sheet.chapter ?? sheet.role}</>}
    >
      {problems.map((p) => <p key={p.text} className="mt-3 text-danger">{p.text}</p>)}

      {sizes.length > 1 && (
        <Section title="Squad size">
          <Card as="fieldset">
            <legend className="sr-only">Squad size</legend>
            {sizes.map((s) => (
              <ChoiceRow
                key={s.models} name="models" title={plural(s.models, 'model')} value={basePoints(sheet, copy, s.models)}
                checked={unit.models === s.models} onChange={() => edit(resizeUnit(unit, s.models))}
              />
            ))}
          </Card>
        </Section>
      )}

      {sheet.wargear.length > 0 && (
        <Section title="Wargear">
          <Card>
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
          </Card>
        </Section>
      )}

      {(isCharacter(sheet) || sheet.attaches || enhancements.length > 0) && (
        <Section title="Role in your army">
          <Card>
            {isCharacter(sheet) && (
              <SwitchRow title="Warlord" checked={army.warlord === uid} onChange={(on) => update((a) => ({ ...a, warlord: on ? uid : null }))} />
            )}
            {sheet.attaches && (targets.length > 0 ? (
              <SelectRow label={sheet.attaches === 'support' ? 'Supports' : 'Leads'} value={unit.attachedTo} onChange={(attachedTo) => edit({ attachedTo })}>
                <option value="">Nobody</option>
                {targets.map((t) => {
                  const reason = attachBlockedReason(army, unit, t);
                  return <option key={t.uid} value={t.uid} disabled={Boolean(reason)}>{unitLabel(army, t)}{reason ? ` (${reason})` : ''}</option>;
                })}
              </SelectRow>
            ) : (
              <p className="px-4 py-3 text-muted">
                {sheet.attaches === 'support' ? 'Must join a unit, but none in your army can take it.' : 'No units in your army for this unit to lead.'}
              </p>
            ))}
            {(enhancements.length > 0 || chosen) && (
              <SelectRow label="Enhancement" value={unit.enhancement} onChange={(enhancement) => edit({ enhancement })}>
                <option value="">None</option>
                {chosen && !enhancements.some((e) => e.key === unit.enhancement) && <option value={unit.enhancement}>{chosen.name} (not available)</option>}
                {enhancements.map((e) => (
                  <option key={e.key} value={e.key} disabled={Boolean(e.reason) && e.key !== unit.enhancement}>
                    {e.name}, {e.reason ?? plural(e.points, 'point')}
                  </option>
                ))}
              </SelectRow>
            )}
          </Card>
          {isCharacter(sheet) && army.detachments.length === 0 && <p className="mt-2 px-4 text-sm text-muted">Choose a detachment to see enhancements.</p>}
        </Section>
      )}

      <Datasheet sheet={sheet} faction={faction} linkTo={(id) => `/army/${army.id}/add/${id}`} />

      {names.length > 1 && (
        <Section title="Loadout" note="For your own notes. It doesn’t change points or get checked.">
          <Card as="details" className="group">
            <summary className="flex min-h-14 list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <span className="block text-accent">Choose weapons carried</span>
                {unit.loadout.length > 0 && <span className="block text-sm text-muted">{unit.loadout.join(', ')}</span>}
              </span>
              <Icon name="chevron" className="size-4 rotate-90 text-muted group-open:-rotate-90" />
            </summary>
            {names.map((name) => (
              <ChoiceRow
                key={name} type="checkbox" title={name} checked={unit.loadout.includes(name)}
                onChange={(e) => edit({ loadout: names.filter((n) => (n === name ? e.target.checked : unit.loadout.includes(n))) })}
              />
            ))}
          </Card>
        </Section>
      )}

      <div className="mt-8 space-y-3">
        <Button onClick={duplicate} disabled={Boolean(blocked)}>{blocked ? `Can’t duplicate: ${blocked.toLowerCase()}` : 'Duplicate unit'}</Button>
        <Button kind="danger" onClick={remove}>Remove unit</Button>
      </div>
    </Screen>
  );
}
