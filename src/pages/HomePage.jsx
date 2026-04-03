import {
  startTransition,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import { useLenisScroll } from '../hooks/useLenisScroll';
import { gsap, useGSAP } from '../lib/gsap';
import Header from '../components/Header';

export default function HomePage() {
  const appRef = useRef(null);
  const scrollRef = useRef(null);
  const canvasRef = useRef(null);
  const headerRef = useRef(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeArtwork, setActiveArtwork] = useState(null);
  const deferredArtwork = useDeferredValue(activeArtwork);
  const { lenis, progress, velocity } = useLenisScroll();

  const handleLoadProgress = useEffectEvent((value) => {
    setLoadingProgress(value);
  });

  const handleLoaded = useEffectEvent(() => {
    setIsLoaded(true);
  });

  const handleArtworkChange = useEffectEvent((artwork) => {
    startTransition(() => {
      setActiveArtwork(artwork);
    });
  });

  useEffect(() => {
    if (!canvasRef.current || !scrollRef.current) {
      return undefined;
    }

    let teardown;
    let isMounted = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    import('../three/createMuseumExperience').then(({ createMuseumExperience }) => {
      if (!isMounted || !canvasRef.current || !scrollRef.current) {
        return;
      }

      teardown = createMuseumExperience({
        canvas: canvasRef.current,
        scrollRoot: scrollRef.current,
        onLoadingProgress: handleLoadProgress,
        onLoaded: handleLoaded,
        onArtworkChange: handleArtworkChange,
        reducedMotion,
      });
    });

    return () => {
      isMounted = false;
      teardown?.();
    };
  }, []);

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
        .from('.progress-rail', { x: 32, autoAlpha: 0 }, 0.1)
        .from('.artwork-panel', { y: 32, autoAlpha: 0 }, 0.15)
        .from('.scroll-cue', { y: 24, autoAlpha: 0 }, 0.3)
        .from('.home-gallery-cta', { y: 20, autoAlpha: 0 }, 0.4);
    },
    { scope: appRef, dependencies: [isLoaded], revertOnUpdate: false },
  );

  /* ── Scroll cue fade ── */
  useGSAP(
    () => {
      gsap.to('.scroll-cue', {
        autoAlpha: 0,
        scrollTrigger: {
          trigger: scrollRef.current,
          start: 'top top',
          end: '5% top',
          scrub: true,
        },
      });
    },
    { scope: appRef },
  );

  /* ── Header: visible at rest, hides on scroll, reveals on hover ── */
  useEffect(() => {
    const header = headerRef.current;
    if (!header || !lenis) return undefined;

    let scrolled = false;
    let hovered = false;

    const hide = () => {
      if (!hovered) header.classList.add('header--hidden');
    };
    const show = () => {
      header.classList.remove('header--hidden');
    };

    // Use Lenis scroll callback — this is the source of truth
    const onLenisScroll = ({ scroll }) => {
      if (scroll > 5) {
        if (!scrolled) {
          scrolled = true;
          hide();
        }
      } else {
        scrolled = false;
        show();
      }
    };
    lenis.on('scroll', onLenisScroll);

    // Hover: header area + invisible trigger zone at top
    const zone = document.querySelector('.header-hover-zone');
    const enter = () => { hovered = true; show(); };
    const leave = () => { hovered = false; if (scrolled) hide(); };

    header.addEventListener('mouseenter', enter);
    header.addEventListener('mouseleave', leave);
    if (zone) {
      zone.addEventListener('mouseenter', enter);
      zone.addEventListener('mouseleave', leave);
    }

    return () => {
      lenis.off('scroll', onLenisScroll);
      header.removeEventListener('mouseenter', enter);
      header.removeEventListener('mouseleave', leave);
      if (zone) {
        zone.removeEventListener('mouseenter', enter);
        zone.removeEventListener('mouseleave', leave);
      }
    };
  }, [lenis]);

  return (
    <div className="app-shell app-shell--home" ref={appRef}>
      {/* Atmosphere layers */}
      <div className="grain-layer" aria-hidden="true" />
      <div className="frame-overlay" aria-hidden="true" />

      {/* Hover zone for header reveal */}
      <div className="header-hover-zone" aria-hidden="true" />

      {/* 3D canvas */}
      <canvas className="museum-canvas" ref={canvasRef} aria-hidden="true" />

      {/* Header */}
      <Header ref={headerRef} />

      {/* Progress rail */}
      <aside className="progress-rail" data-ui-lock>
        <span className="eyebrow">Journey</span>
        <div className="progress-track">
          <span style={{ transform: `scaleX(${progress || 0})` }} />
        </div>
        <div className="progress-meta">
          <strong>{String(Math.round(progress * 100)).padStart(2, '0')}%</strong>
          <span>{Math.abs(velocity) > 0.05 ? 'In motion' : 'At rest'}</span>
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
            'Scroll to explore the exhibition. Hover over paintings to learn more.'}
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
        <span>Scroll to explore</span>
        <div className="scroll-cue-line" />
      </div>

      {/* Gallery CTA floating */}
      <Link to="/gallery" className="home-gallery-cta" data-ui-lock>
        <span className="home-gallery-cta-label">View Collection Details</span>
        <span className="home-gallery-cta-arrow">→</span>
      </Link>

      {/* Scroll spacer — drives the 3D camera timeline */}
      <main className="experience-shell" ref={scrollRef}>
        <div className="scroll-spacer" />
      </main>

      {/* Loader */}
      <div className="loader-shell" data-ui-lock>
        <div className="loader-card">
          <span className="eyebrow">Preparing gallery</span>
          <h2>Sagar Art Museum</h2>
          <p>Loading artworks, lighting, and atmosphere…</p>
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
