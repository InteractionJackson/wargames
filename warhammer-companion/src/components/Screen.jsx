import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

/**
 * One scrolling pane: top bar, large title, content and an optional docked footer.
 * The title moves into the top bar once the large one scrolls away.
 */
export default function Screen({ title, subtitle, back, backOnPhoneOnly, action, footer, children }) {
  const heading = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(heading.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex h-full min-w-0 flex-col">
      <header className="flex min-h-12 shrink-0 items-center gap-3 px-4 pt-[env(safe-area-inset-top)] md:px-6">
        <div className="min-w-0 flex-1">
          {back && (
            <Link to={back.to} className={`-ml-2 inline-flex min-h-12 max-w-full items-center gap-1 pr-2 text-accent ${backOnPhoneOnly ? 'md:hidden' : ''}`}>
              <Icon name="back" />
              <span className={`truncate ${scrolled ? 'max-lg:sr-only' : ''}`}>{back.label}</span>
            </Link>
          )}
        </div>
        <p aria-hidden="true" className={`min-w-0 truncate font-semibold ${scrolled ? '' : 'invisible w-0'}`}>{title}</p>
        <div className="flex flex-1 justify-end">{action}</div>
      </header>
      <div role="region" aria-label={title} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-8 -outline-offset-2 md:px-6">
        <div className="mx-auto max-w-2xl">
          <h1 ref={heading}>{title}</h1>
          {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
          {children}
        </div>
      </div>
      {footer && (
        <div className="shrink-0 border-t border-line px-4 py-3 md:px-6">
          <div className="mx-auto max-w-2xl">{footer}</div>
        </div>
      )}
    </div>
  );
}
