"use client";

import { useEffect, useRef } from "react";

type CosmicStar = {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
  tint: "white" | "rose" | "ice";
  cross: boolean;
};

type CosmicHeroBackdropProps = {
  variant?: "hero" | "carousel";
};

export default function CosmicHeroBackdrop({
  variant = "hero",
}: CosmicHeroBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isCarousel = variant === "carousel";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 1;
    let height = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = 0;
    let inView = true;

    const stars: CosmicStar[] = [];

    const seedStars = () => {
      stars.length = 0;
      const count = isCarousel
        ? Math.min(300, Math.max(100, Math.floor((width * height) / 6400)))
        : Math.min(180, Math.max(70, Math.floor((width * height) / 7600)));
      for (let i = 0; i < count; i += 1) {
        const rand = (seed: number) => {
          const x = Math.sin((i + 1) * seed) * 10000;
          return x - Math.floor(x);
        };
        const t = rand(12.9898);
        const cross = isCarousel ? i % 24 === 0 : i % 27 === 0;
        stars.push({
          x: rand(78.233) * width,
          y: rand(45.164) * height,
          r: cross ? 1.35 + rand(9.1) * 0.75 : 0.45 + Math.pow(rand(31.7), 2.2) * 1.45,
          alpha: cross ? 0.65 + rand(5.3) * 0.3 : 0.22 + rand(19.3) * 0.62,
          phase: rand(63.7) * Math.PI * 2,
          speed: 0.7 + rand(23.1) * 1.9,
          tint: t > 0.78 ? "rose" : t > 0.42 ? "ice" : "white",
          cross,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = Math.max(1, parent?.clientWidth || window.innerWidth);
      height = Math.max(1, parent?.clientHeight || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    };

    const draw = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const pulse = reduce ? 0.85 : 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        const a = s.alpha * pulse;
        const rgb =
          s.tint === "rose"
            ? "255, 168, 190"
            : s.tint === "ice"
              ? "226, 232, 248"
              : "255, 255, 255";

        if (s.cross) {
          const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 6);
          halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, a)})`);
          halo.addColorStop(0.28, `rgba(${rgb}, ${a * 0.42})`);
          halo.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 6, 0, Math.PI * 2);
          ctx.fill();

          const len = s.r * (6.5 + pulse * 3.5);
          ctx.strokeStyle = `rgba(255, 255, 255, ${a * 0.6})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - len, s.y);
          ctx.lineTo(s.x + len, s.y);
          ctx.moveTo(s.x, s.y - len * 0.85);
          ctx.lineTo(s.x, s.y + len * 0.85);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, a)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reduce && inView && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (inView && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    });

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!reduce && inView && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    };

    resize();
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    if (reduce) {
      draw(performance.now());
    } else {
      raf = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isCarousel]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Rich obsidian-to-pure-black cosmic void */}
      <div
        className="absolute inset-0"
        style={{
          background: isCarousel
            ? "radial-gradient(ellipse 68% 48% at 50% 38%, rgba(14, 2, 7, 0.94) 0%, rgba(5, 1, 3, 0.992) 38%, rgba(1, 1, 2, 0.998) 70%, #000000 100%)"
            : "radial-gradient(ellipse 64% 54% at 50% 47%, rgba(20, 2, 8, 0.96) 0%, rgba(7, 1, 4, 0.99) 36%, rgba(1, 1, 2, 0.998) 68%, #000000 100%)",
        }}
      />

      {/* Deep cosmic corner vignette for dramatic depth */}
      <div
        className="absolute inset-0"
        style={{
          background: isCarousel
            ? "radial-gradient(ellipse at 50% 40%, transparent 24%, rgba(0, 0, 0, 0.64) 70%, rgba(0, 0, 0, 0.96) 100%)"
            : "radial-gradient(circle at 50% 46%, transparent 28%, rgba(0, 0, 0, 0.58) 72%, rgba(0, 0, 0, 0.94) 100%)",
        }}
      />

      {/* Crisp deep-space pinpoint starfield */}
      <canvas ref={canvasRef} className="absolute inset-0 block size-full opacity-95" />

      {/* Subtle atmospheric dust band */}
      <div
        className={
          isCarousel
            ? "absolute left-1/2 top-[39%] h-[20rem] w-[76rem] -translate-x-1/2 -translate-y-1/2 -rotate-[8deg] rounded-full opacity-20 blur-[110px]"
            : "absolute left-1/2 top-[48%] h-[22rem] w-[72rem] -translate-x-1/2 -translate-y-1/2 -rotate-[12deg] rounded-full opacity-28 blur-[95px]"
        }
        style={{
          background: isCarousel
            ? "radial-gradient(ellipse, rgba(250, 36, 60, 0.22) 0%, rgba(100, 12, 40, 0.14) 44%, transparent 74%)"
            : "radial-gradient(ellipse, rgba(250, 36, 60, 0.24) 0%, rgba(120, 16, 48, 0.16) 42%, transparent 74%)",
        }}
      />

      {isCarousel && (
        <div
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(to bottom, #000000 0%, rgba(0, 0, 0, 0) 100%)",
          }}
        />
      )}

      {/* Subtle bottom fade so section transitions gracefully into the rest of the site */}
      <div
        className="absolute inset-x-0 bottom-0 h-32"
        style={{
          background: isCarousel
            ? "linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.72) 100%)"
            : "linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.5) 100%)",
        }}
      />
    </div>
  );
}
