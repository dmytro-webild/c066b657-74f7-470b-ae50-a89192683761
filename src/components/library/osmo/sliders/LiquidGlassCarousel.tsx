"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ExternalLink, Pause, Play } from "lucide-react";
import LaunchfolioTwoTone from "@/components/kit/LaunchfolioTwoTone";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export interface LiquidGlassItem {
  image: string;
  title: string;
  subtitle?: string;
  mood?: string;
  accent?: string;
  alt?: string;
  href?: string;
  hrefLabel?: string;
  source?: "youtube" | "spotify";
  playLabel?: string;
}

interface LiquidGlassCarouselProps {
  titleQuiet?: string;
  title?: string;
  description?: string;
  items: LiquidGlassItem[];
  wheel?: "horizontal" | "all" | "off";
  lensColor?: string;
  activeTrackIndex?: number;
  isPlaying?: boolean;
  onPlayItem?: (index: number) => void;
  filterSlot?: ReactNode;
  footerSlot?: ReactNode;
  className?: string;
}

const getFallbackBackground = (accent?: string) =>
  `radial-gradient(circle at 28% 24%, ${accent ?? "#d9414a"}, #241029 58%, #07050b 100%)`;

const getMetrics = (width: number) => {
  if (width < 520) {
    const size = Math.round(Math.min(248, Math.max(198, width * 0.6)));
    return { size, gapFactor: 0.56, stackStep: 0.22, zDrop: 120, rot: 54 };
  }
  if (width < 900) {
    const size = Math.round(Math.min(296, Math.max(242, width * 0.36)));
    return { size, gapFactor: 0.62, stackStep: 0.24, zDrop: 145, rot: 56 };
  }
  const size = Math.round(Math.min(324, Math.max(276, width * 0.25)));
  return { size, gapFactor: 0.66, stackStep: 0.25, zDrop: 165, rot: 58 };
};

