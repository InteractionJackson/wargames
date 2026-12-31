import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Screen from '../components/Screen.jsx';
import { BarIconLink, Card, LinkRow } from '../components/ui.jsx';
import { FACTIONS, getFaction } from '../data/index.js';
import { armyPoints, getSize, plural } from '../lib/army.js';
import { useArmies } from '../state/armies.js';

const FACTION_ICONS = { 'space-marines': 'skull', orks: 'ork' };

export default function Armies() {
  const { armies } = useArmies();

  const add = <BarIconLink to="/new" icon="plus" label="New army" />;

  if (armies.length === 0) {
    return (
      <Screen title="Armies" action={add}>
        <section className="rounded-2xl bg-well p-4">
          <h2 className="flex min-h-6.5 items-center px-2">Create your first army</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {FACTIONS.map((f) => (
              <Link key={f.id} to={`/new?faction=${f.id}`} className="flex flex-col items-start gap-3 rounded-2xl bg-surface p-4 active:bg-tint">
                <span className="rounded-2xl bg-well p-2 text-muted"><Icon name={FACTION_ICONS[f.id]} className="block! size-8" /></span>
                <span className="text-lg font-semibold tracking-[-0.5px]">{f.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </Screen>
    );
  }

  return (
    <Screen title="Armies" action={add}>
      <Card>
        {armies.map((army) => {
          const used = armyPoints(army);
          const limit = getSize(army).points;
          return (
            <LinkRow
              key={army.id} to={`/army/${army.id}`} title={army.name}
              detail={`${getFaction(army.faction).name}, ${used.toLocaleString('en-GB')} of ${limit.toLocaleString('en-GB')} points`}
              problem={used > limit ? `${plural(used - limit, 'point')} over` : null}
            />
          );
        })}
      </Card>
      <p className="-mt-2 px-4 text-sm text-muted">Points from Games Workshop’s field manual, {FACTIONS[0].version}.</p>
    </Screen>
  );
}
