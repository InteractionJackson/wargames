import Screen from '../components/Screen.jsx';
import { Button, Card, LinkRow } from '../components/ui.jsx';
import { FACTIONS, getFaction } from '../data/index.js';
import { armyPoints, getSize, plural } from '../lib/army.js';
import { useArmies } from '../state/armies.js';

export default function Armies() {
  const { armies } = useArmies();
  return (
    <Screen title="Armies" footer={<Button to="/new" kind="primary">New army</Button>}>
      <div className="mt-6">
        {armies.length === 0 ? (
          <p className="text-muted">Create an army to start adding units. It’s saved on this device.</p>
        ) : (
          <Card>
            {armies.map((army) => {
              const used = armyPoints(army);
              const limit = getSize(army).points;
              return (
                <LinkRow
                  key={army.id} large to={`/army/${army.id}`} title={army.name}
                  detail={`${getFaction(army.faction).name}, ${used.toLocaleString('en-GB')} of ${limit.toLocaleString('en-GB')} points`}
                  problem={used > limit ? `${plural(used - limit, 'point')} over` : null}
                />
              );
            })}
          </Card>
        )}
        <p className="mt-4 px-4 text-sm text-muted">Points from Games Workshop’s field manual, {FACTIONS[0].version}.</p>
      </div>
    </Screen>
  );
}
