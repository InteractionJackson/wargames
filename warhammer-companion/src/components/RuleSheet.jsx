import { ruleUrl } from '../data/rules.js';
import Icon from './Icon.jsx';
import Sheet from './Sheet.jsx';

export function RuleBody({ rule }) {
  return (
    <>
      <ul className="mt-2 list-disc space-y-2 pl-5 leading-normal marker:text-faint">
        {rule.points.map((point) => <li key={point}>{point}</li>)}
      </ul>
      <a href={ruleUrl(rule)} target="_blank" rel="noreferrer" className="mt-2 -mb-1 inline-flex min-h-11 items-center gap-1 font-medium text-accent">
        Read rule {rule.section} on GW’s site
        <Icon name="external" className="size-4" />
      </a>
    </>
  );
}

export default function RuleSheet({ rule, onClose }) {
  return (
    <Sheet open={Boolean(rule)} title={rule?.name} onClose={onClose}>
      {rule && <div className="px-6 pb-2"><RuleBody rule={rule} /></div>}
    </Sheet>
  );
}
