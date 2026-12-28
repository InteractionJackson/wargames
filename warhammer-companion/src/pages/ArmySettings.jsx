import { useNavigate, useOutletContext } from 'react-router-dom';
import Screen from '../components/Screen.jsx';
import SizePicker from '../components/SizePicker.jsx';
import { Button, Section, TextField } from '../components/ui.jsx';
import { duplicateArmy, exportText } from '../lib/army.js';
import { useArmies } from '../state/armies.js';

export default function ArmySettings() {
  const { army, update } = useOutletContext();
  const { addArmy, deleteArmy, setToast } = useArmies();
  const navigate = useNavigate();

  async function share() {
    const text = exportText(army);
    try {
      if (navigator.share) await navigator.share({ title: army.name, text });
      else {
        await navigator.clipboard.writeText(text);
        setToast({ text: 'List copied' });
      }
    } catch (error) {
      if (error.name !== 'AbortError') setToast({ text: 'The list couldn’t be shared' });
    }
  }

  function duplicate() {
    const copy = duplicateArmy(army);
    addArmy(copy);
    setToast({ text: `${army.name} duplicated` });
    navigate(`/army/${copy.id}`);
  }

  function remove() {
    deleteArmy(army);
    navigate('/', { replace: true });
  }

  return (
    <Screen title="Edit army" back={{ to: `/army/${army.id}`, label: 'Army' }} backOnPhoneOnly>
      <div className="mt-6">
        <TextField
          key={army.id} label="Name" defaultValue={army.name} maxLength={60}
          onChange={(e) => e.target.value.trim() && update((a) => ({ ...a, name: e.target.value.trim() }))}
          onBlur={(e) => { if (!e.target.value.trim()) e.target.value = army.name; }}
        />
      </div>
      <Section title="Size">
        <SizePicker size={army.size} customPoints={army.customPoints} onChange={(change) => update((a) => ({ ...a, ...change }))} />
      </Section>
      <div className="mt-8 space-y-3">
        <Button onClick={share}>{navigator.share ? 'Share as text' : 'Copy as text'}</Button>
        <Button onClick={duplicate}>Duplicate army</Button>
        <Button kind="danger" onClick={remove}>Delete army</Button>
      </div>
    </Screen>
  );
}
