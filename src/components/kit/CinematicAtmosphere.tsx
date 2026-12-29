"use client";

import { useEffect, useRef } from "react";

type StarParticle = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  depth: number;
  tint: "white" | "ice" | "rose";
  cross: boolean;
};

const TINT_RGB: Record<StarParticle["tint"], string> = {
  white: "255, 255, 255",
  ice: "226, 232, 248",
  rose: "255, 168, 190",
};

export default function CinematicAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let scrollY = window.scrollY;
    let smoothScroll = scrollY;
    let raf = 0;

    let targetX = width * 0.5;
    let targetY = height * 0.4;
    let currentX = targetX;
    let currentY = targetY;

    let particles: StarParticle[] = [];

    const seedStars = () => {
      const count = Math.min(280, Math.max(110, Math.floor((width * height) / 6200)));
      particles = Array.from({ length: count }, (_, i) => {
        const rand = (seed: number) => {
          const x = Math.sin((i + 1) * seed) * 10000;
          return x - Math.floor(x);
        };
        const t = rand(12.9898);
        const cross = i % 23 === 0;
        const depth = 0.14 + rand(37.2) * 0.86;
        return {
          x: rand(78.233) * width,
          y: rand(45.164) * height,
          r: cross
            ? 1.25 + rand(9.1) * 0.85
            : 0.42 + Math.pow(rand(31.7), 2.3) * 1.48,
          vy: -(0.35 + depth * 1.15),
          vx: (rand(17.4) - 0.5) * 0.65 * depth,
          alpha: cross
            ? 0.62 + rand(5.3) * 0.34
            : 0.22 + rand(19.3) * 0.64,
          twinklePhase: rand(63.7) * Math.PI * 2,
          twinkleSpeed: cross
            ? 1.1 + rand(23.1) * 1.6
            : 0.65 + rand(23.1) * 1.85,
          depth,
          tint: t > 0.78 ? "rose" : t > 0.42 ? "ice" : "white",
          cross,
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      if (!isFinePointer) return;
      targetX = e.clientX;
      targetY = e.clientY;
    };

    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      scrollY = window.scrollY;
      smoothScroll += (scrollY - smoothScroll) * (reduce ? 1 : Math.min(1, dt * 6));

      if (!reduce && isFinePointer && pointerGlowRef.current) {
        currentX += (targetX - currentX) * Math.min(1, dt * 4.5);
        currentY += (targetY - currentY) * Math.min(1, dt * 4.5);
        pointerGlowRef.current.style.transform = `translate3d(${(currentX - 280).toFixed(1)}px, ${(currentY - 280).toFixed(1)}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);

      const pad = 40;
      const spanY = height + pad * 2;
      const spanX = width + pad * 2;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!reduce) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -pad) {
            p.y = height + pad;
            p.x = Math.random() * width;
          }
          if (p.x < -pad) p.x += spanX;
          if (p.x > width + pad) p.x -= spanX;
        }

        const parallaxY =
          ((((p.y - smoothScroll * p.depth * 0.14) % spanY) + spanY) % spanY) - pad;
        const pulse = reduce
          ? 0.85
          : 0.45 + 0.55 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
        const alpha = p.alpha * pulse;
        const rgb = TINT_RGB[p.tint];

        if (p.cross) {
          const halo = ctx.createRadialGradient(p.x, parallaxY, 0, p.x, parallaxY, p.r * 6.5);
          halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha)})`);
          halo.addColorStop(0.28, `rgba(${rgb}, ${alpha * 0.42})`);
          halo.addColorStop(0.65, `rgba(184, 24, 58, ${alpha * 0.12})`);
          halo.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(p.x, parallaxY, p.r * 6.5, 0, Math.PI * 2);
          ctx.fill();

          const len = p.r * (6 + pulse * 4);
          ctx.strokeStyle = `rgba(255, 255, 255, ${aClamp(alpha * 0.62)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x - len, parallaxY);
          ctx.lineTo(p.x + len, parallaxY);
          ctx.moveTo(p.x, parallaxY - len * 0.85);
          ctx.lineTo(p.x, parallaxY + len * 0.85);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${aClamp(alpha)})`;
          ctx.beginPath();
          ctx.arc(p.x, parallaxY, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reduce && !document.hidden) {
        raf = requestAnimationFrame(render);
      }
    };

    const aClamp = (v: number) => Math.max(0, Math.min(1, v));

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!reduce && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    if (reduce) {
      render(performance.now());
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#000000]"
    >
      {/* Pure cosmic obsidian-black void with whisper-quiet crimson depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 72% 56% at 50% 42%, rgba(16, 2, 7, 0.96) 0%, rgba(5, 1, 3, 0.992) 40%, rgba(1, 1, 2, 0.998) 72%, #000000 100%)",
        }}
      />

      {/* Restrained drifting deep-crimson cosmic nebula accents */}
      <div className="cinema-orb cinema-orb-a" />
      <div className="cinema-orb cinema-orb-b" />
      <div className="cinema-orb cinema-orb-c" />

      {/* Subtle deep-crimson interstellar dust band */}
      <div
        className="absolute left-1/2 top-[44%] h-[24rem] w-[82rem] -translate-x-1/2 -translate-y-1/2 -rotate-[9deg] rounded-full opacity-22 blur-[120px]"
        style={{
          background:
            "radial-gradient(ellipse, rgba(250, 36, 60, 0.2) 0%, rgba(110, 12, 38, 0.14) 44%, transparent 74%)",
        }}
      />

      {/* Restrained cursor-responsive crimson glow behind glass cards */}
      <div
        ref={pointerGlowRef}
        className="absolute left-0 top-0 size-[35rem] rounded-full opacity-35 mix-blend-screen will-change-transform max-md:hidden"
        style={{
          transform: "translate3d(28vw, 12vh, 0)",
          background:
            "radial-gradient(circle, rgba(200, 24, 58, 0.16) 0%, rgba(112, 14, 42, 0.1) 40%, transparent 72%)",
        }}
      />

      {/* Deep cosmic corner vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 46%, transparent 26%, rgba(0, 0, 0, 0.56) 72%, rgba(0, 0, 0, 0.92) 100%)",
        }}
      />

      {/* Crisp twinkling starfield & delicate 4-point flare stars */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block size-full opacity-95"
      />
    </div>
  );
}
