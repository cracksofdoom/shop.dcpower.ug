'use client';

import { useEffect, useRef, useState } from 'react';
import styles from '@/components/hero/exploded-hero.module.css';

/**
 * Drives the exploded panel. All motion is spring physics written straight to CSS custom
 * properties, so React never re-renders per frame.
 *
 * - Drag up or right to pull the layers apart, down or left to press them together.
 *   Tracking is 1:1 from where you grabbed, rubber-bands past the ends, and on release the
 *   flick is projected forward and its velocity handed to the spring.
 * - Any running motion, including the CSS intro, can be grabbed mid-flight: we start from
 *   the value on screen, never from the target.
 * - A mouse hovering tilts the panel toward the pointer on a critically damped spring.
 */

type Spring = { x: number; v: number; target: number; damping: number; response: number };

const RANGE = 240; // px of drag for a full explode or assemble
const HYSTERESIS = 6; // px before a press becomes a drag
const DECELERATION = 0.99; // Apple's projection rate; 0.99 gives a short, snappy throw

const spring = (x: number, damping = 1, response = 0.45): Spring => ({
  x,
  v: 0,
  target: x,
  damping,
  response,
});

function stepSpring(s: Spring, dt: number) {
  // Apple's damping ratio and response, mapped to stiffness and damping for unit mass.
  const k = ((2 * Math.PI) / s.response) ** 2;
  const c = (4 * Math.PI * s.damping) / s.response;
  const h = 1 / 240;
  for (let t = 0; t < dt; t += h) {
    const step = Math.min(h, dt - t);
    s.v += (-k * (s.x - s.target) - c * s.v) * step;
    s.x += s.v * step;
  }
  if (Math.abs(s.x - s.target) < 1e-4 && Math.abs(s.v) < 1e-3) {
    s.x = s.target;
    s.v = 0;
    return false;
  }
  return true;
}

const rubberband = (overshoot: number, dimension = 0.22, constant = 0.55) =>
  (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));

const project = (velocity: number) => ((velocity / 1000) * DECELERATION) / (1 - DECELERATION);

export function ExplodedStage({ children }: { children: React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const control = useRef<((target: 0 | 1) => void) | null>(null);
  const [exploded, setExploded] = useState(true);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const e = spring(1);
    const tx = spring(0, 1, 0.6);
    const ty = spring(0, 1, 0.6);
    let frame = 0;
    let last = 0;
    let live = false;
    let drag: {
      id: number;
      x: number;
      y: number;
      from: number;
      active: boolean;
      history: { t: number; e: number }[];
    } | null = null;

    const write = () => {
      el.style.setProperty('--e', e.x.toFixed(4));
      el.style.setProperty('--tx', tx.x.toFixed(3));
      el.style.setProperty('--ty', ty.x.toFixed(3));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000);
      last = now;
      let moving = false;
      if (!drag?.active) moving = stepSpring(e, dt) || moving;
      moving = stepSpring(tx, dt) || moving;
      moving = stepSpring(ty, dt) || moving;
      write();
      frame = moving || drag?.active ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (reduced.matches) {
        e.x = e.target;
        tx.x = tx.target = 0;
        ty.x = ty.target = 0;
        e.v = tx.v = ty.v = 0;
        write();
        return;
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    // Take over from the CSS intro at whatever value is on screen right now.
    const takeOver = () => {
      if (live) return;
      const shown = Number.parseFloat(getComputedStyle(el).getPropertyValue('--e'));
      e.x = Number.isFinite(shown) ? shown : 1;
      el.style.animation = 'none';
      el.dataset.live = '';
      live = true;
      write();
    };

    const settle = (velocity: number) => {
      const target = e.x + project(velocity) >= 0.5 ? 1 : 0;
      e.target = target;
      e.v = velocity;
      // A throw carried momentum, so allow a little overshoot (Apple's drawer values).
      e.damping = Math.abs(velocity) > 0.4 ? 0.8 : 1;
      e.response = 0.38;
      tx.target = 0;
      ty.target = 0;
      setExploded(target === 1);
      run();
    };

    control.current = (target) => {
      takeOver();
      e.target = target;
      e.damping = 1; // no momentum behind a button press, so no bounce
      e.response = 0.5;
      setExploded(target === 1);
      run();
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      takeOver();
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        from: e.x,
        active: false,
        history: [],
      };
    };

    const onMove = (event: PointerEvent) => {
      if (drag && event.pointerId === drag.id) {
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!drag.active) {
          if (Math.hypot(dx, dy) < HYSTERESIS) return;
          drag.active = true;
          drag.from = e.x; // grab the live value, even mid-spring
          e.v = 0;
          el.setPointerCapture(event.pointerId);
          el.dataset.dragging = '';
          run();
        }
        const raw = drag.from + (dx - dy) / RANGE;
        e.x = raw > 1 ? 1 + rubberband(raw - 1) : raw < 0 ? -rubberband(-raw) : raw;
        ty.target = Math.max(-9, Math.min(9, dx / 22));
        const now = performance.now();
        drag.history.push({ t: now, e: e.x });
        while (drag.history.length > 2 && now - drag.history[0].t > 100) drag.history.shift();
        return;
      }
      if (event.pointerType === 'mouse' && !reduced.matches) {
        const box = el.getBoundingClientRect();
        tx.target = -((event.clientY - box.top) / box.height - 0.5) * 10;
        ty.target = ((event.clientX - box.left) / box.width - 0.5) * 12;
        run();
      }
    };

    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const wasActive = drag.active;
      const history = drag.history;
      drag = null;
      delete el.dataset.dragging;
      if (!wasActive) return;
      let velocity = 0;
      if (event.type === 'pointerup' && history.length > 1) {
        const first = history[0];
        const end = history[history.length - 1];
        const seconds = (end.t - first.t) / 1000;
        if (seconds > 0) velocity = (end.e - first.e) / seconds;
      }
      settle(velocity);
    };

    const onLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || drag?.active) return;
      tx.target = 0;
      ty.target = 0;
      run();
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave);
    el.dataset.ready = '';
    return () => {
      cancelAnimationFrame(frame);
      control.current = null;
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <>
      <div ref={stage} className={styles.stage}>
        {children}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => control.current?.(exploded ? 0 : 1)}
        >
          {exploded ? 'Assemble the panel' : 'Take it apart'}
        </button>
        <span className={styles.hint}>or drag the panel</span>
      </div>
    </>
  );
}
