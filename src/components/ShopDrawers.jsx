import { useEffect, useState } from 'react';
import {
  formatMoney,
  galleryCollections,
  shopArtworks,
} from '../data/museumData';
import { useGallery } from '../context/GalleryContext';
import { TransitionLink } from './PageTransition';
import ArtworkImage from './ArtworkImage';

export default function ShopDrawers() {
  const {
    currency,
    bag,
    bagSubtotalUsd,
    updateBagQty,
    removeFromBag,
    clearBag,
    isBagOpen,
    setIsBagOpen,
    isSearchOpen,
    setIsSearchOpen,
    savedSlugs,
    toggleSaved,
    isSavedOpen,
    setIsSavedOpen,
  } = useGallery();

  const [query, setQuery] = useState('');
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsBagOpen(false);
        setIsSearchOpen(false);
        setIsSavedOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setIsBagOpen, setIsSavedOpen, setIsSearchOpen]);

  const savedArtworks = shopArtworks.filter((art) => savedSlugs.includes(art.slug));
  const normalizedQuery = query.trim().toLowerCase();
  const filteredArtworks = normalizedQuery
    ? shopArtworks.filter(
        (art) =>
          art.title.toLowerCase().includes(normalizedQuery) ||
          art.collectionTitle.toLowerCase().includes(normalizedQuery),
      )
    : shopArtworks.slice(0, 6);

  const filteredCollections = normalizedQuery
    ? galleryCollections.filter((col) => col.title.toLowerCase().includes(normalizedQuery))
    : galleryCollections;

  return (
    <>
      {/* ── Shopping Bag Slide-Over Drawer ── */}
      {isBagOpen && (
        <div className="sg-drawer-backdrop" onClick={() => setIsBagOpen(false)} data-ui-lock>
          <aside
            className="sg-drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
          >
            <div className="sg-drawer-head">
              <h2 className="sg-drawer-title">YOUR BAG</h2>
              <button
                type="button"
                className="sg-icon-btn"
                onClick={() => setIsBagOpen(false)}
                aria-label="Close shopping bag"
              >
                ✕
              </button>
            </div>

            {checkedOut ? (
              <div className="sg-bag-empty">
                <p>Order inquiry received. Our studio team will confirm print production and shipping shortly.</p>
                <button
                  type="button"
                  className="sg-btn-solid"
                  onClick={() => {
                    setCheckedOut(false);
                    setIsBagOpen(false);
                  }}
                >
                  CONTINUE BROWSING
                </button>
              </div>
            ) : bag.length === 0 ? (
              <div className="sg-bag-empty">
                <p>Your bag is currently empty.</p>
                <TransitionLink
                  to="/shop/prints"
                  className="sg-btn-solid"
                  onClick={() => setIsBagOpen(false)}
                >
                  EXPLORE PRINTS
                </TransitionLink>
              </div>
            ) : (
              <>
                <ul className="sg-bag-items">
                  {bag.map((item) => (
                    <li key={item.id} className="sg-bag-item">
                      <ArtworkImage artwork={item} className="sg-bag-thumb" />
                      <div className="sg-bag-info">
                        <div className="sg-bag-item-top">
                          <strong>{item.title}</strong>
                          <span>{formatMoney(item.unitPriceUsd * item.quantity, currency)}</span>
                        </div>
                        <p className="sg-mono-dim">
                          {item.sizeLabel} · {item.paperLabel}
                        </p>
                        <p className="sg-mono-dim">
                          {item.signatureLabel} · {item.frameLabel}
                          {item.frameColourLabel ? ` (${item.frameColourLabel})` : ''}
                        </p>
                        <div className="sg-bag-actions">
                          <div className="sg-bag-qty">
                            <button
                              type="button"
                              onClick={() => updateBagQty(item.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateBagQty(item.id, 1)}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            className="sg-remove-btn"
                            onClick={() => removeFromBag(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="sg-bag-footer">
                  <div className="sg-bag-subtotal">
                    <span>SUBTOTAL</span>
                    <strong>{formatMoney(bagSubtotalUsd, currency)}</strong>
                  </div>
                  <p className="sg-bag-tax-note">
                    Tax and shipping calculated at checkout.
                  </p>
                  <button
                    type="button"
                    className="sg-btn-solid"
                    onClick={() => {
                      clearBag();
                      setCheckedOut(true);
                    }}
                  >
                    PROCEED TO CHECKOUT
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {/* ── Saved Prints Drawer ── */}
      {isSavedOpen && (
        <div className="sg-drawer-backdrop" onClick={() => setIsSavedOpen(false)} data-ui-lock>
          <aside
            className="sg-drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Saved prints"
          >
            <div className="sg-drawer-head">
              <h2 className="sg-drawer-title">SAVED</h2>
              <button
                type="button"
                className="sg-icon-btn"
                onClick={() => setIsSavedOpen(false)}
                aria-label="Close saved prints"
              >
                ✕
              </button>
            </div>

            {savedArtworks.length === 0 ? (
              <div className="sg-bag-empty">
                <p>Bookmark any print to keep a shortlist here.</p>
                <TransitionLink
                  to="/shop/prints"
                  className="sg-btn-solid"
                  onClick={() => setIsSavedOpen(false)}
                >
                  BROWSE PRINTS
                </TransitionLink>
              </div>
            ) : (
              <ul className="sg-bag-items">
                {savedArtworks.map((art) => (
                  <li key={art.slug} className="sg-bag-item">
                    <ArtworkImage artwork={art} className="sg-bag-thumb" />
                    <div className="sg-bag-info">
                      <div className="sg-bag-item-top">
                        <TransitionLink
                          to={`/shop/prints/${art.collectionSlug}/${art.slug}`}
                          onClick={() => setIsSavedOpen(false)}
                        >
                          <strong>{art.title}</strong>
                        </TransitionLink>
                        <span>{formatMoney(art.priceUsd, currency)}</span>
                      </div>
                      <p className="sg-mono-dim">{art.collectionTitle}</p>
                      <button
                        type="button"
                        className="sg-remove-btn"
                        onClick={() => toggleSaved(art.slug)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}

      {/* ── Search Overlay (⌘K) ── */}
      {isSearchOpen && (
        <div className="sg-modal-backdrop" onClick={() => setIsSearchOpen(false)} data-ui-lock>
          <div
            className="sg-search-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Search prints and collections"
          >
            <div className="sg-search-input-row">
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search paintings or collections..."
                className="sg-search-input"
              />
              <button
                type="button"
                className="sg-icon-btn"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
              >
                ✕
              </button>
            </div>

            <div className="sg-search-results">
              {filteredCollections.length > 0 && (
                <div className="sg-search-group">
                  <span className="sg-mono-dim">COLLECTIONS</span>
                  <div className="sg-search-chips">
                    {filteredCollections.map((col) => (
                      <TransitionLink
                        key={col.slug}
                        to={`/shop/prints/${col.slug}`}
                        className="sg-search-chip"
                        onClick={() => setIsSearchOpen(false)}
                      >
                        {col.title}
                      </TransitionLink>
                    ))}
                  </div>
                </div>
              )}

              <div className="sg-search-group">
                <span className="sg-mono-dim">PRINTS</span>
                <ul className="sg-search-list">
                  {filteredArtworks.map((art) => (
                    <li key={art.slug}>
                      <TransitionLink
                        to={`/shop/prints/${art.collectionSlug}/${art.slug}`}
                        className="sg-search-row"
                        onClick={() => setIsSearchOpen(false)}
                      >
                        <ArtworkImage artwork={art} className="sg-search-thumb" />
                        <div className="sg-search-meta">
                          <strong>{art.title}</strong>
                          <span className="sg-mono-dim">{art.collectionTitle}</span>
                        </div>
                        <span className="sg-search-price">
                          {formatMoney(art.priceUsd, currency, { decimals: 0 })}
                        </span>
                      </TransitionLink>
                    </li>
                  ))}
                  {filteredArtworks.length === 0 && (
                    <li className="sg-mono-dim" style={{ padding: '1rem 0' }}>
                      No prints matched &ldquo;{query}&rdquo;.
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
