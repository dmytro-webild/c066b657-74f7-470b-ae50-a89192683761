"use client";

import { useEffect, useRef } from "react";

type PulseWave = {
  angle: number;
  age: number;
  speed: number;
  strength: number;
};

type OrbitalSpeck = {
  angle: number;
  speed: number;
  radiusOffset: number;
  size: number;
  alpha: number;
  phase: number;
  bright: boolean;
};

type PlanetAudioVisualizerProps = {
  isPlaying?: boolean;
  pulseSignal?: { id: number; angle: number } | null;
  className?: string;
};

const BAR_COUNT = 128;

function shortestAngleDiff(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export default function PlanetAudioVisualizer({
  isPlaying = false,
  pulseSignal = null,
  className,
}: PlanetAudioVisualizerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playingRef = useRef(isPlaying);
  const pulsesRef = useRef<PulseWave[]>([]);

  useEffect(() => {
    playingRef.current = isPlaying;
    if (isPlaying) {
      pulsesRef.current.push({
        angle: -Math.PI * 0.5,
        age: 0,
        speed: 4.2,
        strength: 0.9,
      });
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!pulseSignal) return;
    pulsesRef.current.push({
      angle: pulseSignal.angle,
      age: 0,
      speed: 4.8,
      strength: 1.15,
    });
    if (pulsesRef.current.length > 6) {
      pulsesRef.current.shift();
    }
  }, [pulseSignal]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bars = new Float32Array(BAR_COUNT);
    const peaks = new Float32Array(BAR_COUNT);
    const specks: OrbitalSpeck[] = Array.from({ length: 34 }, (_, i) => ({
      angle: (i / 34) * Math.PI * 2 + (Math.sin(i * 19.3) * 0.25),
      speed: (i % 2 === 0 ? 1 : -1) * (0.045 + ((i * 17) % 10) * 0.008),
      radiusOffset: 0.018 + ((i * 29) % 100) / 100 * 0.115,
      size: 0.7 + ((i * 13) % 10) * 0.16,
      alpha: 0.28 + ((i * 23) % 10) * 0.06,
      phase: i * 1.17,
      bright: i % 5 === 0,
    }));

    const pointer = {
      angle: -Math.PI * 0.3,
      dist: 1,
      active: 0,
      targetActive: 0,
      velocity: 0,
      lastX: 0,
      lastY: 0,
    };

    let width = 1;
    let height = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let time = 0;
    let last = performance.now();
    let inView = true;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const radius = Math.min(rect.width, rect.height) * 0.5;
      const dist = Math.hypot(dx, dy) / Math.max(1, radius);

      const moveDist = Math.hypot(e.clientX - pointer.lastX, e.clientY - pointer.lastY);
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;
      pointer.velocity = Math.min(1.5, pointer.velocity + moveDist * 0.008);

      pointer.angle = Math.atan2(dy, dx);
      pointer.dist = dist;
      if (dist < 1.38) {
        pointer.targetActive = Math.max(0, 1 - Math.abs(dist - 0.7) / 0.78);
      } else {
        pointer.targetActive = 0;
      }
    };

    const onPointerLeave = () => {
      pointer.targetActive = 0;
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const playing = playingRef.current;
      const energy = playing ? 1.0 : 0.56;
      const tempo = playing ? 1.55 : 0.78;
      if (!reduce) {
        time += dt * tempo;
      }

      pointer.active += (pointer.targetActive - pointer.active) * Math.min(1, dt * 6);
      pointer.velocity *= Math.pow(0.08, dt);

      // Update expanding click/tap shockwave pulses
      const pulses = pulsesRef.current;
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        pulses[i].age += dt;
        if (pulses[i].age > 1.8) {
          pulses.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const size = Math.min(width, height);
      const baseR = size * 0.342;
      const maxBarLen = size * 0.118;
      const innerTickMax = size * 0.024;

      // Subtle simulated multi-band audio beat envelope
      const bassBeat = reduce
        ? 0.28
        : Math.pow(0.5 + 0.5 * Math.sin(time * 3.1), playing ? 2.8 : 2.0) * (playing ? 0.52 : 0.22);
      const midWave = reduce ? 0.2 : (0.5 + 0.5 * Math.sin(time * 1.9 + 1.1)) * 0.28;

      const outerPoints: { x: number; y: number }[] = [];

      for (let i = 0; i < BAR_COUNT; i += 1) {
        const angle = (i / BAR_COUNT) * Math.PI * 2 - Math.PI * 0.5;

        // Multi-harmonic musical spectrum simulation around the circle
        const h1 = Math.sin(angle * 4 + time * 1.65);
        const h2 = Math.sin(angle * 7 - time * 2.35 + 0.9);
        const h3 = Math.cos(angle * 13 + time * 3.4);
        const h4 = Math.sin(angle * 23 - time * 4.1 + i * 0.21);
        const sym = Math.cos(angle * 2 - time * 0.7);

        let target =
          0.14 +
          (0.16 * (0.5 + 0.5 * h1) +
            0.14 * (0.5 + 0.5 * h2) +
            0.11 * (0.5 + 0.5 * h3) +
            0.09 * Math.abs(h4) * (0.55 + 0.45 * sym)) *
            energy;

        // Add subtle bass pulse centered symmetrically across 4 quadrants
        target += bassBeat * (0.45 + 0.55 * Math.pow(Math.cos(angle * 2 + time * 0.5), 2));
        target += midWave * 0.22 * (0.5 + 0.5 * Math.sin(angle * 6 - time * 1.2));

        // Interactive cursor proximity excitation
        if (pointer.active > 0.01) {
          const diff = shortestAngleDiff(angle, pointer.angle);
          const near = Math.exp(-(diff * diff) / 0.14);
          const ripple = Math.sin(Math.abs(diff) * 14 - time * 9) * 0.5 + 0.5;
          const halo = Math.exp(-(diff * diff) / 0.48) * ripple * 0.36;
          target += (near * (0.68 + pointer.velocity * 0.42) + halo * (0.5 + pointer.velocity * 0.4)) * pointer.active;
        }

        // Expanding shockwave pulses from clicks/taps
        for (let p = 0; p < pulses.length; p += 1) {
          const pulse = pulses[p];
          const adiff = Math.abs(shortestAngleDiff(angle, pulse.angle));
          const waveFront = pulse.age * pulse.speed;
          const band = adiff - waveFront;
          const ringHit = Math.exp(-(band * band) / 0.055);
          const fade = Math.max(0, 1 - pulse.age / 1.8);
          target += ringHit * pulse.strength * fade * 0.85;
        }

        const clamped = Math.min(1.18, Math.max(0.08, target));
        const prev = bars[i];
        const riseRate = clamped > prev ? 18 : 7.5;
        bars[i] = reduce ? clamped : prev + (clamped - prev) * Math.min(1, dt * riseRate);

        if (bars[i] > peaks[i]) {
          peaks[i] = bars[i];
        } else {
          peaks[i] = Math.max(bars[i], peaks[i] - dt * 0.36);
        }

        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const barLen = bars[i] * maxBarLen;
        outerPoints.push({
          x: cx + cos * (baseR + barLen),
          y: cy + sin * (baseR + barLen),
        });
      }

      // Subtle glowing base circle hugging planet rim
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.strokeStyle = playing
        ? "rgba(255, 84, 120, 0.46)"
        : "rgba(255, 220, 228, 0.24)";
      ctx.lineWidth = Math.max(1, size * 0.0022);
      ctx.stroke();
      ctx.restore();

      // Continuous luminous outer waveform ribbon tracing bar peaks
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= BAR_COUNT; i += 1) {
        const pt = outerPoints[i % BAR_COUNT];
        const nextPt = outerPoints[(i + 1) % BAR_COUNT];
        const mx = (pt.x + nextPt.x) * 0.5;
        const my = (pt.y + nextPt.y) * 0.5;
        if (i === 0) {
          ctx.moveTo(mx, my);
        } else {
          ctx.quadraticCurveTo(pt.x, pt.y, mx, my);
        }
      }
      ctx.closePath();

      const ribbonGrad = ctx.createLinearGradient(0, 0, width, height);
      ribbonGrad.addColorStop(0, "rgba(255, 245, 248, 0.72)");
      ribbonGrad.addColorStop(0.28, "rgba(255, 55, 95, 0.65)");
      ribbonGrad.addColorStop(0.62, "rgba(250, 36, 60, 0.55)");
      ribbonGrad.addColorStop(1, "rgba(255, 160, 185, 0.68)");

      ctx.strokeStyle = ribbonGrad;
      ctx.lineWidth = Math.max(1.2, size * 0.0028);
      ctx.shadowColor = "rgba(255, 55, 95, 0.7)";
      ctx.shadowBlur = size * 0.025;
      ctx.stroke();
      ctx.restore();

      // Draw crisp radial frequency bars + subtle inner echo ticks
      const barWidth = Math.max(1.5, ((Math.PI * 2 * baseR) / BAR_COUNT) * 0.44);
      ctx.lineCap = "round";

      for (let i = 0; i < BAR_COUNT; i += 1) {
        const angle = (i / BAR_COUNT) * Math.PI * 2 - Math.PI * 0.5;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const amp = bars[i];
        const barLen = amp * maxBarLen;

        // Proximity highlight intensity
        let hot = 0;
        if (pointer.active > 0.01) {
          const diff = shortestAngleDiff(angle, pointer.angle);
          hot = Math.exp(-(diff * diff) / 0.16) * pointer.active;
        }
        for (let p = 0; p < pulses.length; p += 1) {
          const pulse = pulses[p];
          const adiff = Math.abs(shortestAngleDiff(angle, pulse.angle));
          const band = adiff - pulse.age * pulse.speed;
          const fade = Math.max(0, 1 - pulse.age / 1.8);
          hot = Math.min(1, hot + Math.exp(-(band * band) / 0.06) * fade);
        }

        const x0 = cx + cos * (baseR + size * 0.003);
        const y0 = cy + sin * (baseR + size * 0.003);
        const x1 = cx + cos * (baseR + barLen);
        const y1 = cy + sin * (baseR + barLen);

        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        const alphaBase = 0.28 + Math.min(0.7, amp * 0.58 + hot * 0.35);
        g.addColorStop(0, `rgba(184, 35, 90, ${alphaBase * 0.72})`);
        g.addColorStop(0.5, `rgba(250, 36, 60, ${alphaBase})`);
        g.addColorStop(
          0.86,
          `rgba(255, 110, 145, ${Math.min(1, alphaBase * 1.12)})`,
        );
        g.addColorStop(
          1,
          hot > 0.2 || amp > 0.58
            ? `rgba(255, 255, 255, ${Math.min(1, 0.72 + hot * 0.28)})`
            : `rgba(255, 200, 214, ${Math.min(0.95, alphaBase)})`,
        );

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = g;
        ctx.lineWidth = barWidth * (0.9 + hot * 0.35);
        ctx.stroke();

        // Subtle peak cap dot floating just past louder bars
        if (peaks[i] > 0.42 || hot > 0.22) {
          const px = cx + cos * (baseR + peaks[i] * maxBarLen + size * 0.009);
          const py = cy + sin * (baseR + peaks[i] * maxBarLen + size * 0.009);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.85, barWidth * 0.42), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 240, 245, ${Math.min(0.95, 0.32 + hot * 0.6)})`;
          ctx.fill();
        }

        // Mirrored faint inner echo tick hugging inside the planet edge
        if (i % 2 === 0) {
          const inLen = Math.min(innerTickMax, barLen * 0.2);
          const ix0 = cx + cos * (baseR - size * 0.004);
          const iy0 = cy + sin * (baseR - size * 0.004);
          const ix1 = cx + cos * (baseR - size * 0.004 - inLen);
          const iy1 = cy + sin * (baseR - size * 0.004 - inLen);
          ctx.beginPath();
          ctx.moveTo(ix0, iy0);
          ctx.lineTo(ix1, iy1);
          ctx.strokeStyle = `rgba(255, 160, 185, ${0.14 + hot * 0.34})`;
          ctx.lineWidth = Math.max(1, barWidth * 0.55);
          ctx.stroke();
        }
      }

      // Fine orbital stardust specks drifting along outer corona
      for (let i = 0; i < specks.length; i += 1) {
        const s = specks[i];
        const a = s.angle + time * s.speed * (playing ? 1.5 : 1);
        const r = baseR + size * s.radiusOffset + Math.sin(time * 1.4 + s.phase) * size * 0.008;
        const sx = cx + Math.cos(a) * r;
        const sy = cy + Math.sin(a) * r;
        const twinkle = 0.45 + 0.55 * Math.sin(time * 2.2 + s.phase);
        const alpha = s.alpha * twinkle * (playing ? 1.2 : 0.9);
        ctx.beginPath();
        ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.bright
          ? `rgba(255, 255, 255, ${Math.min(1, alpha)})`
          : `rgba(255, 120, 150, ${Math.min(0.9, alpha)})`;
        ctx.fill();
      }

      if (!reduce && inView && !document.hidden) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (inView && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(drawFrame);
      }
    });

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!reduce && inView && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    observer.observe(host);
    resize();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    if (reduce) {
      drawFrame(performance.now());
    } else {
      raf = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={className ?? "pointer-events-none absolute inset-0"}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
