import { useOutletContext } from 'react-router-dom';
import Screen from '../components/Screen.jsx';
import { Card, LinkRow, Section } from '../components/ui.jsx';
import { armyPoints, checkArmy, getSize, usedDp, usedEnhancements } from '../lib/army.js';

function Total({ label, used, limit }) {
  const over = limit !== null && used > limit;
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
      <dt>{label}</dt>
      <dd className="tabular-nums">
        <strong className={`text-xl font-semibold ${over ? 'text-danger' : ''}`}>{used.toLocaleString('en-GB')}</strong>
        {limit !== null && <span className="text-muted"> / {limit.toLocaleString('en-GB')}</span>}
      </dd>
    </div>
  );
}

export default function ArmyChecks() {
  const { army } = useOutletContext();
  const size = getSize(army);
  const found = checkArmy(army);
  const base = `/army/${army.id}`;
  const linkFor = (check) => (check.unit ? `${base}/unit/${check.unit}` : check.page ? `${base}/${check.page}` : null);
  const groups = [
    ['Problems', found.filter((c) => c.level === 'error')],
    ['Still to do', found.filter((c) => c.level === 'todo')],
    ['Check yourself', found.filter((c) => c.level === 'note')],
  ];

  return (
    <Screen title="Checks" back={{ to: base, label: 'Army' }} backOnPhoneOnly>
      <Card as="dl" className="mt-6">
        <Total label="Points" used={armyPoints(army)} limit={size.points} />
        <Total label="Detachment points" used={usedDp(army)} limit={size.dp} />
        <Total label="Enhancements" used={usedEnhancements(army)} limit={size.enhancements} />
      </Card>
      {size.id === 'custom' && <p className="mt-2 px-4 text-sm text-muted">Custom sizes have no official unit or detachment limits, so only points are checked.</p>}

      {found.length === 0 && <p className="mt-8 text-lg font-semibold">No problems found</p>}
      {groups.map(([title, checks]) => checks.length > 0 && (
        <Section key={title} title={title}>
          <Card>
            {checks.map((c) => {
              const to = linkFor(c);
              return to ? <LinkRow key={c.text} to={to} title={c.text} /> : <p key={c.text} className="px-4 py-4">{c.text}</p>;
            })}
          </Card>
        </Section>
      ))}

      <Section title="Not checked">
        <ul className="max-w-prose list-disc space-y-2 pl-5 marker:text-muted">
          <li>Restrictions from your detachment, such as which units it allows</li>
          <li>Which weapons a unit can carry together</li>
          <li>Reserves, which can be up to half your points</li>
        </ul>
      </Section>
    </Screen>
  );
}
