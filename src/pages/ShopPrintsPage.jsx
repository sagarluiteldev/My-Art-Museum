import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  allGalleryArtworks,
  formatMoney,
  getArtworksByCollection,
  getCollectionBySlug,
} from '../data/museumData';
import { useGallery } from '../context/GalleryContext';
import { TransitionLink } from '../components/PageTransition';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ArtworkImage from '../components/ArtworkImage';

function mod(n, m) {
  return ((n % m) + m) % m;
}

export default function ShopPrintsPage() {
  const { collectionSlug } = useParams();
  const navigate = useNavigate();
  const { currency } = useGallery();

  const isCollectionView = Boolean(collectionSlug);
  const currentCollection = isCollectionView ? getCollectionBySlug(collectionSlug) : null;

  const items = useMemo(() => {
    const source = isCollectionView
      ? getArtworksByCollection(currentCollection.slug, { includePlaceholders: true })
      : allGalleryArtworks;

    return source.map((art) => ({
      key: art.slug,
      title: art.title,
      collectionTitle: art.collectionTitle,
      subtitle: `${art.collectionTitle.toUpperCase()} — ${formatMoney(art.priceUsd, currency, { decimals: 0 })}`,
      href: `/shop/prints/${art.collectionSlug}/${art.slug}`,
      artwork: art,
      priceUsd: art.priceUsd,
    }));
  }, [currentCollection, currency, isCollectionView]);

  const count = items.length;

  const [viewMode, setViewMode] = useState('gallery'); // 'gallery' | 'list'
  const [swayEnabled, setSwayEnabled] = useState(() => {
    if (typeof window !== 'undefined') {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [storyExpanded, setStoryExpanded] = useState(false);

  // Unbounded virtual offset for seamless infinite circular clothesline scrolling
  const targetIndexRef = useRef(0);
  const currentIndexRef = useRef(0);
  const velocityRef = useRef(0);
  const [renderState, setRenderState] = useState({ offset: 0, velocity: 0, tick: 0 });
  const stageRef = useRef(null);
  const dragRef = useRef({
    active: false,
    pointerId: null,
    isTouch: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    distance: 0,
    lastTime: 0,
    swipeVel: 0,
  });

  useEffect(() => {
    targetIndexRef.current = 0;
    currentIndexRef.current = 0;
    velocityRef.current = 0;
    setStoryExpanded(false);
    setRenderState({ offset: 0, velocity: 0, tick: 0 });
  }, [collectionSlug, viewMode]);

  useEffect(() => {
    if (viewMode !== 'gallery') {
      return undefined;
    }

    let rafId;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      const prev = currentIndexRef.current;
      const next = prev + (targetIndexRef.current - prev) * Math.min(1, dt * 8);
      const vel = (next - prev) / dt;
      currentIndexRef.current = next;
      velocityRef.current = vel;

      setRenderState({ offset: next, velocity: vel, tick: now * 0.001 });
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'gallery') {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        targetIndexRef.current = Math.round(targetIndexRef.current) + 1;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        targetIndexRef.current = Math.round(targetIndexRef.current) - 1;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode]);

  const handleStageWheel = (event) => {
    if (viewMode !== 'gallery') return;
    const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    targetIndexRef.current += raw * 0.0024;
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if (event.target instanceof Element && event.target.closest('[data-ui-lock]')) return;

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      isTouch: event.pointerType !== 'mouse',
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      distance: 0,
      lastTime: performance.now(),
      swipeVel: 0,
    };

    if (stageRef.current?.setPointerCapture) {
      try {
        stageRef.current.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
    }
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return;
    if (dragRef.current.pointerId !== null && event.pointerId !== dragRef.current.pointerId) return;

    const now = performance.now();
    const dtMs = Math.max(8, now - dragRef.current.lastTime);
    const dx = event.clientX - dragRef.current.lastX;
    const dy = event.clientY - dragRef.current.lastY;
    dragRef.current.lastX = event.clientX;
    dragRef.current.lastY = event.clientY;
    dragRef.current.lastTime = now;
    dragRef.current.distance = Math.hypot(
      event.clientX - dragRef.current.startX,
      event.clientY - dragRef.current.startY,
    );

    // Support both sideways swipe and vertical up/down swipe on clothesline
    const dominantPx = Math.abs(dy) > Math.abs(dx) ? dy : dx;
    const sensitivity = dragRef.current.isTouch ? 0.0062 : 0.0036;
    const step = -dominantPx * sensitivity;
    targetIndexRef.current += step;
    dragRef.current.swipeVel = step / (dtMs * 0.001);
  };

  const handlePointerUp = (event) => {
    if (!dragRef.current.active) return;

    const wasTouch = dragRef.current.isTouch;
    const vel = dragRef.current.swipeVel;

    if (stageRef.current?.hasPointerCapture?.(event.pointerId)) {
      try {
        stageRef.current.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    dragRef.current.active = false;
    dragRef.current.pointerId = null;

    if (wasTouch && Math.abs(vel) > 0.25) {
      const coast = Math.max(-3, Math.min(3, vel * 0.16));
      targetIndexRef.current = Math.round(targetIndexRef.current + coast);
    } else {
      targetIndexRef.current = Math.round(targetIndexRef.current);
    }
  };

  const centerSlot = Math.round(renderState.offset);
  const activeIdx = mod(centerSlot, count);
  const activeItem = items[activeIdx] || items[0];
  const padNum = (n) => String(n).padStart(2, '0');

  // Render a sliding window of 9 slots (-4 .. +4) around the infinite offset
  const visibleSlots = [];
  for (let slot = centerSlot - 4; slot <= centerSlot + 4; slot += 1) {
    visibleSlots.push(slot);
  }

  return (
    <div className={`sg-page ${viewMode === 'gallery' ? 'sg-page--line' : 'sg-page--list'}`}>
      <Header />

      {/* Top-right [ GALLERY | LIST ] segmented pill */}
      <div className="sg-mode-toggle-bar" data-ui-lock>
        <div className="sg-segmented" role="group" aria-label="View mode">
          <button
            type="button"
            className={viewMode === 'gallery' ? 'is-active' : ''}
            onClick={() => setViewMode('gallery')}
          >
            GALLERY
          </button>
          <button
            type="button"
            className={viewMode === 'list' ? 'is-active' : ''}
            onClick={() => setViewMode('list')}
          >
            LIST
          </button>
        </div>
      </div>

      {viewMode === 'gallery' ? (
        <main
          ref={stageRef}
          className="sg-line-stage"
          onWheel={handleStageWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="sg-scene-grain" aria-hidden="true" />

          {isCollectionView && currentCollection && (
            <div
              className="sg-line-collection-head"
              data-ui-lock
              onPointerDown={(e) => e.stopPropagation()}
            >
              <TransitionLink to="/shop/prints" className="sg-back-mono">
                ← ALL PRINTS
              </TransitionLink>
              <h1 className="sg-display-sub">{currentCollection.title}</h1>
              <p className="sg-line-blurb">
                {storyExpanded
                  ? `${currentCollection.description} `
                  : `${currentCollection.description.slice(0, 108).replace(/\s+\S*$/, '')}… `}
                <button
                  type="button"
                  className="sg-read-more-btn"
                  onClick={() => setStoryExpanded((prev) => !prev)}
                >
                  {storyExpanded ? 'Read less −' : 'Read more +'}
                </button>
              </p>
            </div>
          )}

          {/* Catenary Clothesline SVG Wire */}
          <svg
            className="sg-line-wire"
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,12 Q720,76 1440,12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeOpacity="0.32"
            />
          </svg>

          {/* Infinite Modulo Hanging Sheets */}
          <div className="sg-line-track">
            {visibleSlots.map((slot) => {
              const itemIndex = mod(slot, count);
              const item = items[itemIndex];
              const delta = slot - renderState.offset;
              const absDelta = Math.abs(delta);
              if (absDelta > 3.9 || !item) {
                return null;
              }

              // Track upward catenary curve of the SVG wire across the screen
              const sagPx = -(delta * delta * 6.2);
              const scale = Math.max(0.74, 1 - absDelta * 0.11);
              const opacity = Math.max(0.25, 1 - absDelta * 0.25);
              const dragTilt = swayEnabled
                ? Math.max(-7, Math.min(7, -renderState.velocity * 2.2))
                : 0;
              const breeze = swayEnabled
                ? Math.sin(renderState.tick * 1.1 + itemIndex * 1.3) * 1.1
                : 0;
              const rotateDeg = dragTilt + breeze;
              const isCenter = slot === centerSlot;

              return (
                <div
                  key={slot}
                  className={`sg-sheet ${isCenter ? 'is-center' : ''}`}
                  style={{
                    transform: `translate3d(calc(-50% + (${delta} * clamp(210px, 22vw, 330px))), ${sagPx}px, 0) scale(${scale}) rotate(${rotateDeg}deg)`,
                    opacity,
                    zIndex: Math.round(20 - absDelta * 3),
                  }}
                  onClick={() => {
                    const tapTol = dragRef.current.isTouch ? 14 : 8;
                    if (dragRef.current.distance > tapTol) return;
                    if (isCenter) {
                      navigate(item.href);
                    } else {
                      targetIndexRef.current = slot;
                    }
                  }}
                >
                  <span className="sg-sheet-peg" aria-hidden="true" />
                  <div className="sg-sheet-media">
                    <ArtworkImage artwork={item.artwork} className="sg-sheet-img" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom-left Active Print Title + Sway Toggle */}
          <div
            className="sg-line-bottom-left"
            data-ui-lock
            onPointerDown={(e) => e.stopPropagation()}
          >
            <h2 className="sg-line-title">{activeItem?.title}</h2>
            <TransitionLink to={activeItem?.href || '/shop/prints'} className="sg-line-sub">
              {activeItem?.subtitle}
            </TransitionLink>

            <label className="sg-sway-toggle">
              <input
                type="checkbox"
                checked={swayEnabled}
                onChange={(e) => setSwayEnabled(e.target.checked)}
              />
              <span className="sg-sway-pill" aria-hidden="true">
                <span />
              </span>
              <span className="sg-mono-dim">SWAY</span>
            </label>
          </div>

          {/* Bottom-right Index Counter & Drag Hint */}
          <div
            className="sg-line-bottom-right"
            data-ui-lock
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="sg-line-counter">
              <span>{padNum(activeIdx + 1)}</span>
              <span className="sg-hairline" aria-hidden="true" />
              <span>{padNum(count)}</span>
            </div>
            <span className="sg-mono-dim sg-line-hint">
              {isCollectionView ? 'TAP CENTER SHEET TO BUY' : 'SCROLL OR DRAG INFINITE LINE'}
            </span>
          </div>
        </main>
      ) : (
        <main className="sg-editorial-main">
          <div className="sg-list-container">
            {isCollectionView && currentCollection ? (
              <header className="sg-list-header">
                <TransitionLink to="/shop/prints" className="sg-back-mono">
                  ← ALL PRINTS
                </TransitionLink>
                <h1 className="sg-display-title">{currentCollection.title}</h1>
                <p className="sg-collection-intro">{currentCollection.description}</p>
              </header>
            ) : (
              <header className="sg-list-header">
                <h1 className="sg-display-title">PRINTS</h1>
                <p className="sg-collection-intro">
                  All {count} framed editions and studio studies from the 3D gallery.
                </p>
              </header>
            )}

            <ul className="sg-rows">
              {items.map((item) => (
                <li key={item.key}>
                  <TransitionLink to={item.href} className="sg-row">
                    <ArtworkImage artwork={item.artwork} className="sg-row-thumb" />
                    <div className="sg-row-body">
                      <span className="sg-row-title">{item.title}</span>
                      <span className="sg-mono-dim">{item.collectionTitle}</span>
                    </div>
                    <span className="sg-row-price">
                      {formatMoney(item.priceUsd, currency, { decimals: 0 })}
                    </span>
                    <span className="sg-row-arrow" aria-hidden="true">→</span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
          <Footer />
        </main>
      )}
    </div>
  );
}