const LiquidGlassCarousel = ({
  titleQuiet = "01 / Official Releases",
  title = "Spin the Catalogue",
  description = "Drag, scroll, scrub, or step through the catalogue. Click the center sleeve to play the official track right here.",
  items,
  wheel = "horizontal",
  activeTrackIndex,
  isPlaying = false,
  onPlayItem,
  filterSlot,
  footerSlot,
  className,
}: LiquidGlassCarouselProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const goToRef = useRef<(targetIndex: number) => void>(() => {});
  const stepRef = useRef<(delta: number) => void>(() => {});
  const onPlayRef = useRef(onPlayItem);
  const [active, setActive] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [cardSize, setCardSize] = useState(312);

  useEffect(() => {
    onPlayRef.current = onPlayItem;
  }, [onPlayItem]);

  const total = items.length;

  const repeats = useMemo(() => {
    if (total === 0) return 0;
    if (total === 1) return 1;
    if (total === 2) return 5;
    if (total <= 5) return 3;
    return 1;
  }, [total]);

  const virtualCount = total * repeats;
  const virtualItems = useMemo(() => {
    const out: { item: LiquidGlassItem; srcIndex: number; vIndex: number; key: string }[] = [];
    for (let r = 0; r < repeats; r++) {
      for (let i = 0; i < total; i++) {
        const item = items[i];
        out.push({
          item,
          srcIndex: i,
          vIndex: r * total + i,
          key: `${r}-${i}-${item.title}`,
        });
      }
    }
    return out;
  }, [items, repeats, total]);

  const safeActive = total > 0 ? Math.min(active, total - 1) : 0;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || total === 0 || virtualCount === 0) {
      setActive(0);
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = Math.max(1, stage.clientWidth);
    let metrics = getMetrics(width);
    setCardSize(metrics.size);

    // Continuous position in virtual-item units (e.g. 0, 1, 2 ...)
    let pos = 0;
    let targetPos = 0;
    let velocity = 0;
    let snapped = true;
    let lastInput = performance.now();
    let lastCenter = 0;
    let dragging = false;
    let dragPointerId: number | null = null;
    let dragStartX = 0;
    let dragLastX = 0;
    let dragDist = 0;
    let dragVel = 0;
    let dragMoveT = 0;
    let suppressClick = false;
    let dragPointerType = "mouse";
    let raf = 0;
    let visible = true;

    const ease = 0.11;
    const snapEase = 0.11;
    const touchEase = 0.25;
    const friction = 0.86;
    const snapIdle = 95;
    const flickIdle = 90;
    const clickSlop = 6;
    const touchClickSlop = 12;

    const wrapOffset = (raw: number, period: number) => {
      if (period <= 0) return raw;
      const half = period / 2;
      return ((((raw + half) % period) + period) % period) - half;
    };

    const sourceOfVirtual = (vIdx: number) => ((vIdx % total) + total) % total;

    const layoutCards = () => {
      const size = metrics.size;
      const sideGap = size * metrics.gapFactor;
      const stackStep = size * metrics.stackStep;
      const maxVisibleOffset = Math.min(virtualCount / 2, width < 520 ? 3.2 : width < 900 ? 4.4 : 5.6);

      for (let v = 0; v < virtualCount; v++) {
        const node = cardRefs.current[v];
        if (!node) continue;

        if (virtualCount === 1) {
          node.style.transform = `translate3d(-50%, 0, 48px) rotateY(0deg) scale(1)`;
          node.style.opacity = "1";
          node.style.zIndex = "100";
          node.style.pointerEvents = "auto";
          node.setAttribute("data-centered", "true");
          continue;
        }

        const d = wrapOffset(v - pos, virtualCount);
        const abs = Math.abs(d);
        const sign = d < 0 ? -1 : 1;

        if (abs > maxVisibleOffset) {
          node.style.opacity = "0";
          node.style.pointerEvents = "none";
          node.style.zIndex = "0";
          node.setAttribute("data-centered", "false");
          continue;
        }

        // Classic iTunes Cover Flow 3D geometry
        let tx = 0;
        let tz = 0;
        let rotY = 0;
        let scale = 1;

        if (abs < 1) {
          const t = abs;
          const eased = t * t * (3 - 2 * t);
          tx = sign * eased * sideGap;
          tz = 48 - eased * (48 + metrics.zDrop);
          rotY = -sign * eased * metrics.rot;
          scale = 1.04 - eased * 0.16;
        } else {
          const extra = abs - 1;
          tx = sign * (sideGap + extra * stackStep);
          tz = -metrics.zDrop - extra * 24;
          rotY = -sign * Math.min(64, metrics.rot + extra * 1.4);
          scale = Math.max(0.76, 0.88 - extra * 0.02);
        }

        const fadeStart = maxVisibleOffset - 1.3;
        const opacity =
          abs <= fadeStart
            ? 1
            : Math.max(0, 1 - (abs - fadeStart) / Math.max(0.1, maxVisibleOffset - fadeStart));
        const isCentered = abs < 0.34;

        node.style.transform = `translate3d(calc(-50% + ${tx.toFixed(2)}px), 0, ${tz.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        node.style.opacity = opacity.toFixed(3);
        node.style.zIndex = String(Math.round(100 - abs * 10));
        node.style.pointerEvents = opacity > 0.08 ? "auto" : "none";
        node.setAttribute("data-centered", isCentered ? "true" : "false");
      }
    };

    const updateActive = () => {
      const ci = sourceOfVirtual(Math.round(pos));
      if (ci !== lastCenter) {
        lastCenter = ci;
        setActive(ci);
      }
    };

    setActive(0);
    layoutCards();

    stepRef.current = (delta: number) => {
      velocity = 0;
      targetPos = Math.round(targetPos) + delta;
      snapped = true;
      lastInput = performance.now();
      if (reduceMotion) {
        pos = targetPos;
        updateActive();
        layoutCards();
      }
    };

    goToRef.current = (targetSrcIndex: number) => {
      if (total <= 0) return;
      velocity = 0;
      const curSrc = sourceOfVirtual(Math.round(targetPos));
      const delta = targetSrcIndex - curSrc;
      targetPos = Math.round(targetPos) + delta;
      snapped = true;
      lastInput = performance.now();
      if (reduceMotion) {
        pos = targetPos;
        updateActive();
        layoutCards();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (wheel === "off" || total <= 1) return;
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (wheel === "horizontal" && !sideways) return;
      e.preventDefault();
      velocity = 0;
      const raw = sideways ? e.deltaX : e.deltaY;
      targetPos += raw / (metrics.size * 0.85);
      lastInput = performance.now();
      snapped = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      suppressClick = false;
      if (dragging || total <= 1) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      dragPointerId = e.pointerId;
      dragPointerType = e.pointerType || "mouse";
      dragStartX = e.clientX;
      dragLastX = e.clientX;
      dragDist = 0;
      dragVel = 0;
      dragMoveT = performance.now();
      velocity = 0;
      snapped = false;
      lastInput = dragMoveT;
      stage.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== dragPointerId) return;
      const sens = dragPointerType === "mouse" ? 1 / (metrics.size * 0.56) : 1 / (metrics.size * 0.62);
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      dragDist = Math.max(dragDist, Math.abs(e.clientX - dragStartX));
      const captureThreshold = dragPointerType === "mouse" ? clickSlop : touchClickSlop;
      if (dragDist > captureThreshold && !stage.hasPointerCapture(e.pointerId)) {
        try {
          stage.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture is unavailable on this input device.
        }
      }
      targetPos -= dx * sens;
      dragVel = dragVel * 0.55 + -dx * sens * 0.45;
      dragMoveT = performance.now();
      lastInput = dragMoveT;
      snapped = false;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      if (dragPointerId !== null && e.pointerId !== dragPointerId) return;
      dragging = false;
      if (dragPointerId !== null && stage.hasPointerCapture(dragPointerId)) {
        try {
          stage.releasePointerCapture(dragPointerId);
        } catch {
          // Ignore release errors.
        }
      }
      dragPointerId = null;
      stage.style.cursor = "";
      velocity = performance.now() - dragMoveT > flickIdle ? 0 : dragVel;
      dragVel = 0;
      lastInput = performance.now();
      snapped = false;
      suppressClick = dragDist > (dragPointerType === "mouse" ? clickSlop : touchClickSlop);
    };

    const onCardClick = (e: Event) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
        return;
      }
      const button = e.currentTarget as HTMLButtonElement | null;
      if (!button) return;
      const vAttr = button.dataset.vindex;
      const srcAttr = button.dataset.srcindex;
      if (vAttr === undefined || srcAttr === undefined) return;
      const vIdx = Number(vAttr);
      const srcIdx = Number(srcAttr);
      const d = wrapOffset(vIdx - pos, virtualCount);
      if (Math.abs(d) < 0.34 || total === 1) {
        onPlayRef.current?.(srcIdx);
        return;
      }
      velocity = 0;
      targetPos = Math.round(pos + d);
      snapped = true;
      lastInput = performance.now();
      if (reduceMotion) {
        pos = targetPos;
        updateActive();
        layoutCards();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepRef.current(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepRef.current(1);
      }
    };

    const boundCards = cardRefs.current.slice(0, virtualCount);
    boundCards.forEach((btn) => btn?.addEventListener("click", onCardClick));
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    stage.addEventListener("keydown", onKeyDown);

    const tick = () => {
      if (!dragging) {
        targetPos += velocity;
        velocity *= friction;
        if (Math.abs(velocity) < 0.002) velocity = 0;
        if (!snapped && Math.abs(velocity) < 0.015 && performance.now() - lastInput > snapIdle) {
          targetPos = Math.round(pos);
          snapped = true;
        }
      }

      if (reduceMotion) {
        pos = targetPos;
      } else {
        const follow =
          dragging && dragPointerType !== "mouse" ? touchEase : snapped ? snapEase : ease;
        pos += (targetPos - pos) * follow;
      }

      updateActive();
      layoutCards();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) tick();
    });
    viewObserver.observe(stage);

    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = Math.max(1, stage.clientWidth);
      if (nextWidth === width) return;
      width = nextWidth;
      metrics = getMetrics(width);
      setCardSize(metrics.size);
      layoutCards();
    });
    resizeObserver.observe(stage);

    tick();

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      boundCards.forEach((btn) => btn?.removeEventListener("click", onCardClick));
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      stage.removeEventListener("keydown", onKeyDown);
      stage.style.cursor = "";
    };
  }, [items, total, virtualCount, wheel]);

  useEffect(() => {
    const el = captionRef.current;
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      { yPercent: 18, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, duration: 0.35, ease: "power3.out" },
    );
    return () => {
      tween.kill();
    };
  }, [safeActive, items]);

  const current = items[safeActive] ?? items[0];
  const isCurrentPlaying =
    isPlaying && activeTrackIndex === safeActive && current?.source !== "spotify";

  // Reflection height below each album sleeve
  const reflectionHeight = Math.round(cardSize * 0.42);
  const stageHeight = cardSize + reflectionHeight + 64;

  return (
    <section
      aria-label={[titleQuiet, title].filter(Boolean).join(" ")}
      className={cn(
        "glass-divider relative w-full overflow-x-clip border-b border-border bg-transparent py-[var(--section-space)] text-foreground",
        className,
      )}
    >
      {/* Atmospheric red-crimson-pink stage backlight behind center cover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[39%] h-[24rem] w-[48rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 mix-blend-screen blur-[100px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,42,77,0.32) 0%, rgba(184,15,46,0.28) 38%, rgba(255,92,158,0.26) 66%, transparent 82%)",
        }}
      />

      <div className="relative mx-auto flex w-[var(--container)] flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <LaunchfolioTwoTone
          quiet={titleQuiet}
          strong={title}
          className="max-w-[14em] text-[length:var(--text-h2)] leading-[1] tracking-[var(--heading-tracking)]"
        />
        {description && (
          <p className="max-w-[26rem] text-[length:var(--text-small)] leading-[1.6] text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {filterSlot && (
        <div className="relative mx-auto mt-[clamp(1.25rem,2.2vw,1.75rem)] flex w-[var(--container)] flex-wrap items-center gap-2">
          <div className="liquid-track-panel inline-flex flex-wrap items-center gap-1.5 rounded-full p-1.5">
            {filterSlot}
          </div>
        </div>
      )}

      {/* iTunes-style 3D Cover Flow Stage */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Official release Cover Flow"
        style={{
          height: `${stageHeight}px`,
          perspective: "1250px",
          perspectiveOrigin: "50% 40%",
        }}
        className="relative mt-[clamp(0.75rem,1.6vw,1.25rem)] w-full cursor-grab overflow-x-clip overflow-y-visible bg-transparent pt-7 outline-none select-none focus-visible:ring-1 focus-visible:ring-accent/60 active:cursor-grabbing [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] [touch-action:pan-y]"
      >
        {/* Subtle reflective obsidian floor horizon line */}
        <div
          aria-hidden="true"
          style={{ top: `${cardSize + 29}px` }}
          className="pointer-events-none absolute inset-x-[4%] h-px opacity-60"
        >
          <div
            className="size-full"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,92,158,0.48) 20%, rgba(255,42,77,0.62) 50%, rgba(184,15,46,0.52) 80%, transparent 100%)",
            }}
          />
        </div>

        {/* Soft floor reflection sheen */}
        <div
          aria-hidden="true"
          style={{ top: `${cardSize + 30}px`, height: `${reflectionHeight + 24}px` }}
          className="pointer-events-none absolute inset-x-0 opacity-38"
        >
          <div
            className="size-full"
            style={{
              background:
                "radial-gradient(ellipse 65% 100% at 50% 0%, rgba(184,15,46,0.26) 0%, rgba(255,92,158,0.16) 45%, transparent 78%)",
            }}
          />
        </div>

        <div
          className="relative size-full"
          style={{ transformStyle: "preserve-3d" }}
        >
          {virtualItems.map(({ item, srcIndex, vIndex, key }) => {
            const showFallback = !item.image || Boolean(failedImages[item.image]);
            const isActiveCard = srcIndex === safeActive;
            const ringDist = Math.min(
              Math.abs(srcIndex - safeActive),
              total - Math.abs(srcIndex - safeActive),
            );
            return (
              <button
                key={key}
                type="button"
                ref={(node) => {
                  cardRefs.current[vIndex] = node;
                }}
                data-vindex={vIndex}
                data-srcindex={srcIndex}
                data-centered={isActiveCard ? "true" : "false"}
                aria-label={`${item.title}${item.subtitle ? ` — ${item.subtitle}` : ""}`}
                style={{
                  width: `${cardSize}px`,
                  top: "0px",
                  transformStyle: "preserve-3d",
                  transformOrigin: "center center",
                }}
                className="group absolute left-1/2 cursor-pointer border-0 bg-transparent p-0 text-left will-change-transform focus-visible:outline-none"
              >
                {/* Crisp square album cover — zero haze or grey veil */}
                <div
                  style={{ width: `${cardSize}px`, height: `${cardSize}px` }}
                  className="relative overflow-hidden rounded-[calc(var(--radius-image)*0.85)] border border-[rgba(255,224,206,0.2)] bg-card shadow-[0_20px_50px_-14px_rgba(0,0,0,0.92)] transition-[border-color,box-shadow] duration-300 group-data-[centered=true]:border-[rgba(255,236,224,0.5)] group-data-[centered=true]:shadow-[0_32px_76px_-18px_rgba(0,0,0,0.95),0_0_46px_-12px_color-mix(in_srgb,var(--accent)_45%,transparent),0_0_0_1px_rgba(255,244,236,0.3)]"
                >
                  {!showFallback ? (
                    <img
                      src={item.image}
                      alt={item.alt ?? item.title}
                      draggable={false}
                      loading={ringDist <= 5 ? "eager" : "lazy"}
                      decoding="async"
                      onError={() => {
                        setFailedImages((prev) =>
                          prev[item.image] ? prev : { ...prev, [item.image]: true },
                        );
                      }}
                      className="block size-full object-cover transition-transform duration-500 ease-out group-data-[centered=true]:group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      style={{ background: getFallbackBackground(item.accent) }}
                      className="flex size-full flex-col items-center justify-center p-6 text-center"
                    >
                      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/75">
                        {item.source === "spotify" ? "Spotify Audio" : "Official Release"}
                      </span>
                      <span className="mt-2 font-[family-name:var(--font-heading)] text-lg font-semibold leading-tight text-white">
                        {item.title}
                      </span>
                      {item.mood && (
                        <span className="mt-2 text-[0.7rem] uppercase tracking-[0.12em] text-white/70">
                          {item.mood}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Iconic iTunes glossy mirror reflection underneath */}
                <div
                  aria-hidden="true"
                  style={{
                    width: `${cardSize}px`,
                    height: `${reflectionHeight}px`,
                    marginTop: "3px",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.14) 48%, rgba(0,0,0,0) 94%)",
                    maskImage:
                      "linear-gradient(to bottom, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.14) 48%, rgba(0,0,0,0) 94%)",
                  }}
                  className="pointer-events-none relative overflow-hidden rounded-[calc(var(--radius-image)*0.85)]"
                >
                  {!showFallback ? (
                    <img
                      src={item.image}
                      alt=""
                      draggable={false}
                      loading={ringDist <= 5 ? "eager" : "lazy"}
                      decoding="async"
                      style={{
                        width: `${cardSize}px`,
                        height: `${cardSize}px`,
                        transform: "scaleY(-1)",
                        transformOrigin: "center center",
                      }}
                      className="absolute top-0 left-0 block object-cover"
                    />
                  ) : (
                    <div
                      style={{
                        width: `${cardSize}px`,
                        height: `${cardSize}px`,
                        background: getFallbackBackground(item.accent),
                        transform: "scaleY(-1)",
                        transformOrigin: "center center",
                      }}
                      className="absolute top-0 left-0"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {current && (
        <div className="relative mx-auto -mt-2 flex w-[var(--container)] flex-col items-center gap-5 text-center">
          <div ref={captionRef} aria-live="polite" className="flex flex-col items-center gap-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {current.source && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[length:var(--text-label)] font-semibold",
                    current.source === "spotify"
                      ? "spotify-glass-pill"
                      : "glass-pill text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      current.source === "spotify"
                        ? "bg-[#1ed760] shadow-[0_0_8px_#1ed760]"
                        : "bg-accent shadow-[0_0_8px_var(--accent)]",
                    )}
                    aria-hidden="true"
                  />
                  {current.source === "spotify" ? "Spotify Audio" : "YouTube Video"}
                </span>
              )}
              {current.mood && (
                <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[length:var(--text-label)] font-semibold text-accent">
                  {current.mood}
                </span>
              )}
            </div>
            <h3 className="text-[length:calc(var(--text-h3)*0.9)] leading-[1.15] tracking-[var(--heading-tracking)] text-foreground">
              {current.title}
            </h3>
            {current.subtitle && (
              <p className="text-[length:var(--text-small)] text-muted-foreground">
                {current.subtitle}
              </p>
            )}
          </div>

          {/* Liquid glass Cover Flow control dock with classic scrubber bar */}
          <div className="liquid-track-panel flex w-full max-w-[34rem] flex-col items-center gap-4 rounded-[1.5rem] px-5 py-4 sm:px-6">
            <div className="flex w-full flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous release"
                onClick={() => stepRef.current(-1)}
                className="btn-secondary size-11 !min-h-0 !rounded-full !p-0"
              >
                <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="size-4 -scale-x-100">
                  <path
                    d="M2 9h13M10 4l5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {onPlayItem && (
                <button
                  type="button"
                  onClick={() => onPlayItem(safeActive)}
                  className="btn-primary min-w-[11rem]"
                >
                  {isCurrentPlaying ? (
                    <>
                      <Pause className="size-4 fill-current" aria-hidden="true" />
                      Playing Now
                    </>
                  ) : current.source === "spotify" ? (
                    <>
                      <ExternalLink className="size-4" aria-hidden="true" />
                      {current.playLabel ?? "Open in Spotify"}
                    </>
                  ) : (
                    <>
                      <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
                      {current.playLabel ?? "Play Video"}
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                aria-label="Next release"
                onClick={() => stepRef.current(1)}
                className="btn-secondary size-11 !min-h-0 !rounded-full !p-0"
              >
                <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="size-4">
                  <path
                    d="M2 9h13M10 4l5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {items.length > 1 && (
              <div className="flex w-full items-center gap-3">
                <span className="w-8 shrink-0 text-left text-[0.7rem] font-semibold tabular-nums text-foreground">
                  {String(safeActive + 1).padStart(2, "0")}
                </span>
                <input
                  type="range"
                  min={0}
                  max={items.length - 1}
                  step={1}
                  value={safeActive}
                  onChange={(e) => goToRef.current(Number(e.target.value))}
                  aria-label="Browse releases with Cover Flow scrubber"
                  className="coverflow-scrubber"
                />
                <span className="w-8 shrink-0 text-right text-[0.7rem] font-medium tabular-nums text-muted-foreground">
                  {String(items.length).padStart(2, "0")}
                </span>
              </div>
            )}

            {current.href && (
              <a
                href={current.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-link text-[length:var(--text-label)] underline decoration-border underline-offset-4 hover:decoration-current"
              >
                {current.hrefLabel ??
                  (current.source === "spotify" ? "Open on Spotify" : "Open on YouTube")}
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}

      {footerSlot && (
        <div className="relative mx-auto mt-[clamp(2.5rem,4.5vw,3.5rem)] w-[var(--container)]">
          {footerSlot}
        </div>
      )}
    </section>
  );
};

export default LiquidGlassCarousel;
