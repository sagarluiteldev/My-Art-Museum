import { forwardRef, useRef, useImperativeHandle } from 'react';
import { useLocation } from 'react-router-dom';
import { TransitionLink } from './PageTransition';
import { gsap, useGSAP } from '../lib/gsap';

const Header = forwardRef(function Header(_props, ref) {
  const headerRef = useRef(null);
  const location = useLocation();
  const isMuseum = location.pathname === '/museum';

  // Expose the DOM node to the parent via ref
  useImperativeHandle(ref, () => headerRef.current, []);

  useGSAP(
    () => {
      if (isMuseum) return; // Defer to parent page timeline on the 3D museum page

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
      className={`site-header ${isMuseum ? 'site-header--immersive' : 'site-header--gallery'}`}
    >
      <div className="header-inner">
        <TransitionLink to="/" className="header-brand">
          <span className="header-brand-overline">Sagar Art Museum</span>
          <span className="header-brand-title">Exhibition Gateway</span>
        </TransitionLink>

        <nav className="header-nav" aria-label="Primary">
          <TransitionLink to="/" className={`header-nav-link ${location.pathname === '/' ? 'is-active' : ''}`}>
            <span className="header-nav-index">01</span>
            <span>Home</span>
          </TransitionLink>
          <TransitionLink to="/museum" className={`header-nav-link ${location.pathname === '/museum' ? 'is-active' : ''}`}>
            <span className="header-nav-index">02</span>
            <span>3D Museum</span>
          </TransitionLink>
          <TransitionLink to="/gallery" className={`header-nav-link ${location.pathname === '/gallery' ? 'is-active' : ''}`}>
            <span className="header-nav-index">03</span>
            <span>Gallery Info</span>
          </TransitionLink>
        </nav>

        <TransitionLink
          to={isMuseum ? '/' : '/museum'}
          className="header-cta"
        >
          {isMuseum ? 'Exit 3D View' : 'Enter 3D Museum'}
        </TransitionLink>
      </div>

      <div className="header-stroke" aria-hidden="true" />
    </header>
  );
});

export default Header;
