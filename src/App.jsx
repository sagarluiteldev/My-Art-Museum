import {
  startTransition,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import {
  chapterSections,
  collectionStats,
  curatorialPrinciples,
  immersiveHighlights,
} from './data/museumData';
import { useLenisScroll } from './hooks/useLenisScroll';
import { gsap, ScrollTrigger, useGSAP } from './lib/gsap';

export default function App() {
  const appRef = useRef(null);
  const scrollRef = useRef(null);
  const canvasRef = useRef(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeChapter, setActiveChapter] = useState(chapterSections[0].id);
  const [activeArtwork, setActiveArtwork] = useState(null);
  const deferredArtwork = useDeferredValue(activeArtwork);
  const { lenis, progress, velocity } = useLenisScroll();

  const currentChapter =
    chapterSections.find((section) => section.id === activeChapter) ?? chapterSections[0];
  const deferredArtworkChapter = deferredArtwork
    ? chapterSections.find((section) => section.id === deferredArtwork.chapter)?.label ??
      deferredArtwork.chapter
    : currentChapter.index;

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

    import('./three/createMuseumExperience').then(({ createMuseumExperience }) => {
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
      if (typeof teardown === 'function') {
        teardown();
      } else {
        teardown?.destroy?.();
      }
    };
  }, []);

  useGSAP(
    () => {
      const sectionNodes = gsap.utils.toArray('[data-section]');

      sectionNodes.forEach((node) => {
        ScrollTrigger.create({
          trigger: node,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => {
            startTransition(() => {
              setActiveChapter(node.id);
            });
          },
          onEnterBack: () => {
            startTransition(() => {
              setActiveChapter(node.id);
            });
          },
        });
      });

      gsap.utils.toArray('[data-reveal]').forEach((node) => {
        gsap.from(node, {
          y: 56,
          autoAlpha: 0,
          duration: 1.2,
          ease: 'museum-reveal',
          scrollTrigger: {
            trigger: node,
            start: 'top 84%',
          },
        });
      });

      const media = gsap.matchMedia();

      media.add('(min-width: 960px)', () => {
        gsap.utils.toArray('[data-parallax-card]').forEach((node, index) => {
          gsap.to(node, {
            yPercent: index % 2 === 0 ? -10 : 10,
            ease: 'none',
            scrollTrigger: {
              trigger: node,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          });
        });
      });

      return () => {
        media.revert();
      };
    },
    { scope: appRef },
  );

  useGSAP(
    () => {
      if (!isLoaded) {
        return;
      }

      gsap.to('.loader-shell', {
        autoAlpha: 0,
        duration: 0.85,
        ease: 'museum-reveal',
        onComplete: () => {
          const loader = document.querySelector('.loader-shell');
          if (loader) {
            loader.style.pointerEvents = 'none';
          }
        },
      });

      gsap.timeline({ defaults: { ease: 'museum-reveal', duration: 1.1 } })
        .from('.site-nav', { y: -32, autoAlpha: 0 }, 0)
        .from('.progress-rail', { x: 32, autoAlpha: 0 }, 0.1)
        .from('.artwork-panel', { y: 32, autoAlpha: 0 }, 0.15)
        .from('[data-hero-reveal]', { yPercent: 110, autoAlpha: 0, stagger: 0.1 }, 0.25)
        .from('.hero-metric', { y: 24, autoAlpha: 0, stagger: 0.08 }, 0.45);
    },
    { scope: appRef, dependencies: [isLoaded], revertOnUpdate: false },
  );

  const scrollToSection = (id) => {
    const target = `#${id}`;

    if (lenis) {
      lenis.scrollTo(target, {
        duration: 1.2,
      });
      return;
    }

    document.querySelector(target)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="app-shell" ref={appRef}>
      <div className="ambient-orb ambient-orb-left" aria-hidden="true" />
      <div className="ambient-orb ambient-orb-right" aria-hidden="true" />
      <div className="grain-layer" aria-hidden="true" />
      <div className="frame-overlay" aria-hidden="true" />
      <canvas className="museum-canvas" ref={canvasRef} aria-hidden="true" />

      <header className="site-nav" data-ui-lock>
        <div className="brand-lockup">
          <span className="brand-overline">Sagar Art Museum</span>
          <span className="brand-title">Permanent Collection</span>
        </div>

        <nav className="nav-links" aria-label="Primary">
          {chapterSections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={section.id === activeChapter ? 'is-active' : ''}
              onClick={() => scrollToSection(section.id)}
            >
              {section.index}
              <span>{section.label}</span>
            </button>
          ))}
        </nav>

        <button type="button" className="btn ghost-btn nav-cta" onClick={() => scrollToSection('finale')}>
          Private viewing
        </button>
      </header>

      <aside className="progress-rail" data-ui-lock>
        <span className="eyebrow">Journey progress</span>
        <div className="progress-track">
          <span style={{ transform: `scaleX(${progress || 0})` }} />
        </div>
        <div className="progress-meta">
          <strong>{String(Math.round(progress * 100)).padStart(2, '0')}%</strong>
          <span>{Math.abs(velocity) > 0.05 ? 'In motion' : 'At rest'}</span>
        </div>
      </aside>

      <aside
        className={`artwork-panel ${deferredArtwork ? 'is-active' : ''}`}
        data-ui-lock
      >
        <span className="eyebrow">{deferredArtwork ? 'Now observing' : currentChapter.label}</span>
        <h2>{deferredArtwork?.title ?? currentChapter.title}</h2>
        <p>{deferredArtwork?.desc ?? currentChapter.description}</p>
        <div className="artwork-meta">
          <span>{deferredArtwork?.location ?? 'Guided narrative'}</span>
          <span>{deferredArtworkChapter}</span>
        </div>
        <button type="button" className="btn ghost-btn" onClick={() => scrollToSection(activeChapter)}>
          {deferredArtwork ? 'Return to chapter' : 'Follow the route'}
        </button>
      </aside>

      <main className="experience-shell" ref={scrollRef}>
        <section className="panel hero-panel" id="arrival" data-section>
          <div className="panel-grid hero-grid">
            <article className="panel-card hero-copy" data-ui-lock>
              <span className="eyebrow" data-hero-reveal>
                Private collection / cinematic museum
              </span>
              <h1 className="hero-title" data-hero-reveal>
                An architectural study of light, space, and the original corridor.
              </h1>
              <p className="gallery-hero-body">
                Venture into the silent dialogue between architecture and art &mdash; a curated void
                where motion follows perception, and every shadow tells a story of the collection&apos;s
                founding vision.
              </p>
              <div className="hero-actions" data-hero-reveal>
                <button type="button" className="btn primary-btn" onClick={() => scrollToSection('collection')}>
                  Enter the exhibition
                </button>
                <button type="button" className="btn ghost-btn" onClick={() => scrollToSection('immersion')}>
                  See the motion system
                </button>
              </div>
            </article>

            <div className="stat-column">
              {collectionStats.map((stat) => (
                <article className="panel-card hero-metric" key={stat.label} data-ui-lock>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="panel" id="collection" data-section>
          <div className="panel-grid chapter-grid">
            <article className="panel-card chapter-intro" data-reveal data-ui-lock>
              <span className="eyebrow">Collection logic</span>
              <h2>The interface now behaves like exhibition architecture, not just application interface.</h2>
              <p>
                We use the structural layers for editorial pacing, navigation, and context, but the museum scene
                itself remains a dedicated visual engine so the working atmosphere does not get
                lost in the re-curation effort.
              </p>
            </article>

            <div className="card-stack">
              {curatorialPrinciples.map((principle) => (
                <article
                  className="panel-card chapter-card"
                  key={principle.title}
                  data-reveal
                  data-parallax-card
                  data-ui-lock
                >
                  <h3>{principle.title}</h3>
                  <p>{principle.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="panel" id="immersion" data-section>
          <div className="panel-grid immersive-grid">
            <div className="card-stack">
              {immersiveHighlights.map((highlight) => (
                <article
                  className="panel-card chapter-card"
                  key={highlight.title}
                  data-reveal
                  data-parallax-card
                  data-ui-lock
                >
                  <h3>{highlight.title}</h3>
                  <p>{highlight.body}</p>
                </article>
              ))}
            </div>

            <article className="panel-card quote-card" data-reveal data-ui-lock>
              <span className="eyebrow">Motion direction</span>
              <blockquote>
                Smooth movement should never feel like a mechanical exercise. It should feel like the room is
                carrying the visitor forward on purpose.
              </blockquote>
              <p>
                The temporal engine drives the spatial cadence, the visual choreography handles 
                the camera transitions, and the curated environment keeps interaction local.
              </p>
            </article>
          </div>
        </section>

        <section className="panel finale-panel" id="finale" data-section>
          <div className="panel-grid finale-grid">
            <article className="panel-card finale-card" data-reveal data-ui-lock>
              <span className="eyebrow">Finale</span>
              <h2>The Foundation of Perpetual Expansion</h2>
              <p>
                The original vision is preserved in its purest form, the new architecture is
                modular, and the experience handles its own lifecycle. That gives you room to
                add audio, archive-driven artwork data, or higher-fidelity shadows without 
                destabilizing the base experience.
              </p>
              <div className="hero-actions">
                <button type="button" className="btn primary-btn" onClick={() => scrollToSection('arrival')}>
                  Restart the route
                </button>
                <button type="button" className="btn ghost-btn" onClick={() => scrollToSection('collection')}>
                  View Architecture
                </button>
              </div>
            </article>

            <article className="panel-card finale-note" data-reveal data-ui-lock>
              <span className="eyebrow">Best next upgrades</span>
              <ul className="note-list">
                <li>Replace hotlinked artwork URLs with locally optimized textures or a CMS feed.</li>
                <li>Add positional sound and chapter-based ambience for a stronger sense of place.</li>
                <li>Introduce custom shaders for dust shafts, bloom, or subtle floor reflections.</li>
              </ul>
            </article>
          </div>
        </section>
      </main>

      <div className="loader-shell" data-ui-lock>
        <div className="loader-card">
          <span className="eyebrow">Loading gallery</span>
          <h2>Sagar Art Museum</h2>
          <p>The architectural shell and spatial choreography are syncing with the core exhibition.</p>
          <div className="loader-track">
            <span style={{ transform: `scaleX(${loadingProgress || 0.02})` }} />
          </div>
          <div className="loader-meta">
            <strong>{Math.round(loadingProgress * 100)}%</strong>
            <span>Exhibition assets</span>
          </div>
        </div>
      </div>
    </div>
  );
}
