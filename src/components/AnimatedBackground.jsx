import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export default function AnimatedBackground() {
  const { settings, themeMode, activeGradientColors } = useApp();
  const canvasRef = useRef(null);
  const colorsRef = useRef(activeGradientColors);
  const intensityRef = useRef(settings.particlesIntensity);
  const themeRef = useRef(themeMode);

  useEffect(() => {
    colorsRef.current = activeGradientColors;
  }, [activeGradientColors]);

  useEffect(() => {
    intensityRef.current = settings.particlesIntensity;
  }, [settings.particlesIntensity]);

  useEffect(() => {
    themeRef.current = themeMode;
  }, [themeMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = 48;
    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.15 - Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      colorIndex: i % 3,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const pIntensity = intensityRef.current ?? 0.7;
      if (pIntensity > 0.02) {
        const palette = colorsRef.current || ['#6366F1', '#06B6D4', '#A855F7'];
        const isDark = themeRef.current === 'dark';
        const visibleCount = Math.floor(count * Math.min(1, pIntensity + 0.15));

        for (let i = 0; i < visibleCount; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.phase += 0.015;

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;

          const twinkle = 0.45 + 0.55 * Math.sin(p.phase);
          const alpha = (isDark ? 0.52 : 0.36) * pIntensity * twinkle;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = palette[p.colorIndex] || palette[0];
          ctx.globalAlpha = alpha;
          ctx.shadowBlur = isDark ? 12 : 6;
          ctx.shadowColor = palette[p.colorIndex] || palette[0];
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const blobOpacity =
    themeMode === 'dark'
      ? Math.max(0.18, Math.min(0.68, settings.bgIntensity * 0.65))
      : Math.max(0.14, Math.min(0.45, settings.bgIntensity * 0.42));

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      style={{ backgroundColor: 'var(--bg-primary)', transition: 'background-color 0.8s ease' }}
    >
      <div
        className="aurora-blob animate-aurora-1"
        style={{
          width: '56vw',
          height: '56vw',
          maxWidth: '780px',
          maxHeight: '780px',
          top: '-18%',
          left: '-12%',
          backgroundColor: 'var(--bg-gradient-1)',
          opacity: blobOpacity,
        }}
      />
      <div
        className="aurora-blob animate-aurora-2"
        style={{
          width: '52vw',
          height: '52vw',
          maxWidth: '720px',
          maxHeight: '720px',
          top: '18%',
          right: '-14%',
          backgroundColor: 'var(--bg-gradient-2)',
          opacity: blobOpacity * 0.92,
        }}
      />
      <div
        className="aurora-blob animate-aurora-3"
        style={{
          width: '50vw',
          height: '50vw',
          maxWidth: '680px',
          maxHeight: '680px',
          bottom: '-22%',
          left: '22%',
          backgroundColor: 'var(--bg-gradient-3)',
          opacity: blobOpacity * 0.88,
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
