import { useOutletContext, useParams } from 'react-router-dom';
import Datasheet from '../components/Datasheet.jsx';
import Screen from '../components/Screen.jsx';
import { BarLink, PickerRow, Section, SwitchRow } from '../components/ui.jsx';
import { getFaction } from '../data/index.js';
import {
  attachBlockedReason, checkArmy, enhancementOptions, findEnhancement, isCharacter, leadTargets, plural, sheetFor, unitLabel, unitPoints,
} from '../lib/army.js';

/** A unit in play: its role and its stats. What it's made of is changed in EditUnit. */
export default function ArmyUnit() {
  const { army, update } = useOutletContext();
  const { uid } = useParams();
  const back = { to: `/army/${army.id}`, label: 'Army' };
  const unit = army.units.find((u) => u.uid === uid);
  if (!unit) return <Screen title="Unit not found" back={back} />;

  const faction = getFaction(army.faction);
  const sheet = sheetFor(army, unit);
  const supports = sheet.attaches === 'support';
  const enhancements = enhancementOptions(army, unit);
  const chosen = findEnhancement(army, unit.enhancement);
  const targets = leadTargets(army, unit);
  const problems = checkArmy(army).filter((c) => c.unit === uid && c.level === 'error');
  const wargear = sheet.wargear.filter((w) => unit.wargear[w.id]).map((w) => (unit.models === 1 ? w.name : `${unit.wargear[w.id]} × ${w.name}`));
  const edit = (change) => update((a) => ({ ...a, units: a.units.map((u) => (u.uid === uid ? { ...u, ...change } : u)) }));

  return (
    <Screen
      key={uid} title={unitLabel(army, unit)} back={back} backOnPhoneOnly
      subtitle={[plural(unitPoints(army, unit), 'point'), unit.models > 1 && `${unit.models} models`, sheet.chapter ?? sheet.role].filter(Boolean).join(', ')}
      action={<BarLink to={`/army/${army.id}/unit/${uid}/edit`} aria-label="Edit unit">Edit</BarLink>}
    >
      {problems.map((p) => <p key={p.text} className="-mt-3 text-danger">{p.text}</p>)}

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

      {wargear.length + unit.loadout.length > 0 && (
        <Section title="Loadout">
          <ul className="space-y-1 px-4 pt-1 pb-4 font-medium">
            {[...new Set([...wargear, ...unit.loadout])].map((name) => <li key={name}>{name}</li>)}
          </ul>
        </Section>
      )}

      <Datasheet sheet={sheet} faction={faction} linkTo={(id) => `/army/${army.id}/add/${id}`} />
    </Screen>
  );
}
