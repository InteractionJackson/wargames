import { useEffect } from 'react';
import { useArmies } from '../state/armies.js';
import Icon from './Icon.jsx';

export default function Toast() {
  const { toast, setToast } = useArmies();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 10000);
    return () => clearTimeout(timer);
  }, [toast, setToast]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(9.75rem+env(safe-area-inset-bottom))] z-10 flex justify-center md:right-6 md:bottom-6 md:left-auto md:w-80">
      {toast && (
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-2xl bg-[#072232] py-1 pr-1 pl-4 text-white shadow-lg dark:bg-[#f6f9fb] dark:text-[#072232]">
          <p className="flex-1 py-2">{toast.text}</p>
          {toast.undo && (
            <button type="button" className="min-h-11 px-3 font-semibold text-[#7bd2f2] dark:text-[#007a99]" onClick={() => { toast.undo(); setToast(null); }}>
              Undo
            </button>
          )}
          <button type="button" aria-label="Dismiss" className="grid size-11 place-items-center" onClick={() => setToast(null)}>
            <Icon name="close" className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}
