import { useEffect, useRef } from 'react';
import { ruleUrl } from '../data/rules.js';
import Icon from './Icon.jsx';
import { Button } from './ui.jsx';

export function RuleBody({ rule }) {
  return (
    <>
      <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-muted">
        {rule.points.map((point) => <li key={point}>{point}</li>)}
      </ul>
      <a href={ruleUrl(rule)} target="_blank" rel="noreferrer" className="mt-2 -mb-1 inline-flex min-h-11 items-center gap-1 text-accent">
        Read rule {rule.section} on GW’s site
        <Icon name="external" className="size-4" />
      </a>
    </>
  );
}

/** Slides up from the bottom on phones and sits in the centre on tablets. */
export default function RuleSheet({ rule, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (rule) dialog.current.showModal();
  }, [rule]);

  return (
    <dialog
      ref={dialog} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()} aria-labelledby="rule-title"
      className="mx-auto mt-auto mb-0 max-h-[80dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-surface text-ink backdrop:bg-black/50 md:my-auto md:max-w-lg md:rounded-3xl"
    >
      {rule && (
        <div className="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <h2 id="rule-title">{rule.name}</h2>
          <RuleBody rule={rule} />
          <Button kind="primary" className="mt-6" onClick={() => dialog.current.close()}>Done</Button>
        </div>
      )}
    </dialog>
  );
}
