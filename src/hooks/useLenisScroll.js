import { startTransition, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/gsap';

const INITIAL_STATE = {
  lenis: null,
  progress: 0,
  velocity: 0,
  direction: 1,
};

export function useLenisScroll() {
  const [state, setState] = useState(INITIAL_STATE);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      autoRaf: false,
      lerp: prefersReducedMotion ? 1 : 0.08,
      duration: prefersReducedMotion ? 0.6 : 1.15,
      smoothWheel: !prefersReducedMotion,
      wheelMultiplier: 0.95,
      touchMultiplier: 0.9,
      anchors: {
        duration: prefersReducedMotion ? 0.4 : 1.25,
      },
    });

    let lastProgress = 0;

    const updateScrollState = (instance) => {
      document.documentElement.style.setProperty('--scroll-progress', instance.progress.toFixed(4));
      ScrollTrigger.update();

      if (Math.abs(instance.progress - lastProgress) < 0.02 && Math.abs(instance.velocity) > 0.01) {
        return;
      }

      lastProgress = instance.progress;

      startTransition(() => {
        setState({
          lenis,
          progress: instance.progress,
          velocity: instance.velocity,
          direction: instance.direction,
        });
      });
    };

    lenis.on('scroll', updateScrollState);
    updateScrollState(lenis);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      document.documentElement.style.setProperty('--scroll-progress', '0');
      setState(INITIAL_STATE);
    };
  }, []);

  return state;
}
