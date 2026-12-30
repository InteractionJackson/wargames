import { Link } from 'react-router-dom';
import { armyPoints, checkArmy, getSize, plural } from '../lib/army.js';
import Icon from './Icon.jsx';
import { Button } from './ui.jsx';

/** The running total, floating over the list. Tapping it opens everything that needs fixing. */
export default function PointsBar({ army, showAdd }) {
  const used = armyPoints(army);
  const limit = getSize(army).points;
  const over = used > limit;
  const problems = checkArmy(army).filter((c) => c.level === 'error').length;

  return (
    <div className="flex gap-3">
      <Link to={`/army/${army.id}/checks`} className="floating relative flex min-h-16 min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-2xl px-4 py-2.5">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium whitespace-nowrap tabular-nums">
            {used.toLocaleString('en-GB')} / {limit.toLocaleString('en-GB')}
            <span className="sr-only"> points</span>
          </span>
          <span className={`text-sm ${over || problems ? 'text-danger' : 'text-muted'}`}>
            {over ? `${plural(used - limit, 'point')} over` : problems ? `${plural(problems, 'problem')} to fix` : `${plural(limit - used, 'point')} left`}
          </span>
        </span>
        <Icon name="chevron" className="size-6 text-accent" />
        <span
          aria-hidden="true" style={{ width: `${limit ? Math.min(100, (used / limit) * 100) : 0}%` }}
          className={`absolute bottom-0 left-0 h-0.5 transition-[width] ${over ? 'bg-danger' : 'bg-brand'}`}
        />
      </Link>
      {showAdd && (
        <Button to={`/army/${army.id}/add`} kind="primary" className="w-auto! shrink-0 rounded-2xl! shadow-lg shadow-ink/10">
          <Icon name="plus" className="size-6" /> Add unit
        </Button>
      )}
    </div>
  );
}
