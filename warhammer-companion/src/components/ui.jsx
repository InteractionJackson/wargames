import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

const BUTTONS = {
  primary: 'w-full px-4 bg-accent text-white dark:text-black disabled:bg-sunken disabled:text-muted dark:disabled:text-muted',
  secondary: 'w-full px-4 bg-surface text-accent disabled:text-muted',
  danger: 'w-full px-4 bg-surface text-danger',
  plain: 'min-w-11 justify-end! text-accent',
};

export function Button({ to, kind = 'secondary', className = '', ...props }) {
  const styles = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl text-base font-semibold ${BUTTONS[kind]} ${className}`;
  return to ? <Link to={to} className={styles} {...props} /> : <button type="button" className={styles} {...props} />;
}

export function Section({ title, note, children }) {
  return (
    <section className="mt-8">
      {title && <h2 className="mb-3">{title}</h2>}
      {children}
      {note && <p className="mt-2 px-4 text-sm text-muted">{note}</p>}
    </section>
  );
}

export function Card({ as: Tag = 'div', className = '', ...props }) {
  return <Tag className={`divide-y divide-line overflow-hidden rounded-2xl bg-surface ${className}`} {...props} />;
}

const ROW = 'flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left';

/** A row that opens something. The chevron is what marks it as tappable. */
export function LinkRow({ to, title, detail, value, problem, todo, current, large }) {
  return (
    <Link to={to} aria-current={current ? 'true' : undefined} className={`${ROW} -outline-offset-2 active:bg-sunken ${current ? 'md:bg-sunken' : ''}`}>
      <span className="min-w-0 flex-1">
        <span className={`block ${large ? 'text-lg font-semibold' : 'text-base'}`}>{title}</span>
        {detail && <span className="block text-sm text-muted">{detail}</span>}
        {problem && <span className="block text-sm text-danger">{problem}</span>}
        {todo && <span className="block text-sm font-semibold">{todo}</span>}
      </span>
      {value != null && <span className="font-semibold tabular-nums">{value}</span>}
      <Icon name="chevron" className="size-4 text-muted" />
    </Link>
  );
}

export function ChoiceRow({ type = 'radio', title, detail, value, disabled, children, ...input }) {
  return (
    <label className={`${ROW} has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent ${disabled ? 'cursor-default!' : 'active:bg-sunken'}`}>
      <span className="min-w-0 flex-1">
        <span className={`block ${disabled ? 'text-muted' : ''}`}>{title}</span>
        {detail && <span className="block text-sm text-muted">{detail}</span>}
        {children}
      </span>
      {value != null && <span className={`font-semibold tabular-nums ${disabled ? 'text-muted' : ''}`}>{value}</span>}
      <input type={type} disabled={disabled} className="peer sr-only" {...input} />
      <span className={`grid size-6 shrink-0 place-items-center border-2 border-neutral-400 text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-white peer-disabled:border-line dark:border-neutral-500 dark:peer-checked:text-black ${type === 'radio' ? 'rounded-full' : 'rounded-md'}`}>
        <Icon name="check" className="size-4" />
      </span>
    </label>
  );
}

export function SwitchRow({ title, detail, checked, onChange, disabled }) {
  return (
    <label className={`${ROW} has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent`}>
      <span className="min-w-0 flex-1">
        <span className="block">{title}</span>
        {detail && <span className="block text-sm text-muted">{detail}</span>}
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="h-8 w-13 shrink-0 rounded-full bg-neutral-400 p-0.5 transition-colors peer-checked:bg-accent peer-checked:*:translate-x-5 dark:bg-neutral-600">
        <span className="block size-7 rounded-full bg-white transition-transform" />
      </span>
    </label>
  );
}

export function StepperRow({ title, detail, value, max, onChange }) {
  const button = 'grid size-11 place-items-center rounded-full bg-canvas text-accent disabled:text-muted disabled:opacity-50';
  return (
    <div className={ROW}>
      <div className="min-w-0 flex-1">
        <p>{title}</p>
        <p className="text-sm text-muted">{detail}</p>
      </div>
      <button type="button" className={button} disabled={value <= 0} onClick={() => onChange(value - 1)} aria-label={`One less ${title}`}>
        <Icon name="minus" />
      </button>
      <output className="w-6 text-center text-lg font-semibold tabular-nums">{value}</output>
      <button type="button" className={button} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`One more ${title}`}>
        <Icon name="plus" />
      </button>
    </div>
  );
}

export function SelectRow({ label, value, onChange, children }) {
  return (
    <label className="block px-4 py-3 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent">
      <span className="block text-sm text-muted">{label}</span>
      <span className="relative block text-accent">
        <select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} className="min-h-11 w-full appearance-none truncate bg-surface pr-8 text-base outline-none">
          {children}
        </select>
        <Icon name="chevron" className="pointer-events-none absolute top-3.5 right-0 size-4 rotate-90" />
      </span>
    </label>
  );
}

export function TextField({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-muted">{label}</span>
      <input className="min-h-12 w-full rounded-xl border border-neutral-400 bg-surface px-4 text-base placeholder:text-muted dark:border-neutral-600" {...props} />
    </label>
  );
}

export function SearchField({ value, onChange, label }) {
  function type(event) {
    onChange(event.target.value);
    event.target.closest('.overflow-y-auto')?.scrollTo(0, 0); // Show the best matches first.
  }

  return (
    <div className="sticky -top-2 z-1 mt-2 bg-canvas py-2">
      <Icon name="search" className="pointer-events-none absolute top-5.5 left-3.5 size-5 text-muted" />
      <input
        type="search" value={value} onChange={type} aria-label={label} placeholder={label} autoComplete="off" enterKeyHint="search"
        className="min-h-12 w-full appearance-none rounded-xl bg-sunken pr-12 pl-11 text-base placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute top-2.5 right-0.5 grid size-11 place-items-center text-accent">
          <Icon name="close" className="size-4" />
        </button>
      )}
    </div>
  );
}
