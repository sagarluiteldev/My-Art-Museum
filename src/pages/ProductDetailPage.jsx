import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  formatMoney,
  FRAME_COLOURS,
  FRAME_OPTIONS,
  getArtworkBySlug,
  getCollectionBySlug,
  PAPER_OPTIONS,
  shopArtworks,
  SIGNATURE_OPTIONS,
  SIZE_OPTIONS,
} from '../data/museumData';
import { useGallery } from '../context/GalleryContext';
import { TransitionLink } from '../components/PageTransition';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ArtworkImage from '../components/ArtworkImage';

export default function ProductDetailPage() {
  const { collectionSlug, productSlug } = useParams();
  const { currency, addToBag, toggleSaved, isSaved } = useGallery();

  const artwork = useMemo(
    () => getArtworkBySlug(collectionSlug, productSlug) || shopArtworks[0],
    [collectionSlug, productSlug],
  );
  const collection = useMemo(
    () => getCollectionBySlug(artwork.collectionSlug),
    [artwork.collectionSlug],
  );

  const [paperId, setPaperId] = useState('budget');
  const [sizeId, setSizeId] = useState('a3');
  const [signatureId, setSignatureId] = useState('unsigned');
  const [frameId, setFrameId] = useState('unframed');
  const [frameColourId, setFrameColourId] = useState('black');
  const [quantity, setQuantity] = useState(1);
  const [blurbExpanded, setBlurbExpanded] = useState(false);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const paper = PAPER_OPTIONS.find((p) => p.id === paperId) || PAPER_OPTIONS[0];
  const size = SIZE_OPTIONS.find((s) => s.id === sizeId) || SIZE_OPTIONS[0];
  const signature = SIGNATURE_OPTIONS.find((s) => s.id === signatureId) || SIGNATURE_OPTIONS[0];
  const frame = FRAME_OPTIONS.find((f) => f.id === frameId) || FRAME_OPTIONS[0];
  const frameColour = FRAME_COLOURS.find((c) => c.id === frameColourId) || FRAME_COLOURS[0];

  const isFramed = frameId !== 'unframed';

  // Cross-option dependency rules matching shutabug.com:
  // Selecting Signed or a Frame upgrades Budget Art Paper -> Giclée Fine Art Paper
  const handleSelectPaper = (nextId) => {
    setPaperId(nextId);
    if (nextId === 'budget' && (signatureId === 'signed' || frameId !== 'unframed')) {
      setSignatureId('unsigned');
      setFrameId('unframed');
    }
  };

  const handleSelectSignature = (nextId) => {
    setSignatureId(nextId);
    if (nextId === 'signed' && paperId === 'budget') {
      setPaperId('giclee');
    }
  };

  const handleSelectFrame = (nextId) => {
    setFrameId(nextId);
    if (nextId !== 'unframed' && paperId === 'budget') {
      setPaperId('giclee');
    }
  };

  const unitPriceUsd =
    (artwork.priceUsd || 50) +
    paper.addUsd +
    size.addUsd +
    signature.addUsd +
    frame.addUsd;

  const saved = isSaved(artwork.slug);

  const relatedArtworks = useMemo(() => {
    const others = shopArtworks.filter((item) => item.slug !== artwork.slug);
    const sameCollection = others.filter((item) => item.collectionSlug === artwork.collectionSlug);
    const rest = others.filter((item) => item.collectionSlug !== artwork.collectionSlug);
    return [...sameCollection, ...rest].slice(0, 4);
  }, [artwork]);

  const handleAddToBag = () => {
    addToBag({
      slug: artwork.slug,
      collectionSlug: artwork.collectionSlug,
      title: artwork.title,
      url: artwork.url,
      palette: artwork.palette,
      unitPriceUsd,
      paper: paper.id,
      paperLabel: paper.label,
      size: size.id,
      sizeLabel: size.label,
      signature: signature.id,
      signatureLabel: signature.label,
      frame: frame.id,
      frameLabel: frame.label,
      frameColour: isFramed ? frameColour.id : null,
      frameColourLabel: isFramed ? frameColour.label : null,
      quantity,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const aspectRatio = artwork.width && artwork.height ? artwork.width / artwork.height : 0.75;
  const fullBlurb = artwork.blurb || artwork.desc;
  const isLongBlurb = fullBlurb.length > 130;

  return (
    <div className="sg-page sg-page--product">
      <Header />

      <main className="sg-product-main">
        <section className="sg-product-split">
          {/* ── Left Sticky Artwork Column ── */}
          <div className="sg-product-media-col">
            <div className="sg-product-media-sticky">
              <div
                className={`sg-product-shot-wrap sg-frame-${frameId} sg-frame-col-${frameColourId}`}
                style={{ '--shot-ratio': aspectRatio }}
              >
                <div className="sg-product-shot-inner">
                  <ArtworkImage artwork={artwork} className="sg-product-shot-img" />
                </div>
              </div>

              <div className="sg-shot-bar">
                <span className="sg-shot-counter">1/1</span>

                <button
                  type="button"
                  className="sg-view-room-btn"
                  onClick={() => setRoomModalOpen(true)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z" strokeLinejoin="round" />
                    <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" strokeLinejoin="round" />
                  </svg>
                  <span>View In Room</span>
                </button>

                <button
                  type="button"
                  className="sg-icon-btn"
                  aria-label={saved ? 'Remove from saved' : 'Save print'}
                  onClick={() => toggleSaved(artwork.slug)}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill={saved ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* ── Right Scrollable Product Configurator ── */}
          <div className="sg-product-info-col">
            <header className="sg-product-head">
              <TransitionLink
                to={`/shop/prints/${collection.slug}`}
                className="sg-product-back"
              >
                ← Prints
              </TransitionLink>

              <h1 className="sg-product-collection">{collection.title}</h1>
              <p className="sg-product-title">{artwork.title}</p>

              <p className="sg-product-blurb">
                {blurbExpanded || !isLongBlurb
                  ? `${fullBlurb}${isLongBlurb ? ' ' : ''}`
                  : `${fullBlurb.slice(0, 128).replace(/\s+\S*$/, '')}… `}
                {isLongBlurb && (
                  <button
                    type="button"
                    className="sg-read-more-btn"
                    onClick={() => setBlurbExpanded((prev) => !prev)}
                  >
                    {blurbExpanded ? 'Read less −' : 'Read more +'}
                  </button>
                )}
              </p>
            </header>

            <div className="sg-product-price-block">
              <p className="sg-product-price">{formatMoney(unitPriceUsd, currency)}</p>
              <div className="sg-edition-badge">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <circle cx="12" cy="12" r="9.5" />
                  <path d="M12 6.8l1.45 3.1 3.4.45-2.5 2.38.62 3.37L12 14.45 9.03 16.1l.62-3.37-2.5-2.38 3.4-.45L12 6.8Z" strokeLinejoin="round" />
                </svg>
                <span>Limited Edition of {artwork.editionSize || 100}</span>
              </div>
              <p className="sg-tax-note">
                Shop prices exclude tax. Applicable tax is calculated from your delivery address and added at checkout.
              </p>
            </div>

            {/* ── Variant Selectors ── */}
            <div className="sg-variants">
              {/* PAPER */}
              <div className="sg-variant-group">
                <div className="sg-variant-label">
                  <span className="sg-variant-key">PAPER:</span>
                  <span className="sg-variant-val">{paper.label}</span>
                </div>
                <div className="sg-chip-row">
                  {PAPER_OPTIONS.map((opt) => {
                    const isSelected = paperId === opt.id;
                    const switchesDeps =
                      opt.id === 'budget' && (signatureId === 'signed' || isFramed);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`sg-chip ${isSelected ? 'is-on' : ''} ${switchesDeps ? 'is-moves' : ''}`}
                        onClick={() => handleSelectPaper(opt.id)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SIZE (Chips on desktop, native <select> on mobile) */}
              <div className="sg-variant-group">
                <div className="sg-variant-label">
                  <span className="sg-variant-key">SIZE:</span>
                  <span className="sg-variant-val">{size.label}</span>
                </div>
                <div className="sg-chip-row sg-size-chips-desktop">
                  {SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`sg-chip ${sizeId === opt.id ? 'is-on' : ''}`}
                      onClick={() => setSizeId(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="sg-size-select-mobile">
                  <select
                    value={sizeId}
                    onChange={(e) => setSizeId(e.target.value)}
                    aria-label="Select print size"
                    className="sg-mobile-select"
                  >
                    {SIZE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <span className="sg-mobile-select-chevron" aria-hidden="true">⌄</span>
                </div>
              </div>

              {/* SIGNATURE */}
              <div className="sg-variant-group">
                <div className="sg-variant-label">
                  <span className="sg-variant-key">SIGNATURE:</span>
                  <span className="sg-variant-val">{signature.label}</span>
                </div>
                <div className="sg-chip-row">
                  {SIGNATURE_OPTIONS.map((opt) => {
                    const isSelected = signatureId === opt.id;
                    const movesPaper = opt.id === 'signed' && paperId === 'budget';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`sg-chip ${isSelected ? 'is-on' : ''} ${movesPaper ? 'is-moves' : ''}`}
                        onClick={() => handleSelectSignature(opt.id)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* FRAME */}
              <div className="sg-variant-group">
                <div className="sg-variant-label">
                  <span className="sg-variant-key">FRAME:</span>
                  <span className="sg-variant-val">{frame.label}</span>
                </div>
                <div className="sg-chip-row">
                  {FRAME_OPTIONS.map((opt) => {
                    const isSelected = frameId === opt.id;
                    const movesPaper = opt.id !== 'unframed' && paperId === 'budget';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`sg-chip sg-frame-chip ${isSelected ? 'is-on' : ''} ${movesPaper ? 'is-moves' : ''}`}
                        onClick={() => handleSelectFrame(opt.id)}
                      >
                        <span className={`sg-frame-preview sg-frame-preview--${opt.id}`} aria-hidden="true">
                          <span className="sg-frame-preview-art" />
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CONDITIONAL FRAME COLOUR */}
              {isFramed && (
                <div className="sg-variant-group">
                  <div className="sg-variant-label">
                    <span className="sg-variant-key">FRAME COLOUR:</span>
                    <span className="sg-variant-val">{frameColour.label}</span>
                  </div>
                  <div className="sg-chip-row">
                    {FRAME_COLOURS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`sg-chip sg-swatch-chip ${frameColourId === opt.id ? 'is-on' : ''}`}
                        onClick={() => setFrameColourId(opt.id)}
                      >
                        <span
                          className="sg-swatch-dot"
                          style={{ background: opt.hex }}
                          aria-hidden="true"
                        />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Quantity + ADD TO BAG ── */}
            <div className="sg-buy-row">
              <div className="sg-qty-stepper" role="group" aria-label="Quantity">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="sg-add-to-bag-btn"
                onClick={handleAddToBag}
              >
                {addedFeedback ? 'ADDED TO BAG ✓' : 'ADD TO BAG'}
              </button>
            </div>

            {/* ── Expandable Native <details> Accordions ── */}
            <div className="sg-accordions">
              <details className="sg-accordion">
                <summary className="sg-accordion-summary">
                  <span>Paper &amp; Sizes</span>
                  <span className="sg-accordion-icon" aria-hidden="true" />
                </summary>
                <div className="sg-accordion-body">
                  <p>
                    <strong>Budget Art Paper:</strong> Smooth 200gsm matte satin stock ideal for crisp colour saturation.
                  </p>
                  <p>
                    <strong>Giclée Fine Art Paper:</strong> 308gsm archival cotton rag with gentle surface texture and 100+ year museum lightfastness.
                  </p>
                  <p>
                    <strong>Hahnemühle Photo Rag:</strong> Heavyweight 310gsm museum rag with deep blacks and gallery-grade tactile finish.
                  </p>
                </div>
              </details>

              <details className="sg-accordion">
                <summary className="sg-accordion-summary">
                  <span>Delivery Info</span>
                  <span className="sg-accordion-icon" aria-hidden="true" />
                </summary>
                <div className="sg-accordion-body">
                  <p>
                    Each print is produced to order in our studio within 3–5 business days. Unframed A3–A0 prints ship in reinforced archival tubes; framed editions arrive ready to hang in custom-cushioned boxes.
                  </p>
                </div>
              </details>

              <details className="sg-accordion">
                <summary className="sg-accordion-summary">
                  <span>Returns Policy</span>
                  <span className="sg-accordion-icon" aria-hidden="true" />
                </summary>
                <div className="sg-accordion-body">
                  <ul>
                    <li>Returns accepted within 30 days of delivery for unblemished editions in original packaging.</li>
                    <li>If any artwork arrives damaged in transit, send a photo within 7 days for an immediate complimentary replacement.</li>
                  </ul>
                </div>
              </details>
            </div>

            {/* ── GET THE COLLECTION ── */}
            <div className="sg-get-collection">
              <h2>GET THE COLLECTION</h2>
              <div className="sg-cross-cards">
                <TransitionLink
                  to={`/shop/prints/${collection.slug}`}
                  className="sg-cross-card"
                >
                  <div className="sg-cross-card-media">
                    <ArtworkImage artwork={artwork} className="sg-cross-card-img" />
                  </div>
                  <div className="sg-cross-card-foot">
                    <span>{collection.title.toUpperCase()}</span>
                    <span aria-hidden="true">↗</span>
                  </div>
                </TransitionLink>

                <TransitionLink
                  to="/shop/prints"
                  className="sg-cross-card"
                >
                  <div className="sg-cross-card-media sg-cross-card-media--tilt">
                    <ArtworkImage artwork={artwork} className="sg-cross-card-img" />
                  </div>
                  <div className="sg-cross-card-foot">
                    <span>ALL EDITIONS</span>
                    <span aria-hidden="true">↗</span>
                  </div>
                </TransitionLink>
              </div>
            </div>
          </div>
        </section>

        {/* ── YOU MAY ALSO LIKE (4-column grid) ── */}
        <section className="sg-related">
          <h2>YOU MAY ALSO LIKE</h2>
          <div className="sg-related-grid">
            {relatedArtworks.map((item) => (
              <TransitionLink
                key={item.slug}
                to={`/shop/prints/${item.collectionSlug}/${item.slug}`}
                className="sg-related-tile"
              >
                <div className="sg-related-img-wrap">
                  <ArtworkImage artwork={item} className="sg-related-img" />
                </div>
                <span className="sg-related-name">{item.title}</span>
                <span className="sg-related-cat">Prints</span>
              </TransitionLink>
            ))}
          </div>
        </section>
      </main>

      <Footer />

      {/* ── "SEE IT ON YOUR WALL" Modal ── */}
      {roomModalOpen && (
        <div className="sg-modal-backdrop" onClick={() => setRoomModalOpen(false)} data-ui-lock>
          <div
            className="sg-room-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="View artwork in room"
          >
            <div className="sg-drawer-head">
              <span className="sg-mono-dim">SEE IT ON YOUR WALL</span>
              <button
                type="button"
                className="sg-icon-btn"
                onClick={() => setRoomModalOpen(false)}
                aria-label="Close room preview"
              >
                ✕
              </button>
            </div>
            <div className="sg-room-wall-stage">
              <div
                className={`sg-room-art-preview sg-frame-${frameId} sg-frame-col-${frameColourId}`}
                style={{
                  '--shot-ratio': aspectRatio,
                  width: sizeId === 'a0' ? '38%' : sizeId === 'a1' ? '31%' : sizeId === 'a2' ? '25%' : '20%',
                }}
              >
                <ArtworkImage artwork={artwork} className="sg-room-art-img" />
              </div>
              <div className="sg-room-sofa" aria-hidden="true" />
            </div>
            <div className="sg-room-meta">
              <span>{artwork.title}</span>
              <span className="sg-mono-dim">
                {size.label} · {frame.label}
                {isFramed ? ` (${frameColour.label})` : ''}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
