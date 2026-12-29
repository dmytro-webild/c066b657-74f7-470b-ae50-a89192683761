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
  hue: "cyan" | "violet" | "rose" | "warm" | "ice";
  kind: "star" | "flare" | "bokeh";
};

const PALETTE: Record<StarParticle["hue"], string> = {
  cyan: "243, 139, 84",
  violet: "138, 86, 162",
  rose: "217, 47, 82",
  warm: "255, 208, 176",
  ice: "252, 240, 234",
};

const HUES: StarParticle["hue"][] = ["ice", "rose", "cyan", "violet", "warm", "rose"];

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

    let targetX = width * 0.62;
    let targetY = height * 0.24;
    let currentX = targetX;
    let currentY = targetY;

    const count = Math.min(115, Math.max(52, Math.floor((width * height) / 14500)));
    const particles: StarParticle[] = Array.from({ length: count }, (_, i) => {
      const kind: StarParticle["kind"] =
        i % 13 === 0 ? "flare" : i % 7 === 0 ? "bokeh" : "star";
      const depth = 0.18 + (((i * 37) % 100) / 100) * 0.82;
      const hue = HUES[i % HUES.length];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          kind === "flare"
            ? 1.6 + Math.random() * 1.4
            : kind === "bokeh"
              ? 8 + depth * 22
              : 0.55 + depth * 1.35,
        vy:
          kind === "bokeh"
            ? -(4 + depth * 8)
            : -(1.2 + depth * 3.8),
        vx: (Math.random() - 0.5) * (kind === "bokeh" ? 5 : 2.2) * depth,
        alpha:
          kind === "flare"
            ? 0.68 + Math.random() * 0.28
            : kind === "bokeh"
              ? 0.032 + depth * 0.055
              : 0.26 + depth * 0.62,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed:
          kind === "flare"
            ? 1.6 + Math.random() * 1.4
            : 0.8 + Math.random() * 1.8,
        depth,
        hue,
        kind,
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
        currentX += (targetX - currentX) * Math.min(1, dt * 5.2);
        currentY += (targetY - currentY) * Math.min(1, dt * 5.2);
        pointerGlowRef.current.style.transform = `translate3d(${(currentX - 320).toFixed(1)}px, ${(currentY - 320).toFixed(1)}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!reduce) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -50) {
            p.y = height + 50;
            p.x = Math.random() * width;
          }
          if (p.x < -50) p.x = width + 50;
          if (p.x > width + 50) p.x = -50;
        }

        const parallaxY =
          (((p.y - smoothScroll * p.depth * 0.22) % (height + 100)) + (height + 100)) %
            (height + 100) -
          50;
        const pulse = reduce
          ? 0.85
          : 0.52 + 0.48 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
        const alpha = p.alpha * pulse;
        const rgb = PALETTE[p.hue];

        if (p.kind === "flare") {
          const halo = ctx.createRadialGradient(p.x, parallaxY, 0, p.x, parallaxY, p.r * 9);
          halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha)})`);
          halo.addColorStop(0.18, `rgba(${rgb}, ${alpha * 0.72})`);
          halo.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.12})`);
          halo.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(p.x, parallaxY, p.r * 9, 0, Math.PI * 2);
          ctx.fill();

          const horizLen = p.r * (16 + pulse * 14);
          const hStreak = ctx.createLinearGradient(
            p.x - horizLen,
            parallaxY,
            p.x + horizLen,
            parallaxY,
          );
          hStreak.addColorStop(0, `rgba(${rgb}, 0)`);
          hStreak.addColorStop(0.42, `rgba(${rgb}, ${alpha * 0.42})`);
          hStreak.addColorStop(0.5, `rgba(255, 255, 255, ${Math.min(1, alpha * 0.92)})`);
          hStreak.addColorStop(0.58, `rgba(${rgb}, ${alpha * 0.42})`);
          hStreak.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = hStreak;
          ctx.fillRect(p.x - horizLen, parallaxY - 0.7, horizLen * 2, 1.4);

          const vertLen = p.r * (7 + pulse * 5);
          const vStreak = ctx.createLinearGradient(
            p.x,
            parallaxY - vertLen,
            p.x,
            parallaxY + vertLen,
          );
          vStreak.addColorStop(0, `rgba(${rgb}, 0)`);
          vStreak.addColorStop(0.5, `rgba(255, 255, 255, ${alpha * 0.65})`);
          vStreak.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = vStreak;
          ctx.fillRect(p.x - 0.6, parallaxY - vertLen, 1.2, vertLen * 2);
        } else if (p.kind === "bokeh") {
          const bokeh = ctx.createRadialGradient(p.x, parallaxY, p.r * 0.15, p.x, parallaxY, p.r);
          bokeh.addColorStop(0, `rgba(${rgb}, ${alpha * 0.28})`);
          bokeh.addColorStop(0.7, `rgba(${rgb}, ${alpha * 0.2})`);
          bokeh.addColorStop(0.9, `rgba(255, 255, 255, ${alpha * 0.55})`);
          bokeh.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = bokeh;
          ctx.beginPath();
          ctx.arc(p.x, parallaxY, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, alpha)})`;
          ctx.beginPath();
          ctx.arc(p.x, parallaxY, p.r, 0, Math.PI * 2);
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
      className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[radial-gradient(ellipse_at_24%_48%,#330c18_0%,#120a1c_40%,#07050b_74%,#030206_100%)]"
    >
      {/* Deep crimson, sunset & plum nebula blooms */}
      <div className="cinema-orb cinema-orb-a" />
      <div className="cinema-orb cinema-orb-b" />
      <div className="cinema-orb cinema-orb-c" />

      {/* Cinematic diagonal light leaks */}
      <div className="cinema-leak cinema-leak-a" />
      <div className="cinema-leak cinema-leak-b" />

      {/* Anamorphic horizontal lens flare streaks */}
      <div className="cinema-flare-streak cinema-flare-top" />
      <div className="cinema-flare-streak cinema-flare-mid" />

      {/* Optical bokeh rings inspired by the uploaded portrait */}
      <div
        className="cinema-lens-ring right-[8vw] top-[10vh] size-[18rem] sm:size-[24rem]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,222,204,0.16) 0%, rgba(217,47,82,0.16) 30%, rgba(127,76,153,0.14) 56%, transparent 74%)",
          boxShadow: "inset 0 0 0 1px rgba(255,212,196,0.22), 0 0 80px rgba(217,47,82,0.18)",
        }}
      />
      <div
        className="cinema-lens-ring left-[12vw] top-[46vh] size-[14rem] sm:size-[18rem]"
        style={{
          animationDelay: "-7s",
          background:
            "radial-gradient(circle, rgba(217,47,82,0.22) 0%, rgba(243,139,84,0.14) 40%, rgba(127,76,153,0.08) 64%, transparent 78%)",
          boxShadow: "inset 0 0 0 1px rgba(255,198,184,0.2)",
        }}
      />
      <div
        className="cinema-lens-ring bottom-[8vh] right-[18vw] size-[9rem] sm:size-[13rem]"
        style={{
          animationDelay: "-3.5s",
          background:
            "radial-gradient(circle, rgba(127,76,153,0.24) 0%, rgba(34,29,66,0.18) 50%, transparent 76%)",
          boxShadow: "inset 0 0 0 1px rgba(196,156,216,0.22)",
        }}
      />

      {/* Interactive optical liquid-glass reflection gliding behind cards */}
      <div
        ref={pointerGlowRef}
        className="absolute left-0 top-0 size-[40rem] rounded-full opacity-55 mix-blend-screen will-change-transform max-md:hidden"
        style={{
          transform: "translate3d(28vw, 8vh, 0)",
          background:
            "radial-gradient(circle, rgba(243,139,84,0.2) 0%, rgba(217,47,82,0.15) 34%, rgba(127,76,153,0.09) 56%, transparent 74%)",
        }}
      />

      {/* Subtle architectural prismatic glass horizon shimmer */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(125deg, transparent 0%, rgba(255,232,216,0.24) 28%, transparent 44%, rgba(217,47,82,0.22) 66%, rgba(127,76,153,0.16) 80%, transparent 94%)",
        }}
      />

      {/* Twinkling starfield, 4-point lens flare stars, and optical bokeh */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block size-full opacity-95 mix-blend-screen"
      />
    </div>
  );
}
