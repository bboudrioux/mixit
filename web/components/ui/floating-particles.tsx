'use client';

import { useEffect, useRef } from 'react';

export function FloatingParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const COLS = 22;
    const ROWS = 14;
    let t = 0;
    let raf: number;

    function resize() {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    function draw() {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const dx = canvas.width / COLS;
      const dy = canvas.height / ROWS;

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const wave = Math.sin(t + c * 0.4 + r * 0.35);
          const alpha = 0.04 + (wave * 0.5 + 0.5) * 0.13;
          const size = 1.4 + (wave * 0.5 + 0.5) * 1.6;
          ctx.beginPath();
          ctx.arc(dx * (c + 0.5), dy * (r + 0.5), size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(5, 150, 105, ${alpha})`;
          ctx.fill();
        }
      }
      t += 0.022;
      raf = requestAnimationFrame(draw);
    }

    resize();
    draw();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden
    />
  );
}
