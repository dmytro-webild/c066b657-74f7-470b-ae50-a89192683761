"use client";

import { useEffect, useRef } from "react";

type DustMote = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  depth: number;
  hue: "warm" | "rose" | "ice";
  spark: boolean;
};

const PALETTE: Record<DustMote["hue"], string> = {
  warm: "255, 214, 170",
  rose: "240, 68, 90",
  ice: "255, 240, 244",
};

export default function CinematicAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let scrollY = window.scrollY;
    let smoothScroll = scrollY;
    let raf = 0;

    const moteCount = Math.min(68, Math.max(30, Math.floor((width * height) / 24000)));
    const motes: DustMote[] = Array.from({ length: moteCount }, (_, i) => {
      const spark = i % 5 === 0;
      const depth = 0.25 + ((i * 37) % 100) / 100 * 0.75;
      const huePick = i % 4 === 0 ? "rose" : i % 3 === 0 ? "warm" : "ice";
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: spark ? 1 + Math.random() * 1.4 : 2.5 + depth * 12,
        vy: -(4 + depth * 12) * (spark ? 1.5 : 0.65),
        vx: (Math.random() - 0.5) * 6 * depth,
        alpha: spark ? 0.55 + Math.random() * 0.35 : 0.045 + depth * 0.095,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: spark ? 2.4 + Math.random() * 2.2 : 0.7 + Math.random() * 0.9,
        depth,
        hue: huePick,
        spark,
      };
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      scrollY = window.scrollY;
      smoothScroll += (scrollY - smoothScroll) * (reduce ? 1 : Math.min(1, dt * 6));

      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        if (!reduce) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.y < -40) {
            m.y = height + 40;
            m.x = Math.random() * width;
          }
          if (m.x < -40) m.x = width + 40;
          if (m.x > width + 40) m.x = -40;
        }

        const parallaxY = ((m.y - smoothScroll * m.depth * 0.28) % (height + 80) + (height + 80)) % (height + 80) - 40;
        const pulse = reduce
          ? 0.85
          : 0.55 + 0.45 * Math.sin(t * m.twinkleSpeed + m.twinklePhase);
        const alpha = m.alpha * pulse;
        const rgb = PALETTE[m.hue];

        if (m.spark) {
          const core = ctx.createRadialGradient(m.x, parallaxY, 0, m.x, parallaxY, m.r * 5.2);
          core.addColorStop(0, `rgba(${rgb}, ${Math.min(1, alpha)})`);
          core.addColorStop(0.28, `rgba(${rgb}, ${alpha * 0.35})`);
          core.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(m.x, parallaxY, m.r * 5.2, 0, Math.PI * 2);
          ctx.fill();

          if (pulse > 0.78) {
            const streakW = m.r * 11 * pulse;
            const streak = ctx.createLinearGradient(m.x - streakW, parallaxY, m.x + streakW, parallaxY);
            streak.addColorStop(0, `rgba(${rgb}, 0)`);
            streak.addColorStop(0.5, `rgba(${rgb}, ${alpha * 0.55})`);
            streak.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = streak;
            ctx.fillRect(m.x - streakW, parallaxY - 0.6, streakW * 2, 1.2);
          }
        } else {
          const bokeh = ctx.createRadialGradient(m.x, parallaxY, m.r * 0.12, m.x, parallaxY, m.r);
          bokeh.addColorStop(0, `rgba(${rgb}, ${alpha * 0.7})`);
          bokeh.addColorStop(0.75, `rgba(${rgb}, ${alpha * 0.45})`);
          bokeh.addColorStop(0.92, `rgba(${rgb}, ${alpha * 0.8})`);
          bokeh.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = bokeh;
          ctx.beginPath();
          ctx.arc(m.x, parallaxY, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reduce && !document.hidden) {
        raf = requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!reduce && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    if (reduce) {
      render(performance.now());
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-background"
    >
      <div className="cinema-orb cinema-orb-a" />
      <div className="cinema-orb cinema-orb-b" />
      <div className="cinema-orb cinema-orb-c" />

      <div className="cinema-flare cinema-flare-top" />
      <div className="cinema-flare cinema-flare-mid" />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 block size-full opacity-95 mix-blend-screen"
      />
    </div>
  );
}
