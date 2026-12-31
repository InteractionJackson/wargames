import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import Sheet from './Sheet.jsx';

const BUTTONS = {
  primary: 'w-full bg-accent text-on-accent active:bg-accent-strong disabled:bg-sunken disabled:text-muted',
  secondary: 'w-full bg-button text-accent-strong disabled:text-muted',
  danger: 'w-full bg-danger-tint text-danger',
};

export function Button({ to, kind = 'secondary', className = '', ...props }) {
  const styles = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-3 text-center font-bold ${BUTTONS[kind]} ${className}`;
  return to ? <Link to={to} className={styles} {...props} /> : <button type="button" className={styles} {...props} />;
}

/** Text link for the top bar. */
export function BarLink({ to, className = '', children, ...props }) {
  const styles = `inline-flex min-h-12 items-center gap-1 text-lg font-semibold text-accent ${className}`;
  return to ? <Link to={to} className={styles} {...props}>{children}</Link> : <button type="button" className={styles} {...props}>{children}</button>;
}

/** Icon button for the top bar. The tappable area is larger than the shape. */
export function BarIconLink({ to, icon, label }) {
  return (
    <Link to={to} aria-label={label} className="group -mr-1.5 grid size-11 place-items-center rounded-2xl text-accent">
      <span className="grid size-8 place-items-center rounded-xl bg-sunken group-active:bg-tint"><Icon name={icon} className="size-6" /></span>
    </Link>
  );
}

const CARD = 'overflow-hidden rounded-2xl bg-surface';
const DIVIDED = 'divide-y-2 divide-line';

/** A white card with its title inside. `divided` draws lines between rows that are several lines tall. */
export function Section({ title, action, note, divided, children }) {
  return (
    <section>
      <div className={CARD}>
        <header className="flex min-h-8 items-end gap-2 px-4 pt-2 pb-1">
          <h2 className="flex min-h-4.5 flex-1 items-center">{title}</h2>
          {action && (
            <Link to={action.to} aria-label={action.label} className="relative flex min-h-4.5 items-center text-sm leading-none font-semibold text-accent after:absolute after:-inset-x-4 after:-inset-y-3.5">
              {action.text}
            </Link>
          )}
        </header>
        <div className={divided ? DIVIDED : ''}>{children}</div>
      </div>
      {note && <p className="mt-2 px-4 text-sm text-muted">{note}</p>}
    </section>
  );
}

/** A white card without a title. */
export function Card({ as: Tag = 'div', className = '', ...props }) {
  return <Tag className={`${CARD} ${DIVIDED} ${className}`} {...props} />;
}

const ROW = 'flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left';
const FOCUS = 'has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent';

function RowText({ title, detail, disabled, children }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className={`font-medium ${disabled ? 'text-muted' : ''}`}>{title}</span>
      {detail && <span className="text-muted first-letter:uppercase">{detail}</span>}
      {children}
    </span>
  );
}

/** A row that opens something. The coloured chevron is what marks it as tappable. */
export function LinkRow({ to, title, detail, value, problem, todo, current }) {
  return (
    <Link to={to} aria-current={current ? 'true' : undefined} className={`${ROW} -outline-offset-2 active:bg-tint ${current ? 'md:bg-tint' : ''}`}>
      <RowText title={title} detail={detail}>
        {problem && <span className="text-danger">{problem}</span>}
        {todo && <span className="font-semibold">{todo}</span>}
      </RowText>
      {value != null && <span className="font-medium tabular-nums">{value}</span>}
      <Icon name="chevron" className="size-6 text-accent" />
    </Link>
  );
}

/**
 * A radio button or checkbox. The outline when off isn't in Figma: the grey fill there
 * is almost the same as the card, so an empty control couldn't be seen.
 */
export function ChoiceRow({ type = 'radio', title, detail, value, disabled, children, ...input }) {
  const radio = type === 'radio';
  return (
    <label className={`${ROW} ${FOCUS} ${disabled ? 'cursor-default!' : 'active:bg-tint'}`}>
      <RowText title={title} detail={detail} disabled={disabled}>{children}</RowText>
      {value != null && <span className={`font-medium tabular-nums ${disabled ? 'text-muted' : ''}`}>{value}</span>}
      <input type={type} disabled={disabled} className="peer sr-only" {...input} />
      <span className={`grid size-6 shrink-0 place-items-center border-[1.5px] border-faint bg-canvas text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-disabled:border-sunken ${radio ? 'rounded-full' : 'rounded-lg'}`}>
        {radio ? <span className="size-2.5 rounded-full bg-current" /> : <Icon name="check" className="size-4" />}
      </span>
    </label>
  );
}

export function SwitchRow({ title, detail, checked, onChange, disabled }) {
  return (
    <label className={`${ROW} ${FOCUS}`}>
      <RowText title={title} detail={detail} />
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="h-7 w-16 shrink-0 rounded-full bg-faint p-0.5 transition-colors peer-checked:bg-accent peer-checked:*:translate-x-5.25">
        <span className="block h-6 w-9.75 rounded-full bg-white transition-transform" />
      </span>
    </label>
  );
}

export function StepperRow({ title, detail, value, max, onChange }) {
  const button = 'group -mx-1.5 grid size-11 place-items-center text-accent-strong disabled:text-faint';
  const circle = 'grid size-8 place-items-center rounded-full bg-tint group-disabled:bg-canvas';
  return (
    <div className={ROW}>
      <RowText title={title} detail={detail} />
      <button type="button" className={button} disabled={value <= 0} onClick={() => onChange(value - 1)} aria-label={`One less ${title}`}>
        <span className={circle}><Icon name="minus" className="size-6" /></span>
      </button>
      <output className="w-6 text-center font-medium tabular-nums">{value}</output>
      <button type="button" className={button} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`One more ${title}`}>
        <span className={circle}><Icon name="plus" className="size-6" /></span>
      </button>
    </div>
  );
}

/** Shows the current choice and opens a sheet to change it. Nothing changes until Save. */
export function PickerRow({ label, sheetTitle = label, value, none, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const all = [{ value: null, title: none }, ...options];
  const chosen = options.find((o) => o.value === value);

  function start() {
    setDraft(value);
    setOpen(true);
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={start} className={`${ROW} -outline-offset-2 active:bg-tint`}>
        <span className="shrink-0 font-medium">{label}</span>
        <span className={`min-w-0 flex-1 text-right font-medium ${chosen ? '' : 'text-faint'}`}>{chosen?.title ?? none}</span>
        <Icon name="chevron" className="size-6 text-accent" />
      </button>
      <Sheet
        open={open} title={sheetTitle} onClose={() => setOpen(false)}
        footer={<Button kind="primary" type="submit" onClick={() => onChange(draft)}>Save</Button>}
      >
        <fieldset className="px-2">
          <legend className="sr-only">{sheetTitle}</legend>
          {all.map((o) => (
            <ChoiceRow
              key={o.value ?? ''} name={`picker-${label}`} title={o.title} detail={o.detail} value={o.price} disabled={o.disabled}
              checked={draft === o.value} onChange={() => setDraft(o.value)}
            />
          ))}
        </fieldset>
      </Sheet>
    </>
  );
}

const INPUT = 'w-full rounded-xl border border-stroke bg-surface text-base outline-none placeholder:text-faint focus:border-accent focus:ring-1 focus:ring-accent';

export function TextField({ label, ...props }) {
  return (
    <label className="group block">
      <span className="flex min-h-6.5 items-center px-2 py-1 text-sm leading-none font-semibold text-muted group-focus-within:text-accent">{label}</span>
      <input className={`h-11.75 px-4 ${INPUT}`} {...props} />
    </label>
  );
}

export function SearchField({ value, onChange, label }) {
  function type(event) {
    onChange(event.target.value);
    event.target.closest('.overflow-y-auto')?.scrollTo(0, 0); // Show the best matches first.
  }

  return (
    <div className="sticky -top-4 z-1 -my-2 bg-canvas py-2">
      <Icon name="search" className="pointer-events-none absolute top-5.25 left-4 size-5 text-muted" />
      <input
        type="search" value={value} onChange={type} aria-label={label} placeholder={label} autoComplete="off" enterKeyHint="search"
        className={`h-11.75 appearance-none pr-12 pl-11 [&::-webkit-search-cancel-button]:hidden ${INPUT}`}
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute top-2.5 right-0.5 grid size-11 place-items-center text-accent">
          <Icon name="close" className="size-5" />
        </button>
      )}
    </div>
  );
}

/** A small label such as a weapon ability. It's blue only when tapping it explains the rule. */
export function Tag({ onClick, children }) {
  const styles = 'inline-flex min-h-6 items-center rounded px-2 py-1 text-left text-xs leading-[1.3] font-bold uppercase';
  return onClick ? (
    <button type="button" onClick={onClick} className={`${styles} relative bg-tint text-accent-strong after:absolute after:-inset-x-0.75 after:-inset-y-2.5`}>{children}</button>
  ) : (
    <span className={`${styles} bg-sunken text-ink`}>{children}</span>
  );
}
