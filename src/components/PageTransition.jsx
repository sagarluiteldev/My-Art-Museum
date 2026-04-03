import { useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from '../lib/gsap';

export default function PageTransition({ children }) {
  const location = useLocation();
  const overlayRef = useRef(null);
  const contentRef = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const overlay = overlayRef.current;
    const content = contentRef.current;
    if (!overlay || !content) return;

    const tl = gsap.timeline();

    tl.set(overlay, { scaleY: 0, transformOrigin: 'bottom center' })
      .to(overlay, {
        scaleY: 1,
        duration: 0.5,
        ease: 'power4.inOut',
      })
      .add(() => {
        // Reset scroll position precisely when the screen is fully covered
        window.scrollTo(0, 0);
      })
      .set(content, { autoAlpha: 0 })
      .set(overlay, { transformOrigin: 'top center' })
      .to(overlay, {
        scaleY: 0,
        duration: 0.5,
        ease: 'power4.inOut',
        delay: 0.1,
      })
      .to(
        content,
        {
          autoAlpha: 1,
          duration: 0.4,
          ease: 'power2.out',
        },
        '-=0.2',
      );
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
