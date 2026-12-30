import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { BarLink } from './ui.jsx';

/**
 * One scrolling pane: top bar, large title, content, and either a footer button or a `dock` that floats
 * over the content. The title moves into the top bar once the large one scrolls away.
 * --tabs is the height of the floating tab bar, set by App when it's showing.
 */
export default function Screen({ title, subtitle, back, backOnPhoneOnly, closes, action, footer, dock, children }) {
  const heading = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(heading.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative flex h-full min-w-0 flex-col">
      <header className="shrink-0 pt-[env(safe-area-inset-top)]">
        <div className="flex min-h-14 items-center gap-3 px-4 md:px-6">
          <div className="flex-1">
            {back && (
              <BarLink to={back.to} aria-label={`${closes ? 'Close, back to' : 'Back to'} ${back.label}`} className={backOnPhoneOnly ? 'md:hidden' : ''}>
                <Icon name={closes ? 'close' : 'back'} className="size-6" />
                {closes ? 'Close' : 'Back'}
              </BarLink>
            )}
          </div>
          <p aria-hidden="true" className={`min-w-0 truncate text-lg font-semibold ${scrolled ? '' : 'invisible w-0'}`}>{title}</p>
          <div className="flex flex-1 justify-end">{action}</div>
        </div>
      </header>
      <div
        role="region" aria-label={title} tabIndex={0}
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 -outline-offset-2 md:px-6 ${footer ? 'pb-4' : dock ? 'pb-[calc(7rem+env(safe-area-inset-bottom))]' : 'pb-[calc(2rem+var(--tabs,0px)+env(safe-area-inset-bottom))]'}`}
      >
        <div className="mx-auto max-w-2xl">
          <h1 ref={heading}>{title}</h1>
          {subtitle && <p className="mt-2 text-lg font-medium text-muted">{subtitle}</p>}
          <div className="mt-8 flex flex-col gap-4">{children}</div>
        </div>
      </div>
      {footer && (
        <div className="shrink-0 px-4 pt-4 pb-[calc(max(1rem,env(safe-area-inset-bottom))+var(--tabs,0px))] md:px-6">
          <div className="mx-auto max-w-2xl">{footer}</div>
        </div>
      )}
      {dock && <div className="absolute inset-x-4 md:inset-x-6 bottom-[max(1rem,env(safe-area-inset-bottom))]">{dock}</div>}
    </div>
  );
}
