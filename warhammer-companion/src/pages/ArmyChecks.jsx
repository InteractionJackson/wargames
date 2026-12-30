import { useOutletContext } from 'react-router-dom';
import Screen from '../components/Screen.jsx';
import { Card, LinkRow, Section } from '../components/ui.jsx';
import { armyPoints, checkArmy, getSize, usedDp, usedEnhancements } from '../lib/army.js';

function Total({ label, used, limit }) {
  const over = limit !== null && used > limit;
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
      <dt className="font-medium">{label}</dt>
      <dd className="font-medium tabular-nums">
        <span className={over ? 'text-danger' : ''}>{used.toLocaleString('en-GB')}</span>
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
      <Card as="dl">
        <Total label="Points" used={armyPoints(army)} limit={size.points} />
        <Total label="Detachment points" used={usedDp(army)} limit={size.dp} />
        <Total label="Enhancements" used={usedEnhancements(army)} limit={size.enhancements} />
      </Card>
      {size.id === 'custom' && <p className="-mt-2 px-4 text-sm text-muted">Custom sizes have no official unit or detachment limits, so only points are checked.</p>}

      {found.length === 0 && <p className="px-4 py-2 text-lg font-semibold">No problems found</p>}
      {groups.map(([title, checks]) => checks.length > 0 && (
        <Section key={title} title={title}>
          {checks.map((c) => {
            const to = linkFor(c);
            return to ? <LinkRow key={c.text} to={to} title={c.text} /> : <p key={c.text} className="px-4 py-3 font-medium">{c.text}</p>;
          })}
        </Section>
      ))}

      <Section title="Not checked">
        <ul className="list-disc space-y-2 pt-1 pr-4 pb-4 pl-9 marker:text-faint">
          <li>Restrictions from your detachment, such as which units it allows</li>
          <li>Which weapons a unit can carry together</li>
          <li>Reserves, which can be up to half your points</li>
        </ul>
      </Section>
    </Screen>
  );
}
