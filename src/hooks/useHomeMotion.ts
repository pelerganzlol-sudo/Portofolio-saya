import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Landing-page-only choreography per section. Automatically reverted via matchMedia. */
export function useHomeMotion(root: RefObject<HTMLElement | null>, key: string) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    // `.rv` has its own CSS transition; remove it so it does not fight GSAP transforms
    const free = (s: string) => q(s).map((n) => (n.classList.remove('rv'), n));
    const mm = gsap.matchMedia(el);

    mm.add('(min-width: 980px) and (prefers-reduced-motion: no-preference)', () => {
      // Projects: vertical scroll drives horizontal gallery
      const track = q('#projects .pg')[0] as HTMLElement | undefined;
      if (track) {
        free('#projects .pg > *');
        const dist = () => Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
        gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: '#projects',
            start: 'top top',
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }
      // About: paragraph highlights line by line
      gsap.fromTo(
        free('#about .big'),
        { '--read': '0%' },
        { '--read': '130%', ease: 'none', scrollTrigger: { trigger: '#about .big', start: 'top 80%', end: 'bottom 40%', scrub: true } },
      );
      // Testimonials & certificates: staggered entry
      const enter = (sel: string, trigger: string, from: gsap.TweenVars) => {
        const items = free(sel);
        if (!items.length) return;
        gsap.set(items, { transition: 'none' });
        gsap.from(items, {
          ...from,
          opacity: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity,transition',
          scrollTrigger: { trigger, start: 'top 90%', once: true },
        });
      };
      enter('#testimonials .ts', '#testimonials .tsm', { x: 60 });
      enter('#certs .cg > *', '#certs .cg', { y: 28 });
      // Process: timeline draws itself, steps alternate in
      gsap.fromTo(
        q('#how .prc'),
        { '--line-p': 0 },
        { '--line-p': 1, ease: 'none', scrollTrigger: { trigger: '#how .prc', start: 'top 70%', end: 'bottom 60%', scrub: true } },
      );
      free('#how .pr').forEach((n, i) =>
        gsap.from(n, { x: i % 2 ? 120 : -120, opacity: 0, scrollTrigger: { trigger: n, start: 'top 92%', end: 'top 62%', scrub: true } }),
      );
      // CTA: two title lines slide in from opposite sides
      q('#contact .big > *').forEach((n, i) =>
        gsap.from(n, { xPercent: i ? 60 : -60, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'center 65%', scrub: true } }),
      );
    });

    const id = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      window.clearTimeout(id);
      mm.revert();
    };
  }, [root, key]);
}
