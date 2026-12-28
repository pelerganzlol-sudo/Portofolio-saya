import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Global smooth scroll (mouse wheel / trackpad). Touch stays native on mobile. */
export function useSmoothScroll() {
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const locked = () =>
      [document.body, document.documentElement].some((n) => getComputedStyle(n).overflowY === 'hidden');
    const lenis = new Lenis({
      lerp: 0.09,
      anchors: true,
      allowNestedScroll: true,
      virtualScroll: () => !locked(),
      prevent: (n) => n.getAttribute('role') === 'dialog',
    });
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}
