"use client";

import { useEffect, useRef } from "react";

export function MagicScanner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let scanY = 0;
    let direction = 1;
    let raf: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    // Particules qui s'illuminent au passage du scan
    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 2 + 1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      // 1. Dessiner la ligne de scan
      const currentY = scanY * h;

      const gradient = ctx.createLinearGradient(
        0,
        currentY - 50,
        0,
        currentY + 50,
      );
      gradient.addColorStop(0, "rgba(5, 150, 105, 0)");
      gradient.addColorStop(0.5, "rgba(5, 150, 105, 0.15)");
      gradient.addColorStop(1, "rgba(5, 150, 105, 0)");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, currentY - 100, w, 200);

      // Ligne centrale vive
      ctx.beginPath();
      ctx.moveTo(0, currentY);
      ctx.lineTo(w, currentY);
      ctx.strokeStyle = "rgba(5, 150, 105, 0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // 2. Dessiner les points de données "détectés"
      particles.forEach((p) => {
        const px = p.x * w;
        const py = p.y * h;
        const distanceToScan = Math.abs(py - currentY);

        // Si le scan est proche, le point brille
        const isActive = distanceToScan < 100;
        const opacity = isActive ? (1 - distanceToScan / 100) * 0.6 : 0.05;

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(5, 150, 105, ${opacity})`;
        ctx.fill();

        if (isActive && Math.random() > 0.98) {
          // Petit éclat aléatoire
          ctx.strokeStyle = `rgba(5, 150, 105, ${opacity})`;
          ctx.strokeRect(px - 4, py - 4, 8, 8);
        }
      });

      // Animation de la position
      scanY += 0.002 * direction;
      if (scanY > 1 || scanY < 0) direction *= -1;

      raf = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    resize();
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-5 pointer-events-none overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full opacity-60"
        aria-hidden
      />
      {/* Overlay radial pour adoucir les bords */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 0%, var(--bg) 80%)",
        }}
      />
    </div>
  );
}
