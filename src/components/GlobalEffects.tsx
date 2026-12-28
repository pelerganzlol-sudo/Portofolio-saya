import { useEffect, useRef } from 'react';
import { isFinePointer, isReducedMotion } from '../lib/utils';

const TILT = '.card,.cert,.role,.ch,.lk,.tc2,.lv,.ct-box';
const MAG = '.cta,.btn2,.nav-cta,.btn-w,.btn-o,.lt-soc a,.lt-acts button,.brand,.md-nav button';
const INT = 'a,button,[role="button"],input,textarea,select,summary,label,.sv,.mq span';

/**
 * Custom cursor + background spotlight + card tilt + magnetic buttons.
 * Optimized to avoid per-frame layout reads / repaints and sleep when idle.
 */
export function GlobalEffects() {
  const spotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFinePointer() || isReducedMotion()) return;
    const spot = spotRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!spot || !ring || !dot) return;

    const pos = { x: innerWidth / 2, y: -400 };
    const rp = { x: pos.x, y: pos.y };
    let moved = false;
    let raf = 0;

    // 4 trailing dot particles (lighter GPU blend cost than 7)
    const trail = Array.from({ length: 4 }, (_, i) => {
      const el = document.createElement('i');
      el.className = 'cur-t';
      el.style.opacity = '0';
      el.style.width = el.style.height = `${6.5 - i * 1.1}px`;
      document.body.appendChild(el);
      return { el, x: pos.x, y: pos.y };
    });

    // Cached snap geometry (measured only on pointerover / scroll, never per-frame)
    let snap: HTMLElement | null = null;
    let snapBox: { cx: number; cy: number; w: number; h: number; r: number } | null = null;

    const applyRingSnap = (box: typeof snapBox) => {
      if (box) {
        const w = box.w + 12;
        const h = box.h + 12;
        ring.style.width = `${w}px`;
        ring.style.height = `${h}px`;
        ring.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
        ring.style.borderRadius = `${box.r}px`;
      } else {
        ring.style.width = ring.style.height = ring.style.margin = ring.style.borderRadius = '';
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const loop = () => {
      raf = 0;
      const tx = snapBox ? snapBox.cx : pos.x;
      const ty = snapBox ? snapBox.cy : pos.y;
      const dx = tx - rp.x;
      const dy = ty - rp.y;
      const vx = dx * 0.22;
      const vy = dy * 0.22;
      rp.x += vx;
      rp.y += vy;

      spot.style.transform = `translate3d(${pos.x - 260}px,${pos.y - 260}px,0)`;
      if (snapBox) {
        ring.style.transform = `translate3d(${rp.x}px,${rp.y}px,0)`;
      } else {
        const k = ring.classList.contains('v') ? 0 : Math.min(Math.hypot(vx, vy) / 42, 0.45);
        const a = Math.atan2(vy, vx);
        ring.style.transform = `translate3d(${rp.x}px,${rp.y}px,0) rotate(${a}rad) scale(${1 + k},${1 - k * 0.5}) rotate(${-a}rad)`;
      }

      let px = pos.x;
      let py = pos.y;
      let maxTrailDist = 0;
      for (let i = 0; i < trail.length; i++) {
        const d = trail[i];
        const tdx = px - d.x;
        const tdy = py - d.y;
        d.x += tdx * 0.45;
        d.y += tdy * 0.45;
        const dist = Math.abs(tdx) + Math.abs(tdy);
        if (dist > maxTrailDist) maxTrailDist = dist;
        d.el.style.transform = `translate3d(${d.x}px,${d.y}px,0)`;
        d.el.style.opacity = moved && !snapBox ? '0.5' : '0';
        px = d.x;
        py = d.y;
      }
      dot.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;

      // Sleep rAF when cursor and trail have converged
      if (Math.abs(dx) + Math.abs(dy) > 0.35 || maxTrailDist > 0.35) {
        schedule();
      }
    };

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!moved) {
        moved = true;
        rp.x = pos.x;
        rp.y = pos.y;
        for (const d of trail) {
          d.x = pos.x;
          d.y = pos.y;
        }
        ring.classList.add('on');
        dot.classList.add('on');
      }
      schedule();
    };
    const onLeave = () => {
      ring.classList.remove('on');
      dot.classList.remove('on');
      moved = false;
      snap = null;
      snapBox = null;
      applyRingSnap(null);
      for (const d of trail) d.el.style.opacity = '0';
    };
    const onScrollInvalidate = () => {
      if (snap && snap.isConnected) {
        const r = snap.getBoundingClientRect();
        snapBox = {
          cx: r.left + r.width / 2,
          cy: r.top + r.height / 2,
          w: r.width,
          h: r.height,
          r: snapBox?.r ?? 12,
        };
        schedule();
      } else if (snap) {
        snap = null;
        snapBox = null;
        applyRingSnap(null);
      }
    };

    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('scroll', onScrollInvalidate, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const c = t.closest<HTMLElement>('[data-cur]');
      if (c) {
        ring.classList.add('v');
        ring.classList.remove('h');
        snap = null;
        snapBox = null;
        applyRingSnap(null);
        const span = ring.firstElementChild;
        if (span) span.textContent = c.dataset.cur ?? '';
        schedule();
        return;
      }
      ring.classList.remove('v');
      const hit = t.closest<HTMLElement>(INT);
      const nextSnap = hit && hit.offsetWidth < 320 && hit.offsetHeight < 80 && hit.offsetWidth > 0 ? hit : null;
      if (nextSnap !== snap) {
        snap = nextSnap;
        if (snap) {
          const r = snap.getBoundingClientRect();
          snapBox = {
            cx: r.left + r.width / 2,
            cy: r.top + r.height / 2,
            w: r.width,
            h: r.height,
            r: (parseFloat(getComputedStyle(snap).borderRadius) || 6) + 6,
          };
        } else {
          snapBox = null;
        }
        applyRingSnap(snapBox);
      }
      ring.classList.toggle('h', !!hit && !snap);
      schedule();
    };
    const onDown = () => ring.classList.add('dn');
    const onUp = () => ring.classList.remove('dn');
    document.addEventListener('pointerover', onOver);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointerup', onUp);

    let tcur: HTMLElement | null = null;
    let mcur: HTMLElement | null = null;
    const resetT = (el: HTMLElement) => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--px', '0px');
      el.style.setProperty('--py', '0px');
    };
    const onTilt = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const t = (e.target as HTMLElement).closest<HTMLElement>(TILT);
      if (t !== tcur) {
        if (tcur) resetT(tcur);
        tcur = t;
      }
      if (t) {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        t.style.setProperty('--mx', x * 100 + '%');
        t.style.setProperty('--my', y * 100 + '%');
        if (!t.classList.contains('tc2') && !t.classList.contains('ct-box')) {
          const k = t.classList.contains('lk') ? 4 : 6;
          t.style.setProperty('--rx', ((0.5 - y) * k).toFixed(2) + 'deg');
          t.style.setProperty('--ry', ((x - 0.5) * k).toFixed(2) + 'deg');
          t.style.setProperty('--px', ((0.5 - x) * 18).toFixed(1) + 'px');
          t.style.setProperty('--py', ((0.5 - y) * 12).toFixed(1) + 'px');
        }
      }
      const m = (e.target as HTMLElement).closest<HTMLElement>(MAG);
      if (m !== mcur) {
        if (mcur) mcur.style.transform = '';
        mcur = m;
      }
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        m.style.transform = `translate(${dx * 0.22}px,${dy * 0.3}px)`;
      }
    };
    const onLeaveDoc = () => {
      if (tcur) resetT(tcur);
      if (mcur) mcur.style.transform = '';
      tcur = mcur = null;
    };
    document.addEventListener('pointermove', onTilt, { passive: true });
    document.addEventListener('pointerleave', onLeaveDoc);

    return () => {
      cancelAnimationFrame(raf);
      trail.forEach((d) => d.el.remove());
      removeEventListener('pointermove', onMove);
      removeEventListener('scroll', onScrollInvalidate);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointermove', onTilt);
      document.removeEventListener('pointerleave', onLeaveDoc);
    };
  }, []);

  return (
    <>
      <div className="spot" ref={spotRef} />
      <div className="cur" ref={ringRef}>
        <span />
      </div>
      <div className="cur-d" ref={dotRef} />
    </>
  );
}
