import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

/**
 * Slides up from the bottom on phones, where it can be dragged down to close.
 * Sits in the centre on tablets. A submit button in `footer` closes the sheet.
 */
export default function Sheet({ open, title, onClose, footer, children }) {
  const dialog = useRef(null);
  const drag = useRef(null);
  const close = () => dialog.current.close();

  useEffect(() => {
    if (open) dialog.current.showModal();
  }, [open]);

  function onPointerDown(event) {
    if (window.matchMedia('(width < 48rem)').matches) drag.current = { from: event.clientY, by: 0 };
  }

  function onPointerMove(event) {
    if (!drag.current) return;
    drag.current.by = Math.max(0, event.clientY - drag.current.from);
    if (drag.current.by < 5) return; // Let taps on Close through.
    event.currentTarget.setPointerCapture(event.pointerId);
    dialog.current.style.translate = `0 ${drag.current.by}px`;
  }

  function onPointerEnd(event) {
    const far = event.type === 'pointerup' && drag.current?.by > 100;
    drag.current = null;
    dialog.current.style.translate = '';
    if (far) close();
  }

  return (
    <dialog
      ref={dialog} onClose={onClose} onClick={(e) => e.target === dialog.current && close()} aria-label={title}
      className="mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-none flex-col overflow-hidden rounded-t-4xl bg-surface text-ink shadow-2xl backdrop:bg-[#072232]/50 open:flex md:my-auto md:max-w-lg md:rounded-4xl dark:backdrop:bg-black/60"
    >
      {open && (
        <>
          <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} className="shrink-0 touch-none">
            <div className="flex h-2.5 items-end justify-center md:invisible"><div className="h-1 w-15 rounded-full bg-faint/50" /></div>
            <div className="flex min-h-14 items-center gap-3 px-4">
              <div className="flex-1">
                <button type="button" onClick={close} className="inline-flex min-h-12 items-center gap-1 text-lg font-semibold text-accent">
                  <Icon name="close" className="size-6" /> Close
                </button>
              </div>
              <p className="min-w-0 text-center text-lg font-semibold">{title}</p>
              <div className="flex-1" />
            </div>
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
          <form method="dialog" className={`shrink-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${footer ? 'pt-4' : ''}`}>{footer}</form>
        </>
      )}
    </dialog>
  );
}
