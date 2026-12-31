import Screen from '../components/Screen.jsx';
import { BarLink, Button, Card, LinkRow } from '../components/ui.jsx';
import { FACTIONS, getFaction } from '../data/index.js';
import { armyPoints, getSize, plural } from '../lib/army.js';
import { useArmies } from '../state/armies.js';

export default function Armies() {
  const { armies } = useArmies();

  if (armies.length === 0) {
    return (
      <Screen title="Armies">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 pointer-events-none">
          <Button to="/new" kind="primary" className="pointer-events-auto w-auto! px-6!">Create your first army</Button>
          <p className="text-sm text-muted">Armies are saved on this device.</p>
        </div>
      </Screen>
    );
  }

  return (
    <Screen title="Armies" action={<BarLink to="/new">New army</BarLink>}>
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
