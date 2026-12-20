import { useEffect, useRef } from 'react';
import { AdaptiveProvider, useAdaptive } from './adaptive/AdaptiveProvider.jsx';
import { StoreProvider, useStore } from './store.jsx';
import { Icon } from './ui.jsx';
import { Dashboard } from './dashboard.jsx';
import { Details, Explore, History, Home, Lab, Profile, Rate, Reviews, Watchlist } from './screens.jsx';

const TABS = [
  ['home', 'Home', 'home'],
  ['explore', 'Explore', 'search'],
  ['watchlist', 'Watchlist', 'bookmark'],
  ['history', 'History', 'clock'],
  ['profile', 'Profile', 'user'],
];

const TAB_SCREENS = { home: Home, explore: Explore, watchlist: Watchlist, history: History, profile: Profile };

function Shell() {
  const { contrast, simplified, notice, dismissNotice, revertSimplify, setContrast, setContext } = useAdaptive();
  const { tab, stack, openTab, toast, dismissToast } = useStore();

  const view = stack[stack.length - 1];
  const screen = view ? view.name : tab;
  const mainRef = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    setContext(screen);
  }, [screen, setContext]);

  // Auto / manual high-contrast mode is a single attribute, so every token switches at once.
  useEffect(() => {
    document.documentElement.dataset.contrast = contrast ? 'high' : 'normal';
  }, [contrast]);

  // Move focus to the new screen for keyboard and screen-reader users.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const active = document.activeElement;
    if (active && active.matches && active.matches('input, textarea')) return; // keep a focused search field
    if (mainRef.current) mainRef.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [screen, view && view.id]);

  let content;
  if (view && view.name === 'details') content = <Details key={view.id} id={view.id} />;
  else if (view && view.name === 'reviews') content = <Reviews key={view.id} id={view.id} />;
  else if (view && view.name === 'rate') content = <Rate key={view.id} id={view.id} />;
  else if (view && view.name === 'lab') content = <Lab />;
  else if (view && view.name === 'dashboard') content = <Dashboard />;
  else {
    const Screen = TAB_SCREENS[tab];
    content = <Screen />;
  }

  return (
    <div className="app" data-simplified={simplified ? 'true' : 'false'}>
      <a className="skip-link" href="#main">Skip to main content</a>

      <div role="status" aria-live="polite">
        {notice && (
          <div className="notice">
            <span>{notice.text}</span>
            {notice.kind === 'simplify' && <button type="button" onClick={revertSimplify}>Show everything</button>}
            {notice.kind === 'contrast' && <button type="button" onClick={() => setContrast(false)}>Turn off</button>}
            <button type="button" aria-label="Dismiss message" onClick={dismissNotice}>✕</button>
          </div>
        )}
      </div>

      <main id="main" tabIndex={-1} ref={mainRef}>
        {content}
      </main>

      <div role="status" aria-live="polite">
        {toast && (
          <div className="toast">
            <Icon name="check" size={20} />
            <span>{toast.text}</span>
            {toast.label && (
              <button
                type="button"
                onClick={() => {
                  toast.onClick && toast.onClick();
                  dismissToast();
                }}
              >
                {toast.label}
              </button>
            )}
          </div>
        )}
      </div>

      <nav className="bottom-nav" aria-label="Main">
        {TABS.map(([key, label, icon]) => (
          <button
            key={key}
            type="button"
            aria-current={tab === key ? 'page' : undefined}
            onClick={() => openTab(key)}
          >
            <Icon name={icon} size={22} />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AdaptiveProvider>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </AdaptiveProvider>
  );
}
