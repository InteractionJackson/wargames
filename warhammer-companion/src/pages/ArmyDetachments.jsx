import { useOutletContext } from 'react-router-dom';
import Screen from '../components/Screen.jsx';
import { Card, ChoiceRow } from '../components/ui.jsx';
import { getFaction } from '../data/index.js';
import { detachmentBlockedReason, getSize, plural, usedDp } from '../lib/army.js';

export default function ArmyDetachments() {
  const { army, update } = useOutletContext();
  const faction = getFaction(army.faction);
  const size = getSize(army);
  const toggle = (id, on) =>
    update((a) => ({ ...a, detachments: on ? [...a.detachments, id] : a.detachments.filter((d) => d !== id) }));

  return (
    <Screen
      title="Detachments" back={{ to: `/army/${army.id}`, label: 'Army' }} backOnPhoneOnly
      subtitle={size.dp === null ? 'No limit for custom sizes' : `${usedDp(army)} of ${plural(size.dp, 'detachment point')} used`}
    >
      {size.id === 'incursion' && <p className="mt-2 text-muted">You can take one 3-point detachment if it’s your only one.</p>}
      <Card as="fieldset" className="mt-6">
        <legend className="sr-only">Detachments</legend>
        {faction.detachments.map((d) => {
          const on = army.detachments.includes(d.id);
          const reason = detachmentBlockedReason(army, d);
          return (
            <ChoiceRow
              key={d.id} type="checkbox" title={<span className="text-lg font-semibold">{d.name}</span>} checked={on} disabled={Boolean(reason)}
              detail={[plural(d.dp, 'detachment point'), reason].filter(Boolean).join('. ')} onChange={(e) => toggle(d.id, e.target.checked)}
            >
              <span className="mt-1 block text-sm text-muted">{d.enhancements.map((e) => `${e.name} ${e.points}`).join(', ')}</span>
            </ChoiceRow>
          );
        })}
      </Card>
      <p className="mt-3 max-w-prose px-4 text-sm text-muted">
        Some detachments limit which units you can take. The app doesn’t check that, so read yours in your codex or{' '}
        <a className="text-accent" href={faction.source} target="_blank" rel="noreferrer">on GW’s site</a>.
      </p>
    </Screen>
  );
}
