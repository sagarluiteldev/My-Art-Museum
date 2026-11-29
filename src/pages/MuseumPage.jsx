import {
  startTransition,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from 'react';
import { TransitionLink } from '../components/PageTransition';
import { gsap, useGSAP } from '../lib/gsap';
import Header from '../components/Header';

const INITIAL_NAV_STATE = {
  progress: 0,
  velocity: 0,
  isMoving: false,
  hasInteracted: false,
};

export default function MuseumPage() {
  const appRef = useRef(null);
  const canvasRef = useRef(null);
  const headerRef = useRef(null);
  const experienceRef = useRef(null);

  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeArtwork, setActiveArtwork] = useState(null);
  const [navState, setNavState] = useState(INITIAL_NAV_STATE);
  const [theme, setTheme] = useState('dark');
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const deferredArtwork = useDeferredValue(activeArtwork);

  const callbacksRef = useRef({
    onLoadingProgress: (value) => setLoadingProgress(value),
    onLoaded: () => setIsLoaded(true),
    onArtworkChange: (artwork) => {
      startTransition(() => {
        setActiveArtwork(artwork);
      });
    },
    onNavigationChange: (nextNav) => {
      startTransition(() => {
        setNavState(nextNav);
      });
    },
  });

  useEffect(() => {
    if (!canvasRef.current) {
      return undefined;
    }

    let isMounted = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    import('../three/createMuseumExperience').then(({ createMuseumExperience }) => {
      if (!isMounted || !canvasRef.current) {
        return;
      }

      const instance = createMuseumExperience({
        canvas: canvasRef.current,
        initialTheme: themeRef.current,
        onLoadingProgress: (value) => callbacksRef.current.onLoadingProgress(value),
        onLoaded: () => callbacksRef.current.onLoaded(),
        onArtworkChange: (artwork) => callbacksRef.current.onArtworkChange(artwork),
        onNavigationChange: (nextNav) => callbacksRef.current.onNavigationChange(nextNav),
        reducedMotion,
      });

      experienceRef.current = instance;
      instance.setTheme(themeRef.current);
    });

    return () => {
      isMounted = false;
      experienceRef.current?.destroy?.();
      experienceRef.current = null;
    };
  }, []);

  useEffect(() => {
    experienceRef.current?.setTheme?.(theme);
  }, [theme]);

  /* ── Entrance choreography ── */
  useGSAP(
    () => {
      if (!isLoaded) return;

      const tl = gsap.timeline({ defaults: { ease: 'museum-reveal', duration: 1.1 } });

      tl.to('.loader-shell', {
        autoAlpha: 0,
        duration: 0.85,
        ease: 'museum-reveal',
        onComplete: () => {
          const loader = document.querySelector('.loader-shell');
          if (loader) loader.style.pointerEvents = 'none';
        },
      })
        .from('.site-header', { y: -40, autoAlpha: 0, duration: 1.1, ease: 'museum-reveal', clearProps: 'transform' }, 0.05)
        .from('.site-header .header-nav-link', { y: -20, autoAlpha: 0, duration: 0.9, ease: 'museum-reveal', stagger: 0.08 }, 0.15)
        .from('.progress-rail', { x: 32, autoAlpha: 0 }, 0.1)
        .from('.artwork-panel', { y: 32, autoAlpha: 0 }, 0.15)
        .from('.scroll-cue', { y: 24, autoAlpha: 0 }, 0.3)
        .from('.home-gallery-cta', { y: 20, autoAlpha: 0 }, 0.4);
    },
    { scope: appRef, dependencies: [isLoaded], revertOnUpdate: false },
  );

  /* ── Fade out scroll cue once user starts walking ── */
  useGSAP(
    () => {
      if (!navState.hasInteracted) return;
      gsap.to('.scroll-cue', {
        autoAlpha: 0,
        duration: 0.6,
        ease: 'power2.out',
      });
    },
    { scope: appRef, dependencies: [navState.hasInteracted] },
  );

  /* ── Header: visible at rest, hides once walking, reveals on top hover ── */
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return undefined;

    let hovered = false;

    const syncVisibility = () => {
      if (navState.hasInteracted && !hovered) {
        header.classList.add('header--hidden');
      } else {
        header.classList.remove('header--hidden');
      }
    };

    syncVisibility();

    const zone = document.querySelector('.header-hover-zone');
    const enter = () => {
      hovered = true;
      syncVisibility();
    };
    const leave = () => {
      hovered = false;
      syncVisibility();
    };

    header.addEventListener('mouseenter', enter);
    header.addEventListener('mouseleave', leave);
    if (zone) {
      zone.addEventListener('mouseenter', enter);
      zone.addEventListener('mouseleave', leave);
    }

    return () => {
      header.removeEventListener('mouseenter', enter);
      header.removeEventListener('mouseleave', leave);
      if (zone) {
        zone.removeEventListener('mouseenter', enter);
        zone.removeEventListener('mouseleave', leave);
      }
    };
  }, [navState.hasInteracted]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div
      className="app-shell app-shell--home app-shell--corridor"
      data-museum-theme={theme}
      ref={appRef}
    >
      {/* Atmosphere layers matching shutabug.com grain + soft edge veils */}
      <div className="grain-layer grain-layer--corridor" aria-hidden="true" />
      <div className="frame-overlay frame-overlay--corridor" aria-hidden="true" />

      {/* Hover zone for header reveal */}
      <div className="header-hover-zone" aria-hidden="true" />

      {/* 3D canvas */}
      <canvas className="museum-canvas museum-canvas--interactive" ref={canvasRef} aria-hidden="true" />

      {/* Header */}
      <Header ref={headerRef} />

      {/* Progress rail + walk step / theme controls */}
      <aside
        className="progress-rail"
        data-ui-lock
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="progress-rail-header">
          <span className="eyebrow">Journey</span>
          <div className="corridor-controls">
            <button
              type="button"
              className="corridor-ctrl-btn"
              aria-label="Walk backward"
              title="Walk backward"
              onClick={(event) => {
                event.stopPropagation();
                experienceRef.current?.stepAngle?.(-0.45);
              }}
            >
              ←
            </button>
            <button
              type="button"
              className="corridor-ctrl-btn"
              aria-label="Walk forward"
              title="Walk forward"
              onClick={(event) => {
                event.stopPropagation();
                experienceRef.current?.stepAngle?.(0.45);
              }}
            >
              →
            </button>
            <button
              type="button"
              className="corridor-ctrl-btn corridor-theme-btn"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} gallery mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} gallery mode`}
              onClick={(event) => {
                event.stopPropagation();
                toggleTheme();
              }}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </div>
        <div className="progress-track">
          <span style={{ transform: `scaleX(${navState.progress || 0})` }} />
        </div>
        <div className="progress-meta">
          <strong>{String(Math.round((navState.progress || 0) * 100)).padStart(2, '0')}%</strong>
          <span>{navState.isMoving ? 'In motion' : 'At rest'}</span>
        </div>
      </aside>

      {/* Artwork info panel */}
      <aside
        className={`artwork-panel ${deferredArtwork ? 'is-active' : ''}`}
        data-ui-lock
      >
        <span className="eyebrow">
          {deferredArtwork ? 'Now observing' : 'Welcome'}
        </span>
        <h2>{deferredArtwork?.title ?? 'Walk through the gallery'}</h2>
        <p>
          {deferredArtwork?.desc ??
            'Scroll or drag to walk round. Click a painting to look closer.'}
        </p>
        {deferredArtwork && (
          <div className="artwork-meta">
            <span>{deferredArtwork.location}</span>
            <span>{deferredArtwork.chapter}</span>
          </div>
        )}
      </aside>

      {/* Scroll cue */}
      <div className="scroll-cue" data-ui-lock>
        <span>Scroll or drag to walk round</span>
        <div className="scroll-cue-line" />
      </div>

      {/* Gallery CTA floating */}
      <TransitionLink to="/" className="home-gallery-cta" data-ui-lock>
        <span className="home-gallery-cta-label">Return to Entrance</span>
        <span className="home-gallery-cta-arrow">→</span>
      </TransitionLink>

      {/* Loader */}
      <div className="loader-shell" data-ui-lock>
        <div className="loader-card">
          <span className="eyebrow">Preparing gallery</span>
          <h2>Sagar Art Museum</h2>
          <p>Loading artworks, circular corridor, and atmosphere…</p>
          <div className="loader-track">
            <span style={{ transform: `scaleX(${loadingProgress || 0.02})` }} />
          </div>
          <div className="loader-meta">
            <strong>{Math.round(loadingProgress * 100)}%</strong>
            <span>Three.js assets</span>
          </div>
        </div>
      </div>
    </div>
  );
}
