import { forwardRef, useRef, useImperativeHandle } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gsap, useGSAP } from '../lib/gsap';

const Header = forwardRef(function Header(_props, ref) {
  const headerRef = useRef(null);
  const location = useLocation();
  const isHome = location.pathname === '/';

  // Expose the DOM node to the parent via ref
  useImperativeHandle(ref, () => headerRef.current, []);

  useGSAP(
    () => {
      gsap.from(headerRef.current, {
        y: -40,
        autoAlpha: 0,
        duration: 1.1,
        ease: 'museum-reveal',
        delay: 0.25,
        clearProps: 'transform',
      });

      gsap.from('.header-nav-link', {
        y: -20,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'museum-reveal',
        stagger: 0.08,
        delay: 0.5,
      });
    },
    { scope: headerRef },
  );

  return (
    <header
      ref={headerRef}
      className={`site-header ${isHome ? 'site-header--immersive' : 'site-header--gallery'}`}
    >
      <div className="header-inner">
        <Link to="/" className="header-brand">
          <span className="header-brand-overline">Sagar Art Museum</span>
          <span className="header-brand-title">Immersive Experience</span>
        </Link>

        <nav className="header-nav" aria-label="Primary">
          <Link to="/" className={`header-nav-link ${isHome ? 'is-active' : ''}`}>
            <span className="header-nav-index">01</span>
            <span>Museum</span>
          </Link>
          <Link to="/gallery" className={`header-nav-link ${!isHome ? 'is-active' : ''}`}>
            <span className="header-nav-index">02</span>
            <span>Gallery</span>
          </Link>
        </nav>

        <Link
          to={isHome ? '/gallery' : '/'}
          className="header-cta"
        >
          {isHome ? 'View Collection' : 'Enter Museum'}
        </Link>
      </div>

      <div className="header-stroke" aria-hidden="true" />
    </header>
  );
});

export default Header;
