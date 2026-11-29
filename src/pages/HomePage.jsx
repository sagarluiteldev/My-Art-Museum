import { useState, useRef, useEffect } from 'react';
import { TransitionLink } from '../components/PageTransition';
import {
  chapterSections,
  collectionStats,
  curatorialPrinciples,
  immersiveHighlights,
  wallArtworks,
} from '../data/museumData';
import { gsap, useGSAP } from '../lib/gsap';
import Header from '../components/Header';
import heroPreview from '../../assets/hero_preview.png';

export default function HomePage() {
  const pageRef = useRef(null);
  const heroFrameRef = useRef(null);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [selectedArtwork, setSelectedArtwork] = useState(null);

  // Staggered text and asset entrance
  useGSAP(
    () => {
      const tl = gsap.timeline({
        defaults: { ease: 'museum-reveal', duration: 1.2 },
        delay: 0.1,
      });

      tl.from('.landing-hero-overline', { y: 30, autoAlpha: 0 })
        .from('.landing-hero-title', { y: 40, autoAlpha: 0 }, '<0.15')
        .from('.landing-hero-body', { y: 25, autoAlpha: 0 }, '<0.25')
        .from('.landing-hero-actions', { y: 20, autoAlpha: 0 }, '<0.15')
        .from('.hero-viewport-frame', { scale: 0.95, autoAlpha: 0, rotateY: -20, duration: 1.5 }, 0.2);

      // Scroll reveals
      gsap.utils.toArray('[data-reveal]').forEach((node) => {
        gsap.from(node, {
          y: 50,
          autoAlpha: 0,
          duration: 1.1,
          ease: 'museum-reveal',
          scrollTrigger: {
            trigger: node,
            start: 'top 88%',
          },
        });
      });

      // Parallax on decorative brush strokes
      gsap.utils.toArray('.brush-divider').forEach((node) => {
        gsap.from(node, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.5,
          ease: 'paint-wipe',
          scrollTrigger: {
            trigger: node,
            start: 'top 92%',
          },
        });
      });
    },
    { scope: pageRef }
  );

  // Mouse move effect on the hero 3D-tilt image frame
  const handleHeroFrameMouseMove = (event) => {
    const frame = heroFrameRef.current;
    if (!frame) return;

    const rect = frame.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Map coordinates to percentage for shine radial gradient
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;
    frame.style.setProperty('--mouse-x', `${px}%`);
    frame.style.setProperty('--mouse-y', `${py}%`);

    // Map coordinates to rotation degrees (-15 to 15 degrees)
    const rotateY = ((x / rect.width) - 0.5) * 20; // range: -10 to 10
    const rotateX = -((y / rect.height) - 0.5) * 20; // range: 10 to -10

    gsap.to(frame, {
      rotateY,
      rotateX,
      scale: 1.03,
      duration: 0.4,
      ease: 'power2.out',
    });
  };

  const handleHeroFrameMouseLeave = () => {
    const frame = heroFrameRef.current;
    if (!frame) return;

    gsap.to(frame, {
      rotateY: -10,
      rotateX: 6,
      rotateZ: -1,
      scale: 1,
      duration: 0.8,
      ease: 'power2.out',
    });
  };

  // Prefetching 3D bundle when user hovers CTA button
  const handlePrefetchMuseum = () => {
    import('./MuseumPage').catch(() => {});
    import('../three/createMuseumExperience').catch(() => {});
  };

  // Curatorial Drawer helpers
  const openDrawer = (artwork) => {
    setSelectedArtwork(artwork);
  };

  const closeDrawer = () => {
    setSelectedArtwork(null);
  };

  // Filter 3 showcase paintings
  const featuredArtworks = wallArtworks.slice(0, 3);
  const currentChapter = chapterSections[activeChapterIndex];

  return (
    <div className="app-shell app-shell--gallery" ref={pageRef}>
      <Header />

      {/* Parchment overlay */}
      <div className="gallery-texture-overlay" aria-hidden="true" />

      {/* ════════════════════ HERO ════════════════════ */}
      <section className="landing-hero">
        <div className="landing-hero-content">
          <span className="landing-hero-overline eyebrow">
            Sagar Art Museum &middot; Private Archive
          </span>
          <h1 className="landing-hero-title">
            Where Space Meets the Silent Canvas.
          </h1>
          <p className="landing-hero-body">
            Venture into a choreographed digital sanctuary. We treat shadows as canvases, 
            corridors as chapters, and perspective as architecture. Explore our collection 
            statically or step inside the real-time 3D walkthrough.
          </p>

          <div className="landing-hero-actions gallery-hero-actions">
            <TransitionLink
              to="/museum"
              className="btn btn--primary"
              onMouseEnter={handlePrefetchMuseum}
              onTouchStart={handlePrefetchMuseum}
            >
              Enter Immersive 3D Gallery
            </TransitionLink>
            <a
              href="#exhibitions"
              className="btn btn--ghost"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('exhibitions')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              View Curated Details
            </a>
          </div>
        </div>

        <div className="landing-hero-viewport">
          <div
            ref={heroFrameRef}
            className="hero-viewport-frame"
            onMouseMove={handleHeroFrameMouseMove}
            onMouseLeave={handleHeroFrameMouseLeave}
            onClick={handlePrefetchMuseum}
          >
            <img
              src={heroPreview}
              alt="Museum Corridor Rendering"
              className="hero-viewport-img"
            />
            <div className="hero-viewport-shine" />
          </div>
        </div>
      </section>

      <div className="brush-divider" aria-hidden="true" />

      {/* ════════════════════ STATS & DETAILS ════════════════════ */}
      <section className="gallery-section" id="exhibitions">
        <div className="gallery-section-inner">
          <div className="section-header" data-reveal>
            <span className="eyebrow">01 — The Collection Index</span>
            <h2 className="section-heading">Curated details from the permanent gallery.</h2>
            <p className="section-body">
              Below are three highlights from our current exhibition. Hover over each card 
              to turn on the gallery spotlight, and click to view curatorial notes, 
              medium descriptions, and spatial coordinates.
            </p>
          </div>

          <div className="collection-grid" data-reveal>
            {featuredArtworks.map((art) => (
              <article
                className="artwork-grid-card"
                key={art.title}
                onClick={() => openDrawer(art)}
              >
                <div className="card-img-wrapper">
                  <img src={art.url} alt={art.title} />
                  <div className="card-spotlight" />
                </div>
                <h3>{art.title}</h3>
                <p>{art.desc}</p>
                <div className="artwork-grid-card-footer">
                  <span>{art.location}</span>
                  <span className="card-view-label">Curator notes &rarr;</span>
                </div>
              </article>
            ))}
          </div>

          <div className="stats-row" style={{ marginTop: '4rem' }} data-reveal>
            {collectionStats.map((stat) => (
              <article className="stat-item" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </article>
            ))}
          </div>
        </div>
        <div className="brush-divider" aria-hidden="true" />
      </section>

      {/* ════════════════════ CHAPTER TIMELINE ════════════════════ */}
      <section className="gallery-section">
        <div className="gallery-section-inner">
          <div className="section-header" data-reveal>
            <span className="eyebrow">02 — Chronology of Space</span>
            <h2 className="section-heading">Guided spatial narratives.</h2>
            <p className="section-body">
              The 3D exhibition follows a deliberate architectural pathway. Click 
              through the chapters below to view how the lighting, shadows, and spacing 
              evolve as you walk down the corridor.
            </p>
          </div>

          <div className="chapter-timeline" data-reveal>
            <nav className="chapter-tabs-nav">
              {chapterSections.map((section, idx) => (
                <button
                  key={section.id}
                  type="button"
                  className={`chapter-tab-btn ${activeChapterIndex === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveChapterIndex(idx)}
                >
                  <span className="chapter-tab-index">{section.index}</span>
                  {section.label}
                </button>
              ))}
            </nav>

            <div className="chapter-panel-content">
              <div className="chapter-panel-text">
                <h3>{currentChapter.title}</h3>
                <p>{currentChapter.description}</p>
              </div>

              <div className="chapter-panel-meta">
                <div className="chapter-meta-row">
                  <span>Chapter Code</span>
                  <strong>{currentChapter.id.toUpperCase()}</strong>
                </div>
                <div className="chapter-meta-row">
                  <span>Lighting Motif</span>
                  <strong>
                    {currentChapter.id === 'arrival' && 'Atmospheric Ambient Warm'}
                    {currentChapter.id === 'collection' && 'Precision Framing Spotlights'}
                    {currentChapter.id === 'immersion' && 'Fluid Contrast Corridors'}
                    {currentChapter.id === 'finale' && 'Golden Hour Warm Climax'}
                  </strong>
                </div>
                <div className="chapter-meta-row">
                  <span>Pacing Speed</span>
                  <strong>
                    {currentChapter.id === 'arrival' && 'Slow Entrance'}
                    {currentChapter.id === 'collection' && 'Architectural Pause'}
                    {currentChapter.id === 'immersion' && 'Fluid Motion'}
                    {currentChapter.id === 'finale' && 'Held Rest'}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="brush-divider" aria-hidden="true" />
      </section>

      {/* ════════════════════ PRINCIPLES ════════════════════ */}
      <section className="gallery-section">
        <div className="gallery-section-inner">
          <div className="section-header" data-reveal>
            <span className="eyebrow">03 — Curatorial Principles</span>
            <h2 className="section-heading">Space is designed to be felt.</h2>
          </div>

          <div className="principle-grid">
            {curatorialPrinciples.map((principle, index) => (
              <article
                className="principle-card"
                key={principle.title}
                data-reveal
              >
                <span className="principle-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </article>
            ))}
          </div>
        </div>
        <div className="brush-divider" aria-hidden="true" />
      </section>

      {/* ════════════════════ GATEWAY CTA ════════════════════ */}
      <section className="gateway-section">
        <div className="gateway-inner" data-reveal>
          <span className="gateway-overline eyebrow">Enter the Void</span>
          <h2 className="gateway-title">Cross the Threshold.</h2>
          <p className="gateway-body">
            Experience the architectural study of light, depth, and curated paintings. 
            Step directly into the real-time 3D interactive exhibit.
          </p>

          <div className="gateway-actions">
            <TransitionLink
              to="/museum"
              className="btn btn--primary"
              style={{ padding: '1.2rem 2.8rem', fontSize: '1rem' }}
              onMouseEnter={handlePrefetchMuseum}
              onTouchStart={handlePrefetchMuseum}
            >
              Start 3D Interactive Exhibition &rarr;
            </TransitionLink>

            <div className="perf-badge-container">
              <div className="perf-badge">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                <span>WebGL 2.0 Driven</span>
              </div>
              <div className="perf-badge">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 12h8" />
                  <path d="M12 8v8" />
                </svg>
                <span>Dynamic Lights</span>
              </div>
              <div className="perf-badge">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12h20" />
                  <path d="M20 12v8H4v-8" />
                  <path d="M12 4v8" />
                </svg>
                <span>Dynamic Audio</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="gateway-glow" />
      </section>

      {/* Footer */}
      <footer className="gallery-footer">
        <div className="gallery-footer-inner">
          <span className="footer-brand">Sagar Art Museum</span>
          <span className="footer-note">
            A premium digital museum corridor &middot; &copy; 2026
          </span>
        </div>
      </footer>

      {/* Curatorial Slide-out Drawer */}
      <div
        className={`curatorial-drawer-backdrop ${selectedArtwork ? 'is-open' : ''}`}
        onClick={closeDrawer}
      />
      <aside className={`curatorial-drawer ${selectedArtwork ? 'is-open' : ''}`}>
        <div className="drawer-header">
          <span className="eyebrow">Curator notes</span>
          <button
            type="button"
            className="btn-close-drawer"
            onClick={closeDrawer}
            aria-label="Close details"
          >
            &times;
          </button>
        </div>

        {selectedArtwork && (
          <div className="drawer-body">
            <div className="drawer-artwork-frame">
              <img
                src={selectedArtwork.url}
                alt={selectedArtwork.title}
                className="drawer-artwork-img"
              />
            </div>
            <h2 className="drawer-title">{selectedArtwork.title}</h2>
            <div className="drawer-artist">{selectedArtwork.desc}</div>
            
            <p className="drawer-desc">
              This painting is curated specifically within the Sagar Collection. 
              Its composition echoes the rhythm of physical traversal, demanding a deliberate pause 
              from the spectator. When loaded inside the 3D gallery, this painting is accompanied by 
              focused spotlights that interact with the micro-texture of the surrounding concrete wall.
            </p>

            <div className="drawer-meta-grid">
              <div className="drawer-meta-item">
                <span>Placement</span>
                <strong>{selectedArtwork.location}</strong>
              </div>
              <div className="drawer-meta-item">
                <span>Spatial Chapter</span>
                <strong>{selectedArtwork.chapter.toUpperCase()}</strong>
              </div>
              <div className="drawer-meta-item">
                <span>Medium</span>
                <strong>Oil &amp; Texture on Canvas</strong>
              </div>
              <div className="drawer-meta-item">
                <span>Spotlight Intensity</span>
                <strong>6.0 lumens (Spotlight)</strong>
              </div>
            </div>

            <TransitionLink
              to="/museum"
              className="btn btn--primary"
              onClick={closeDrawer}
              style={{ width: '100%' }}
            >
              Explore this Painting in 3D &rarr;
            </TransitionLink>
          </div>
        )}
      </aside>
    </div>
  );
}
