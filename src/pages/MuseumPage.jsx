import {
  startTransition,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  galleryCollections,
  getArtworksByCollection,
} from '../data/museumData';
import { useGallery } from '../context/GalleryContext';
import { TransitionLink } from '../components/PageTransition';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ArtworkImage from '../components/ArtworkImage';

export default function MuseumPage() {
  const canvasRef = useRef(null);
  const experienceRef = useRef(null);
  const navigate = useNavigate();
  const { theme } = useGallery();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const [viewMode, setViewMode] = useState('gallery'); // 'gallery' | 'list'
  const [hoverInfo, setHoverInfo] = useState(null);
  const [activeCollection, setActiveCollection] = useState(galleryCollections[0]);
  const [hasInteracted, setHasInteracted] = useState(false);

  const callbacksRef = useRef({
    onHoverChange: (info) => {
      setHoverInfo(info);
    },
    onOpenArtwork: (artwork) => {
      if (!artwork) return;
      navigate(`/shop/prints/${artwork.collectionSlug}/${artwork.slug}`);
    },
    onActiveCollectionChange: (col) => {
      startTransition(() => {
        setActiveCollection(col);
      });
    },
    onNavigationChange: (nav) => {
      if (nav.hasInteracted) {
        setHasInteracted(true);
      }
    },
  });

  useEffect(() => {
    if (viewMode !== 'gallery' || !canvasRef.current) {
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
        onHoverChange: (info) => callbacksRef.current.onHoverChange(info),
        onOpenArtwork: (art) => callbacksRef.current.onOpenArtwork(art),
        onActiveCollectionChange: (col) => callbacksRef.current.onActiveCollectionChange(col),
        onNavigationChange: (nav) => callbacksRef.current.onNavigationChange(nav),
        reducedMotion,
      });

      experienceRef.current = instance;
      instance.setTheme(themeRef.current);
    });

    return () => {
      isMounted = false;
      experienceRef.current?.destroy?.();
      experienceRef.current = null;
      setHoverInfo(null);
    };
  }, [viewMode]);

  useEffect(() => {
    experienceRef.current?.setTheme?.(theme);
  }, [theme]);

  return (
    <div className={`sg-page ${viewMode === 'gallery' ? 'sg-page--3d' : 'sg-page--list'}`}>
      <Header />

      {/* Top-right [ GALLERY | LIST ] segmented pill toggle */}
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
        <div className="sg-scene" data-museum-theme={theme}>
          <div className="sg-scene-grain" aria-hidden="true" />
          <div className="sg-scene-veil" aria-hidden="true" />

          <canvas
            className="sg-scene-canvas"
            ref={canvasRef}
            aria-label="3D Painting Gallery Corridor"
          />

          {/* Floating cursor tooltip ("Look closer" -> "Open the print") */}
          {hoverInfo && hoverInfo.x > 0 && hoverInfo.y > 0 && (
            <div
              className="sg-cursor-pill"
              style={{
                transform: `translate3d(${hoverInfo.x + 16}px, ${hoverInfo.y - 12}px, 0)`,
              }}
              aria-hidden="true"
            >
              {hoverInfo.cursorLabel}
            </div>
          )}

          {/* Bottom-center active collection OR focused painting banner */}
          <div className="sg-corridor-caption" data-ui-lock>
            {hoverInfo?.focused && hoverInfo?.artwork ? (
              <>
                <span className="sg-mono-dim">NOW VIEWING</span>
                <h1 className="sg-corridor-collection">{hoverInfo.artwork.title}</h1>
                <div className="sg-corridor-focus-actions">
                  <TransitionLink
                    to={`/shop/prints/${hoverInfo.artwork.collectionSlug}/${hoverInfo.artwork.slug}`}
                    className="sg-corridor-enter"
                  >
                    OPEN THE PRINT →
                  </TransitionLink>
                  <button
                    type="button"
                    className="sg-corridor-back"
                    onClick={() => experienceRef.current?.closeFocus?.()}
                  >
                    BACK TO CORRIDOR
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="sg-mono-dim">YOU ARE WALKING PAST</span>
                <h1 className="sg-corridor-collection">{activeCollection.title}</h1>
                <TransitionLink
                  to={`/shop/prints/${activeCollection.slug}`}
                  className="sg-corridor-enter"
                >
                  ENTER THE COLLECTION →
                </TransitionLink>
                <span className="sg-mobile-touch-hint">
                  SWIPE UP/DOWN OR SIDEWAYS · TAP A PAINTING
                </span>
              </>
            )}
          </div>

          {/* Bottom-right circular step buttons & hints */}
          <div
            className="sg-corridor-nav"
            data-ui-lock
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="sg-circle-btns">
              <button
                type="button"
                className="sg-circle-btn"
                aria-label="Walk backward"
                onClick={(e) => {
                  e.stopPropagation();
                  experienceRef.current?.stepAngle?.(-0.28);
                }}
              >
                ←
              </button>
              <button
                type="button"
                className="sg-circle-btn"
                aria-label="Walk forward"
                onClick={(e) => {
                  e.stopPropagation();
                  experienceRef.current?.stepAngle?.(0.28);
                }}
              >
                →
              </button>
            </div>
            <div className={`sg-corridor-hints ${hasInteracted ? 'is-dimmed' : ''}`}>
              <span>SCROLL OR DRAG TO WALK ROUND</span>
              <span>CLICK A PAINTING TO LOOK CLOSER</span>
            </div>
          </div>
        </div>
      ) : (
        <main className="sg-editorial-main">
          <div className="sg-list-container">
            <div className="sg-list-hero-head">
              <h1 className="sg-display-title">SAGAR GALLERY</h1>
              <p className="sg-list-subtitle">
                Original paintings and limited archival print editions.
              </p>
            </div>

            {galleryCollections.map((collection) => {
              const items = getArtworksByCollection(collection.slug);
              return (
                <section key={collection.slug} className="sg-archive-section">
                  <header className="sg-archive-section-head">
                    <div>
                      <span className="sg-mono-dim">{items.length} PRINTS</span>
                      <h2 className="sg-archive-col-title">{collection.title}</h2>
                    </div>
                    <TransitionLink
                      to={`/shop/prints/${collection.slug}`}
                      className="sg-archive-all-link"
                    >
                      ALL {items.length} →
                    </TransitionLink>
                  </header>

                  <ul className="sg-rows">
                    {items.map((art) => (
                      <li key={art.slug}>
                        <TransitionLink
                          to={`/shop/prints/${art.collectionSlug}/${art.slug}`}
                          className="sg-row"
                        >
                          <ArtworkImage artwork={art} className="sg-row-thumb" />
                          <div className="sg-row-body">
                            <span className="sg-row-title">{art.title}</span>
                            <span className="sg-mono-dim">{art.collectionTitle}</span>
                          </div>
                          <span className="sg-row-arrow" aria-hidden="true">→</span>
                        </TransitionLink>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
          <Footer />
        </main>
      )}
    </div>
  );
}
