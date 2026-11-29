import { useRef } from 'react';
import { TransitionLink } from '../components/PageTransition';
import {
  collectionStats,
  curatorialPrinciples,
  immersiveHighlights,
} from '../data/museumData';
import { useLenisScroll } from '../hooks/useLenisScroll';
import { gsap, useGSAP } from '../lib/gsap';
import Header from '../components/Header';

export default function GalleryPage() {
  const pageRef = useRef(null);
  const { lenis } = useLenisScroll();

  useGSAP(
    () => {
      /* ── Hero entrance ── */
      const heroTl = gsap.timeline({
        defaults: { ease: 'museum-reveal', duration: 1.2 },
        delay: 0.2,
      });

      heroTl
        .from('.gallery-hero-overline', { y: 40, autoAlpha: 0 })
        .from(
          '.gallery-hero-title .char-wrap',
          { yPercent: 110, autoAlpha: 0, stagger: 0.025, duration: 1.4 },
          '<0.1',
        )
        .from('.gallery-hero-body', { y: 30, autoAlpha: 0 }, '<0.3')
        .from('.gallery-hero-stat', { y: 24, autoAlpha: 0, stagger: 0.1 }, '<0.15')
        .from('.gallery-hero-cta', { y: 20, autoAlpha: 0 }, '<0.1');

      /* ── Scroll reveals ── */
      gsap.utils.toArray('[data-reveal]').forEach((node) => {
        gsap.from(node, {
          y: 60,
          autoAlpha: 0,
          duration: 1.2,
          ease: 'museum-reveal',
          scrollTrigger: {
            trigger: node,
            start: 'top 85%',
          },
        });
      });

      /* ── Section heading reveals ── */
      gsap.utils.toArray('.section-heading').forEach((node) => {
        gsap.from(node, {
          y: 80,
          autoAlpha: 0,
          duration: 1.5,
          ease: 'museum-reveal',
          scrollTrigger: {
            trigger: node,
            start: 'top 88%',
          },
        });
      });

      /* ── Parallax on cards (desktop) ── */
      const media = gsap.matchMedia();
      media.add('(min-width: 960px)', () => {
        gsap.utils.toArray('[data-parallax]').forEach((node, index) => {
          gsap.to(node, {
            yPercent: index % 2 === 0 ? -8 : 8,
            ease: 'none',
            scrollTrigger: {
              trigger: node,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          });
        });
      });

      /* ── Brush stroke divider animations ── */
      gsap.utils.toArray('.brush-divider').forEach((node) => {
        gsap.from(node, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.6,
          ease: 'paint-wipe',
          scrollTrigger: {
            trigger: node,
            start: 'top 90%',
          },
        });
      });

      /* ── Horizontal scroll for stats ── */
      gsap.from('.stat-item', {
        x: 60,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 1,
        ease: 'museum-reveal',
        scrollTrigger: {
          trigger: '.stats-row',
          start: 'top 85%',
        },
      });

      return () => media.revert();
    },
    { scope: pageRef },
  );

  /* ── Split title into chars ── */
  const title = 'The Curated Experience';
  const chars = title.split('').map((char, i) => (
    <span key={i} className="char-wrap" style={{ display: 'inline-block' }}>
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));

  const scrollToSection = (id) => {
    const target = `#${id}`;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.2 });
      return;
    }
    document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="app-shell app-shell--gallery" ref={pageRef}>
      <Header />

      {/* Paint-stroke texture overlay */}
      <div className="gallery-texture-overlay" aria-hidden="true" />

      {/* ════════════════════ HERO ════════════════════ */}
      <section className="gallery-hero">
        <div className="gallery-hero-inner">
          <span className="gallery-hero-overline eyebrow">
            Private Collection · Cinematic Museum
          </span>
          <h1 className="gallery-hero-title">{chars}</h1>
          <p className="gallery-hero-body">
            Venture into the silent dialogue between architecture and art — a curated void
            where motion follows perception, and every shadow tells a story of the collection&apos;s
            founding vision.
          </p>

          <div className="stats-row">
            {collectionStats.map((stat) => (
              <article className="stat-item gallery-hero-stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </article>
            ))}
          </div>

          <div className="gallery-hero-actions gallery-hero-cta">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => scrollToSection('collection')}
            >
              Explore the collection
            </button>
            <TransitionLink to="/museum" className="btn btn--ghost">
              Enter the museum
            </TransitionLink>
          </div>
        </div>

        <div className="brush-divider" aria-hidden="true" />
      </section>

      {/* ════════════════════ COLLECTION ════════════════════ */}
      <section className="gallery-section" id="collection">
        <div className="gallery-section-inner">
          <div className="section-header" data-reveal>
            <span className="eyebrow">02 — The Sacred Void</span>
            <h2 className="section-heading">
              Space is designed to be felt as much as it is seen.
            </h2>
            <p className="section-body">
              The museum architecture is an exercise in restraint. Every corridor, every corner,
              and every angle of vision is deliberate — crafted to amplify the presence of the artwork
              without the distraction of traditional gallery clutter or overhead glare.
            </p>
          </div>

          <div className="principle-grid">
            {curatorialPrinciples.map((principle, index) => (
              <article
                className="principle-card"
                key={principle.title}
                data-reveal
                data-parallax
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

      {/* ════════════════════ IMMERSION ════════════════════ */}
      <section className="gallery-section" id="immersion">
        <div className="gallery-section-inner">
          <div className="section-header" data-reveal>
            <span className="eyebrow">03 — The Choreography of Presence</span>
            <h2 className="section-heading">
              A journey that moves at the speed of thought.
            </h2>
          </div>

          <div className="immersion-grid">
            <div className="highlight-stack">
              {immersiveHighlights.map((highlight, index) => (
                <article
                  className="highlight-card"
                  key={highlight.title}
                  data-reveal
                  data-parallax
                >
                  <span className="highlight-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{highlight.title}</h3>
                  <p>{highlight.body}</p>
                </article>
              ))}
            </div>

            <article className="quote-block" data-reveal>
              <blockquote>
                The modern museum is no longer a destination, but an event — a continuous
                unfolding of discovery that exists wherever the light touches the canvas.
              </blockquote>
              <p className="quote-attribution">
                The collection is staged to honor the stillness of the original masterpieces,
                while inviting the viewer into a spatial narrative that feels both ancient and
                entirely new.
              </p>
            </article>
          </div>
        </div>

        <div className="brush-divider" aria-hidden="true" />
      </section>

      {/* ════════════════════ FINALE ════════════════════ */}
      <section className="gallery-section gallery-section--finale" id="finale">
        <div className="gallery-section-inner">
          <div className="finale-content" data-reveal>
            <span className="eyebrow">04 — Future Exhibitions</span>
            <h2 className="section-heading">
              The expansion of our digital wings.
            </h2>
            <p className="section-body">
              The Sagar Art Museum is a living installation. Coming chapters will
              further dissolve the boundary between viewer and space, introducing
              new sensory dimensions and exclusive acquisitions to the permanent archive.
            </p>

            <ul className="upgrade-list">
              <li data-reveal>
                <strong>The Midnight Wing (Autumn 2026)</strong> — A new hall dedicated to
                the interplay of pitch-darkness and bioluminescent pigments.
              </li>
              <li data-reveal>
                <strong>The Resonance Chambers</strong> — Acoustic soundscapes that
                react to the physical placement of paintings.
              </li>
              <li data-reveal>
                <strong>The Surrealistic Fragment</strong> — A seasonal expansion focusing on 
                the evolution of early spatial surrealism.
              </li>
            </ul>

            <div className="finale-actions">
              <TransitionLink to="/museum" className="btn btn--primary">
                Enter the museum
              </TransitionLink>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => scrollToSection('collection')}
              >
                View Architecture
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="gallery-footer">
        <div className="gallery-footer-inner">
          <span className="footer-brand">Sagar Art Museum</span>
          <span className="footer-note">
            A cinematic museum experience — Sagar Art Museum
          </span>
        </div>
      </footer>
    </div>
  );
}
