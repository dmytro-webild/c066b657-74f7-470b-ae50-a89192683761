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
  `radial-gradient(circle at 28% 24%, ${accent ?? "#647dff"}, #11183c 58%, #040510 100%)`;

const getMetrics = (width: number) => {
  if (width < 520) {
    const size = Math.round(Math.min(264, Math.max(216, width * 0.68)));
    return { size, gap: 20, stride: size + 20 };
  }
  if (width < 900) {
    const size = Math.round(Math.min(316, Math.max(256, width * 0.42)));
    return { size, gap: 26, stride: size + 26 };
  }
  const size = Math.round(Math.min(352, Math.max(296, width * 0.27)));
  return { size, gap: 32, stride: size + 32 };
};

const LiquidGlassCarousel = ({
  titleQuiet = "01 / Official Releases",
  title = "Spin the Catalogue",
  description = "Drag, scroll, or step through the catalogue. Click the center sleeve to play the official track right here.",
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
  const goRef = useRef<(step: number) => void>(() => {});
  const onPlayRef = useRef(onPlayItem);
  const [active, setActive] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [cardSize, setCardSize] = useState(328);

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

    let scroll = 0;
    let target = 0;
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

    const ease = 0.095;
    const snapEase = 0.09;
    const touchEase = 0.24;
    const friction = 0.88;
    const snapIdle = 110;
    const flickIdle = 95;
    const dragSpeed = 1.25;
    const touchSpeed = 1.05;
    const wheelSpeed = 1.1;
    const clickSlop = 6;
    const touchClickSlop = 12;

    const cycleWidth = () => virtualCount * metrics.stride;

    const wrapDelta = (raw: number, period: number) => {
      if (period <= 0) return raw;
      const half = period / 2;
      return ((((raw + half) % period) + period) % period) - half;
    };

    const nearestVirtual = (value: number) => Math.round(value / metrics.stride);

    const sourceOfVirtual = (vIdx: number) => ((vIdx % total) + total) % total;

    const layoutCards = () => {
      const period = cycleWidth();
      const maxVisible = width * 0.5 + metrics.size * 1.15;

      for (let v = 0; v < virtualCount; v++) {
        const node = cardRefs.current[v];
        if (!node) continue;

        if (virtualCount === 1) {
          node.style.transform = `translate3d(-50%, -50%, 0) scale(1)`;
          node.style.opacity = "1";
          node.style.zIndex = "20";
          node.style.pointerEvents = "auto";
          node.setAttribute("data-centered", "true");
          continue;
        }

        const dx = wrapDelta(v * metrics.stride - scroll, period);
        const absDx = Math.abs(dx);

        if (absDx > maxVisible) {
          node.style.opacity = "0";
          node.style.pointerEvents = "none";
          node.style.zIndex = "0";
          node.setAttribute("data-centered", "false");
          continue;
        }

        const norm = Math.min(1, absDx / (metrics.stride * 2.15));
        const scale = 1 - Math.pow(norm, 0.85) * 0.26;
        const opacity = 1 - Math.pow(norm, 1.15) * 0.54;
        const isCentered = absDx < metrics.stride * 0.32;

        node.style.transform = `translate3d(calc(-50% + ${dx.toFixed(2)}px), -50%, 0) scale(${scale.toFixed(4)})`;
        node.style.opacity = opacity.toFixed(3);
        node.style.zIndex = String(Math.round(30 - norm * 25));
        node.style.pointerEvents = "auto";
        node.setAttribute("data-centered", isCentered ? "true" : "false");
      }
    };

    const updateActive = () => {
      const ci = sourceOfVirtual(nearestVirtual(scroll));
      if (ci !== lastCenter) {
        lastCenter = ci;
        setActive(ci);
      }
    };

    setActive(0);
    layoutCards();

    goRef.current = (step: number) => {
      velocity = 0;
      target = (nearestVirtual(target) + step) * metrics.stride;
      snapped = true;
      lastInput = performance.now();
      if (reduceMotion) {
        scroll = target;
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
      target += (sideways ? e.deltaX : e.deltaY) * wheelSpeed;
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
      const sens = dragPointerType === "mouse" ? dragSpeed : touchSpeed;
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
      target -= dx * sens;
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
      const button = (e.currentTarget as HTMLButtonElement | null);
      if (!button) return;
      const vAttr = button.dataset.vindex;
      const srcAttr = button.dataset.srcindex;
      if (vAttr === undefined || srcAttr === undefined) return;
      const vIdx = Number(vAttr);
      const srcIdx = Number(srcAttr);
      const period = cycleWidth();
      const dx = wrapDelta(vIdx * metrics.stride - scroll, period);
      if (Math.abs(dx) < metrics.stride * 0.34 || total === 1) {
        onPlayRef.current?.(srcIdx);
        return;
      }
      velocity = 0;
      target = scroll + dx;
      target = nearestVirtual(target) * metrics.stride;
      snapped = true;
      lastInput = performance.now();
      if (reduceMotion) {
        scroll = target;
        updateActive();
        layoutCards();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goRef.current(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goRef.current(1);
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
        target += velocity;
        velocity *= friction;
        if (Math.abs(velocity) < 0.08) velocity = 0;
        if (!snapped && Math.abs(velocity) < 0.45 && performance.now() - lastInput > snapIdle) {
          target = nearestVirtual(scroll) * metrics.stride;
          snapped = true;
        }
      }

      if (reduceMotion) {
        scroll = target;
      } else {
        const follow =
          dragging && dragPointerType !== "mouse" ? touchEase : snapped ? snapEase : ease;
        scroll += (target - scroll) * follow;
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
      const currentIdx = nearestVirtual(scroll);
      width = nextWidth;
      metrics = getMetrics(width);
      setCardSize(metrics.size);
      scroll = currentIdx * metrics.stride;
      target = scroll;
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

  return (
    <section
      aria-label={[titleQuiet, title].filter(Boolean).join(" ")}
      className={cn(
        "glass-divider relative w-full overflow-x-clip border-b border-border bg-transparent py-[var(--section-space)] text-foreground",
        className,
      )}
    >
      {/* Cosmic light leak glowing behind the active sleeve */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] h-[22rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 mix-blend-screen blur-[95px]"
        style={{
          background:
            "radial-gradient(circle, rgba(92,225,255,0.28) 0%, rgba(157,107,255,0.2) 48%, transparent 76%)",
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
          {filterSlot}
        </div>
      )}

      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Official release artwork"
        style={{ height: `${cardSize + 96}px` }}
        className="relative mt-[clamp(0.5rem,1.2vw,0.875rem)] w-full cursor-grab overflow-x-clip overflow-y-visible bg-transparent py-12 outline-none select-none focus-visible:ring-1 focus-visible:ring-accent/60 active:cursor-grabbing [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] [touch-action:pan-y]"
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
                height: `${cardSize}px`,
              }}
              className="group absolute left-1/2 top-1/2 overflow-hidden rounded-[var(--radius-image)] border border-[var(--glass-border)] bg-card p-0 text-left will-change-transform data-[centered=true]:border-[var(--glass-border-strong)] data-[centered=true]:shadow-[0_28px_72px_-16px_rgba(0,4,24,0.92),0_0_42px_-12px_color-mix(in_srgb,var(--accent)_42%,transparent),0_0_0_1px_rgba(255,255,255,0.22)]"
            >
              {!showFallback ? (
                <img
                  src={item.image}
                  alt={item.alt ?? item.title}
                  draggable={false}
                  loading={ringDist <= 4 ? "eager" : "lazy"}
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
                  <span className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/70">
                    {item.source === "spotify" ? "Spotify Audio" : "Official Release"}
                  </span>
                  <span className="mt-2 font-[family-name:var(--font-heading)] text-lg font-semibold leading-tight text-white">
                    {item.title}
                  </span>
                  {item.mood && (
                    <span className="mt-2 text-[0.7rem] uppercase tracking-[0.12em] text-white/65">
                      {item.mood}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {current && (
        <div className="relative mx-auto mt-[clamp(0.25rem,0.8vw,0.5rem)] flex w-[var(--container)] flex-col items-center gap-6 text-center">
          <div ref={captionRef} aria-live="polite" className="flex flex-col items-center gap-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {current.source && (
                <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[length:var(--text-label)] font-semibold text-foreground">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      current.source === "spotify" ? "bg-[#1db954] shadow-[0_0_8px_#1db954]" : "bg-accent shadow-[0_0_8px_var(--accent)]",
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

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous release"
              onClick={() => goRef.current(-1)}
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
                className="btn-primary min-w-[10.5rem]"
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
              onClick={() => goRef.current(1)}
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

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[length:var(--text-label)] text-muted-foreground">
            <span className="tabular-nums font-semibold text-foreground">
              {String(safeActive + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </span>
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
