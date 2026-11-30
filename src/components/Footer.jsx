import { useState } from 'react';

const POLICY_COPY = {
  Privacy: 'Sagar Gallery stores your shopping bag, currency, and saved prints locally in your browser without third-party tracking.',
  Terms: 'All prints are limited studio editions produced to order. Artwork copyrights remain with Sagar Gallery.',
  Shipping: 'Standard tracked delivery takes 4–8 business days globally. Framed prints arrive in custom reinforced protective crating.',
};

export default function Footer() {
  const [openPolicy, setOpenPolicy] = useState(null);

  return (
    <footer className="sg-footer" data-ui-lock>
      <div className="sg-footer-copy">&copy; Sagar Gallery. 2026</div>

      <div className="sg-footer-socials" aria-label="Social links">
        <a href="#x" onClick={(e) => e.preventDefault()} aria-label="X">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
        <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </a>
        <a href="#tiktok" onClick={(e) => e.preventDefault()} aria-label="TikTok">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2 6.34 6.34 0 0 0 9.49 21.54a6.34 6.34 0 0 0 6.34-6.34V8.87a8.26 8.26 0 0 0 4.76 1.5v-3.4a4.85 4.85 0 0 1-1-.28Z" />
          </svg>
        </a>
      </div>

      <div className="sg-footer-policies">
        <span>Policies: </span>
        {Object.keys(POLICY_COPY).map((policy, index) => (
          <span key={policy}>
            {index > 0 && (index === 2 ? ' and ' : ', ')}
            <button
              type="button"
              className="sg-policy-link"
              onClick={() => setOpenPolicy(policy)}
            >
              {policy}
            </button>
          </span>
        ))}
      </div>

      {openPolicy && (
        <div className="sg-modal-backdrop" onClick={() => setOpenPolicy(null)}>
          <div className="sg-modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`${openPolicy} policy`}>
            <div className="sg-drawer-head">
              <span className="sg-mono-dim">{openPolicy.toUpperCase()} POLICY</span>
              <button type="button" className="sg-icon-btn" onClick={() => setOpenPolicy(null)} aria-label="Close">
                ✕
              </button>
            </div>
            <p className="sg-modal-body">{POLICY_COPY[openPolicy]}</p>
          </div>
        </div>
      )}
    </footer>
  );
}
