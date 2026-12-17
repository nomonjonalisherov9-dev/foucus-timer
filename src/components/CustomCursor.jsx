import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export default function CustomCursor() {
  const { settings, activeAccents } = useApp();
  const canvasRef = useRef(null);
  const accentsRef = useRef(activeAccents);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    accentsRef.current = activeAccents;
  }, [activeAccents]);

  useEffect(() => {
    const coarse =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
    setIsTouch(coarse);
  }, []);

  const enabled = settings.customCursorEnabled && !isTouch;

  useEffect(() => {
    document.body.classList.toggle('custom-cursor-active', enabled);
    return () => {
      document.body.classList.remove('custom-cursor-active');
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let rafId;
    let visible = false;
    let hovering = false;
    let pressed = false;

    const pointer = { x: width / 2, y: height / 2 };
    const ring = { x: width / 2, y: height / 2, r: 16 };
    const trail = [];

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onMove = (e) => {
      visible = true;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      trail.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (trail.length > 22) trail.shift();
      const target = e.target;
      hovering = Boolean(
        target &&
          target.closest &&
          target.closest('button, a, input, select, textarea, [role="button"]')
      );
    };

    const onDown = () => {
      pressed = true;
    };

    const onUp = () => {
      pressed = false;
    };

    const onLeave = () => {
      visible = false;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const [primary, secondary] = accentsRef.current || ['#6366F1', '#06B6D4'];

      for (let i = trail.length - 1; i >= 0; i--) {
        const pt = trail[i];
        pt.life -= 0.065;
        if (pt.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.life * 4.5, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = pt.life * 0.35;
        ctx.shadowBlur = 10;
        ctx.shadowColor = primary;
        ctx.fill();
      }

      if (visible) {
        ring.x += (pointer.x - ring.x) * 0.2;
        ring.y += (pointer.y - ring.y) * 0.2;
        const targetR = pressed ? 12 : hovering ? 24 : 16;
        ring.r += (targetR - ring.r) * 0.22;

        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.strokeStyle = secondary;
        ctx.lineWidth = hovering ? 2.2 : 1.6;
        ctx.shadowBlur = 14;
        ctx.shadowColor = primary;
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, pressed ? 3 : 4, 0, Math.PI * 2);
        ctx.fillStyle = primary;
        ctx.shadowBlur = 12;
        ctx.shadowColor = secondary;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[9999]" />;
}
