import { useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { gsap } from '../lib/gsap';

export default function PageTransition({ children }) {
  const location = useLocation();
  const overlayRef = useRef(null);
  const contentRef = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const overlay = overlayRef.current;
    const content = contentRef.current;
    if (!overlay || !content) return;

    // Reset scroll position precisely when page mounts
    window.scrollTo(0, 0);

    if (isFirstRender.current) {
      isFirstRender.current = false;
      // First load: clean fade-in of content
      gsap.set(content, { autoAlpha: 0 });
      gsap.to(content, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' });
      return;
    }

    // Check if the overlay is currently covering the screen
    const currentScaleY = gsap.getProperty(overlay, 'scaleY') ?? 0;

    if (currentScaleY > 0.5) {
      // The exit animation ran and covered the screen. Slide overlay down to open.
      gsap.timeline()
        .set(content, { autoAlpha: 0 })
        .set(overlay, { transformOrigin: 'top center' })
        .to(overlay, {
          scaleY: 0,
          duration: 0.55,
          ease: 'power3.inOut',
          delay: 0.05,
        })
        .to(
          content,
          {
            autoAlpha: 1,
            duration: 0.45,
            ease: 'power2.out',
          },
          '-=0.3'
        );
    } else {
      // Browser back/forward navigation. Fade-in for a clean change.
      gsap.timeline()
        .set(content, { autoAlpha: 0 })
        .to(content, {
          autoAlpha: 1,
          duration: 0.45,
          ease: 'power2.out',
        });
    }
  }, [location.pathname]);

  return (
    <>
      <div ref={overlayRef} className="page-transition-overlay" aria-hidden="true">
        <div className="page-transition-brush" />
      </div>
      <div ref={contentRef}>{children}</div>
    </>
  );
}

export function TransitionLink({ to, children, className, ...props }) {
  const navigate = useNavigate();

  const handleClick = (e) => {
    // Standard browser modifier key handling (open in new tab etc.)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) {
      return;
    }

    e.preventDefault();
    const overlay = document.querySelector('.page-transition-overlay');
    if (!overlay) {
      navigate(to);
      return;
    }

    // Play exit animation (slide up to cover screen)
    gsap.timeline()
      .set(overlay, { scaleY: 0, transformOrigin: 'bottom center' })
      .to(overlay, {
        scaleY: 1,
        duration: 0.5,
        ease: 'power3.inOut',
        onComplete: () => {
          // Navigate once the overlay completely covers the viewport
          navigate(to);
        },
      });
  };

  return (
    <Link to={to} onClick={handleClick} className={className} {...props}>
      {children}
    </Link>
  );
}
