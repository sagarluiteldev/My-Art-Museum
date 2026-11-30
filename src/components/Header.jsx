import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CURRENCIES } from '../data/museumData';
import { useGallery } from '../context/GalleryContext';
import { TransitionLink } from './PageTransition';

const HELP_ROWS = [
  { label: 'ORDERS & DELIVERY', detail: 'Dispatched worldwide within 3–5 studio days in archival flat or tube packaging.' },
  { label: 'RETURNS & DAMAGE', detail: '30-day studio returns. Damaged deliveries are replaced immediately at no cost.' },
  { label: 'PRINTS & FRAMING', detail: 'Archival pigment inks on 200gsm–310gsm cotton papers, unframed or custom wood frames.' },
  { label: 'ARTIST INQUIRIES', detail: 'For commissions, bespoke sizes, and gallery previews email hello@sagargallery.com.' },
];

export default function Header() {
  const location = useLocation();
  const {
    theme,
    toggleTheme,
    currency,
    setCurrency,
    bagCount,
    setIsBagOpen,
    setIsSearchOpen,
    savedSlugs,
    setIsSavedOpen,
  } = useGallery();

  const [helpOpen, setHelpOpen] = useState(false);
  const [activeHelpTopic, setActiveHelpTopic] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const helpRef = useRef(null);

  const isIndex = location.pathname === '/' || location.pathname === '/museum';
  const isShop = location.pathname.startsWith('/shop');
  const isInfo = location.pathname === '/gallery';

  useEffect(() => {
    setHelpOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const onDocClick = (event) => {
      if (helpRef.current && !helpRef.current.contains(event.target)) {
        setHelpOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setHelpOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <>
      <header className="sg-header" data-ui-lock>
        <div className="sg-header-left">
          <TransitionLink to="/" className="sg-logo" aria-label="Sagar Gallery home">
            <svg width="36" height="30" viewBox="0 0 40 34" fill="none" aria-hidden="true">
              <path
                d="M5 4L14 2L20 7L26 2L35 4L38 15L33 29L20 32L7 29L2 15L5 4Z"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <circle cx="13.5" cy="14" r="2.1" fill="currentColor" />
              <circle cx="26.5" cy="14" r="2.1" fill="currentColor" />
              <path
                d="M13 22.5C15.5 24.5 24.5 24.5 27 22.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </TransitionLink>

          <nav className="sg-nav-links" aria-label="Primary">
            <TransitionLink
              to="/"
              className="sg-nav-link"
              aria-current={isIndex ? 'page' : undefined}
            >
              Index
            </TransitionLink>
            <TransitionLink
              to="/shop/prints"
              className="sg-nav-link"
              aria-current={isShop ? 'page' : undefined}
            >
              Shop
            </TransitionLink>
            <TransitionLink
              to="/gallery"
              className="sg-nav-link"
              aria-current={isInfo ? 'page' : undefined}
            >
              Info
            </TransitionLink>
            <div className="sg-help-wrap" ref={helpRef}>
              <button
                type="button"
                className={`sg-nav-link sg-help-trigger ${helpOpen ? 'is-open' : ''}`}
                aria-expanded={helpOpen}
                aria-controls="sg-help-card"
                onClick={() => setHelpOpen((prev) => !prev)}
              >
                Help
              </button>

              {helpOpen && (
                <div id="sg-help-card" className="sg-help-card">
                  <span className="sg-mono-dim">NEED HELP?</span>
                  <a href="mailto:hello@sagargallery.com" className="sg-help-email">
                    HELLO@SAGARGALLERY.COM
                  </a>
                  <ul className="sg-help-list">
                    {HELP_ROWS.map((row) => {
                      const isExpanded = activeHelpTopic === row.label;
                      return (
                        <li key={row.label}>
                          <button
                            type="button"
                            className="sg-help-row"
                            onClick={() =>
                              setActiveHelpTopic(isExpanded ? null : row.label)
                            }
                          >
                            <span>{row.label}</span>
                            <span aria-hidden="true">{isExpanded ? '−' : '→'}</span>
                          </button>
                          {isExpanded && <p className="sg-help-detail">{row.detail}</p>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </nav>
        </div>

        <div className="sg-header-right">
          <button
            type="button"
            className="sg-search-pill"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search prints and collections"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20L16.2 16.2" strokeLinecap="round" />
            </svg>
            <span className="sg-search-placeholder">Search</span>
            <kbd className="sg-kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            className="sg-icon-btn sg-mobile-only"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20L16.2 16.2" strokeLinecap="round" />
            </svg>
          </button>

          <label className="sg-currency-wrap sg-desktop-only">
            <span className="sr-only">Currency</span>
            <select
              className="sg-currency-select"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
              aria-label="Currency"
            >
              {Object.keys(CURRENCIES).map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <span className="sg-currency-chevron" aria-hidden="true">⌄</span>
          </label>

          <button
            type="button"
            className="sg-icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M20.35 14.35A8.5 8.5 0 0 1 9.65 3.65a8.5 8.5 0 1 0 10.7 10.7Z" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="sg-icon-btn sg-desktop-only"
            onClick={() => setIsSavedOpen(true)}
            aria-label={`Saved prints (${savedSlugs.length})`}
            title={`Saved (${savedSlugs.length})`}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill={savedSlugs.length > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            className="sg-bag-btn"
            onClick={() => setIsBagOpen(true)}
            aria-label={`Open shopping bag (${bagCount} items)`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M6 8h12l1 12H5L6 8Z" strokeLinejoin="round" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
            </svg>
            <span>({bagCount})</span>
          </button>

          <button
            type="button"
            className="sg-icon-btn sg-mobile-only"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open the menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 9h16M4 15h16" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div id="st-menu" className="sg-mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" data-ui-lock>
          <div className="sg-mobile-menu-top">
            <TransitionLink to="/" className="sg-logo" onClick={() => setMobileMenuOpen(false)}>
              <svg width="36" height="30" viewBox="0 0 40 34" fill="none" aria-hidden="true">
                <path
                  d="M5 4L14 2L20 7L26 2L35 4L38 15L33 29L20 32L7 29L2 15L5 4Z"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <circle cx="13.5" cy="14" r="2.1" fill="currentColor" />
                <circle cx="26.5" cy="14" r="2.1" fill="currentColor" />
                <path d="M13 22.5C15.5 24.5 24.5 24.5 27 22.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </TransitionLink>
            <button
              type="button"
              className="sg-icon-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <nav className="sg-mobile-links" aria-label="Mobile Primary">
            <TransitionLink
              to="/"
              aria-current={isIndex ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              Index
            </TransitionLink>
            <TransitionLink
              to="/shop/prints"
              aria-current={isShop ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              Shop
            </TransitionLink>
            <TransitionLink
              to="/gallery"
              aria-current={isInfo ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              Info
            </TransitionLink>
            <button
              type="button"
              aria-expanded={Boolean(activeHelpTopic)}
              onClick={() => setActiveHelpTopic((prev) => (prev ? null : HELP_ROWS[0].label))}
            >
              Help
            </button>
          </nav>

          {activeHelpTopic && (
            <div className="sg-mobile-help-list">
              <a href="mailto:hello@sagargallery.com" className="sg-help-email">
                HELLO@SAGARGALLERY.COM
              </a>
              {HELP_ROWS.map((row) => (
                <div key={row.label} className="sg-mobile-help-item">
                  <strong>{row.label}</strong>
                  <p>{row.detail}</p>
                </div>
              ))}
            </div>
          )}

          <div className="sg-mobile-divider" />

          <div className="sg-mobile-row">
            <span className="sg-mono-dim">CURRENCY</span>
            <label className="sg-currency-wrap">
              <select
                className="sg-currency-select"
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                aria-label="Currency"
              >
                {Object.keys(CURRENCIES).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
              <span className="sg-currency-chevron" aria-hidden="true">⌄</span>
            </label>
          </div>

          <div className="sg-mobile-divider" />

          <button
            type="button"
            className="sg-mobile-saved-btn"
            onClick={() => {
              setMobileMenuOpen(false);
              setIsSavedOpen(true);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
            </svg>
            <span>Saved ({savedSlugs.length})</span>
          </button>
        </div>
      )}
    </>
  );
}
