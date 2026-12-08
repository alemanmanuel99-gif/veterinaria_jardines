import { useEffect, useRef } from 'react';
import './Snowfall.css';

/**
 * Efecto navideño temporal: copos de nieve cayendo.
 * - Se apaga solo después de SNOW_END_DATE (no hace falta volver a publicar el sitio).
 * - Respeta "reducir movimiento" del sistema y se pausa cuando la pestaña no está visible.
 * - No intercepta clics (pointer-events: none) y es invisible para lectores de pantalla.
 */
const SNOW_END_DATE = new Date('2027-01-07T00:00:00-06:00');

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const active =
    new Date() < SNOW_END_DATE &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let running = true;

    const makeFlake = (randomY: boolean): Flake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: 1 + Math.random() * 2.5,
      speed: 0.4 + Math.random() * 0.9,
      drift: 0.3 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Menos copos en pantallas chicas para cuidar el rendimiento
      const count = Math.min(90, Math.max(25, Math.round(width / 16)));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const draw = (t: number) => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowColor = 'rgba(120, 150, 190, 0.55)';
      ctx.shadowBlur = 3;
      for (const f of flakes) {
        f.y += f.speed;
        f.x += Math.sin(t / 1000 + f.phase) * f.drift * 0.5;
        if (f.y > height + 10) Object.assign(f, makeFlake(false));
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />;
}
