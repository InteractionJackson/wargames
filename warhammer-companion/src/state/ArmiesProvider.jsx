import { useCallback, useEffect, useMemo, useState } from 'react';
import { repairArmy } from '../lib/army.js';
import { ArmiesContext } from './armies.js';

const KEY = 'wargames.armies.v1';

function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    const saved = JSON.parse(raw ?? '[]');
    const repaired = saved.map(repairArmy).filter(Boolean);
    const changed = repaired.filter((r) => r.lost.length > 0).map((r) => r.army.name);
    if (repaired.length < saved.length || changed.length > 0) backUp(raw);
    return {
      armies: repaired.map((r) => r.army),
      message: changed.length > 0 ? `Units no longer in GW’s points were removed from ${changed.join(', ')}` : null,
    };
  } catch {
    backUp(raw);
    return { armies: [], message: 'Your saved armies couldn’t be read' };
  }
}

/** Keeps the original, because the next save would replace it. */
function backUp(raw) {
  try {
    if (raw) localStorage.setItem(`${KEY}.backup`, raw);
  } catch {
    // Storage is full or blocked, so there is nowhere to keep it.
  }
}

export default function ArmiesProvider({ children }) {
  const [initial] = useState(load);
  const [armies, setArmies] = useState(initial.armies);
  const [toast, setToast] = useState(initial.message ? { text: initial.message } : null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(armies));
    } catch {
      setTimeout(() => setToast({ text: 'Changes can’t be saved on this device' }));
    }
  }, [armies]);

  // Keep a second open tab from overwriting this one with older data.
  useEffect(() => {
    const sync = (event) => event.key === KEY && setArmies(load().armies);
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const updateArmy = useCallback(
    (id, change) => setArmies((all) => all.map((a) => (a.id === id ? change(a) : a))),
    [],
  );
  const addArmy = useCallback((army) => setArmies((all) => [army, ...all]), []);
  const deleteArmy = useCallback(
    (army) => {
      const index = armies.findIndex((a) => a.id === army.id);
      setArmies((all) => all.filter((a) => a.id !== army.id));
      setToast({ text: `${army.name} deleted`, undo: () => setArmies((all) => all.toSpliced(index, 0, army)) });
    },
    [armies],
  );

  const value = useMemo(
    () => ({ armies, updateArmy, addArmy, deleteArmy, toast, setToast }),
    [armies, updateArmy, addArmy, deleteArmy, toast],
  );
  return <ArmiesContext value={value}>{children}</ArmiesContext>;
}
