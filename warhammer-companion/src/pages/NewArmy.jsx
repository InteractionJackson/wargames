import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '../components/Screen.jsx';
import SizePicker from '../components/SizePicker.jsx';
import { Button, Card, ChoiceRow, Section, TextField } from '../components/ui.jsx';
import { FACTIONS, getFaction } from '../data/index.js';
import { createArmy } from '../lib/army.js';
import { useArmies } from '../state/armies.js';

export default function NewArmy() {
  const { addArmy } = useArmies();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', faction: FACTIONS[0].id, size: 'strike-force', customPoints: 3000 });
  const set = (change) => setForm((f) => ({ ...f, ...change }));
  const fallback = `${getFaction(form.faction).name} army`;
  const invalid = form.size === 'custom' && !form.customPoints;

  function create(event) {
    event.preventDefault();
    const army = createArmy({ ...form, name: form.name.trim() || fallback });
    addArmy(army);
    navigate(`/army/${army.id}`, { replace: true });
  }

  return (
    <Screen
      title="New army" back={{ to: '/', label: 'Armies' }}
      footer={<Button kind="primary" type="submit" form="new-army" disabled={invalid}>{invalid ? 'Enter a points limit' : 'Create army'}</Button>}
    >
      <form id="new-army" onSubmit={create}>
        <div className="mt-6">
          <TextField label="Name" value={form.name} placeholder={fallback} maxLength={60} onChange={(e) => set({ name: e.target.value })} />
        </div>
        <Section title="Faction">
          <Card as="fieldset">
            <legend className="sr-only">Faction</legend>
            {FACTIONS.map((f) => (
              <ChoiceRow key={f.id} name="faction" title={f.name} checked={form.faction === f.id} onChange={() => set({ faction: f.id })} />
            ))}
          </Card>
        </Section>
        <Section title="Size">
          <SizePicker size={form.size} customPoints={form.customPoints} onChange={set} />
        </Section>
      </form>
    </Screen>
  );
}
