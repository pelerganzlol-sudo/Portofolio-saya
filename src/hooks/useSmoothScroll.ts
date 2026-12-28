import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;

/** Smoothly scroll to top using Lenis when active, otherwise native scroll. */
export function scrollToTop(immediate = false) {
  if (immediate) {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate, force: immediate });
  } else if (!immediate) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/** Global smooth scroll (mouse wheel / trackpad). Touch stays native on mobile. */
export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const location = useLocation();

  useLayoutEffect(() => {
    // Disable Lenis on mobile / touch devices and for reduced-motion users
    const isDesktopFine =
      matchMedia('(hover: hover) and (pointer: fine)').matches &&
      matchMedia('(min-width: 980px)').matches;
    if (!isDesktopFine || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Prevent browser native scroll restoration from fighting Lenis on navigation
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    // Cheap class check instead of calling getComputedStyle() on every wheel event
    const isLocked = () => {
      const html = document.documentElement.classList;
      const body = document.body.classList;
      return html.contains('ld') || body.contains('nosc') || body.contains('modal-open');
    };

    const lenis = new Lenis({
      lerp: 0.1,
      anchors: true,
      allowNestedScroll: true,
      virtualScroll: ({ event }) => {
        if (isLocked()) return false;
        if (event instanceof WheelEvent) {
          const target = event.target as Element | null;
          const isHorizRail = !!target?.closest?.('.tsm-rail');
          if (isHorizRail && (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))) {
            return false;
          }
        }
        return true;
      },
      prevent: (n) => n.getAttribute('role') === 'dialog',
    });

    lenisRef.current = lenis;
    activeLenis = lenis;

    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      if (activeLenis === lenis) activeLenis = null;
    };
  }, []);

  // Synchronize Lenis internal state BEFORE paint on route change so scroll
  // starts at y=0 and never pulls back to the previous page's targetScroll.
  useLayoutEffect(() => {
    const lenis = lenisRef.current;
    if (!location.hash) {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      }
    }

    // Re-measure scroll height after the new (possibly lazy) route mounts
    const raf = requestAnimationFrame(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    });
    const timer = window.setTimeout(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    }, 220);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [location.pathname, location.hash]);
}
