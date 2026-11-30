import { useRef } from 'react';
import {
  chapterSections,
  collectionStats,
  curatorialPrinciples,
  immersiveHighlights,
} from '../data/museumData';
import { useLenisScroll } from '../hooks/useLenisScroll';
import { gsap, useGSAP } from '../lib/gsap';
import { TransitionLink } from '../components/PageTransition';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function GalleryPage() {
  const pageRef = useRef(null);
  const { lenis } = useLenisScroll();

  useGSAP(
    () => {
      gsap.utils.toArray('[data-reveal]').forEach((node) => {
        gsap.from(node, {
          y: 22,
          duration: 0.75,
          ease: 'museum-reveal',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: node,
            start: 'top 95%',
            once: true,
          },
        });
      });
    },
    { scope: pageRef },
  );

  const scrollToSection = (id) => {
    const target = `#${id}`;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.1 });
      return;
    }
    document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="sg-page sg-page--info" ref={pageRef}>
      <Header />

      <main className="sg-info-main">
        <section className="sg-info-hero">
          <span className="sg-mono-dim">SAGAR GALLERY · STUDIO &amp; PRINT SHOP</span>
          <h1 className="sg-display-title">PAINTINGS &amp; EDITIONS</h1>
          <p className="sg-info-lead">
            Sagar Gallery pairs an interactive circular 3D viewing room with archival limited-edition prints crafted to order for collectors and interiors.
          </p>

          <div className="sg-info-stats">
            {collectionStats.map((stat) => (
              <article key={stat.label} className="sg-info-stat">
                <strong>{stat.value}</strong>
                <span className="sg-mono-dim">{stat.label.toUpperCase()}</span>
              </article>
            ))}
          </div>

          <div className="sg-info-actions">
            <TransitionLink to="/shop/prints" className="sg-btn-solid">
              BROWSE PRINT SHOP
            </TransitionLink>
            <TransitionLink to="/" className="sg-btn-outline">
              WALK THE 3D GALLERY
            </TransitionLink>
            <button
              type="button"
              className="sg-btn-outline"
              onClick={() => scrollToSection('editions')}
            >
              PRINT SPECIFICATIONS
            </button>
          </div>
        </section>

        <section className="sg-info-section" id="editions" data-reveal>
          <span className="sg-mono-dim">01 — PRINT CRAFT</span>
          <h2 className="sg-info-heading">Produced to museum archival standards.</h2>
          <div className="sg-info-grid">
            {curatorialPrinciples.map((item, idx) => (
              <article key={item.title} className="sg-info-card">
                <span className="sg-mono-dim">0{idx + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="sg-info-section" data-reveal>
          <span className="sg-mono-dim">02 — THE SPACE &amp; EXPERIENCE</span>
          <h2 className="sg-info-heading">Four chapters around the circular gallery.</h2>
          <div className="sg-info-chapters">
            {chapterSections.map((ch) => (
              <article key={ch.id} className="sg-info-chapter-row">
                <span className="sg-mono-dim">{ch.index} / {ch.label.toUpperCase()}</span>
                <div>
                  <h3>{ch.title}</h3>
                  <p>{ch.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="sg-info-section" data-reveal>
          <span className="sg-mono-dim">03 — COLLECTOR DELIVERY</span>
          <h2 className="sg-info-heading">From studio press to your wall.</h2>
          <div className="sg-info-grid">
            {immersiveHighlights.map((item, idx) => (
              <article key={item.title} className="sg-info-card">
                <span className="sg-mono-dim">0{idx + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
