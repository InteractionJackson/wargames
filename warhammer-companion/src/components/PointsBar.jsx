import { Link } from 'react-router-dom';
import { armyPoints, checkArmy, getSize, plural } from '../lib/army.js';
import Icon from './Icon.jsx';
import { Button } from './ui.jsx';

/** Always-visible total. Tapping it opens everything that needs fixing. */
export default function PointsBar({ army, showAdd, className }) {
  const used = armyPoints(army);
  const limit = getSize(army).points;
  const over = used > limit;
  const problems = checkArmy(army).filter((c) => c.level === 'error').length;

  return (
    <div className={`flex shrink-0 items-center gap-3 border-t border-line bg-surface px-4 py-2 ${className}`}>
      <Link to={`/army/${army.id}/checks`} className="flex min-h-14 min-w-0 flex-1 items-center gap-2">
        <span className="min-w-0">
          <span className="block whitespace-nowrap tabular-nums">
            <strong className="text-xl font-semibold">{used.toLocaleString('en-GB')}</strong>
            <span className="text-muted"> / {limit.toLocaleString('en-GB')}</span>
            <span className="sr-only"> points</span>
          </span>
          <span className={`block text-sm ${over || problems ? 'text-danger' : 'text-muted'}`}>
            {over ? `${plural(used - limit, 'point')} over` : problems ? `${plural(problems, 'problem')} to fix` : `${plural(limit - used, 'point')} left`}
          </span>
        </span>
        <Icon name="chevron" className="size-4 text-muted" />
      </Link>
      {showAdd && (
        <Button to={`/army/${army.id}/add`} kind="primary" className="w-auto! shrink-0 px-5">
          <Icon name="plus" /> Add unit
        </Button>
      )}
    </div>
  );
}
