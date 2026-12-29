import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ChevronDown, Play } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import PlanetAudioVisualizer from "@/components/kit/PlanetAudioVisualizer";
import SoundRing from "@/components/kit/SoundRing";
import WeightShiftHeading from "@/components/showcase/WeightShiftHeading";
import Media from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];

type HandImage = { src: string; alt?: string };
type Button = { text: string; href: string };

type HeroCardHandProps = {
  availability?: string;
  titleQuiet?: string;
  title: string;
  descriptionLead?: string;
  description?: string;
  primaryButton?: Button & { avatarSrc?: string; youText?: string; onClick?: () => void };
  secondaryButton?: Button;
  images: HandImage[];
  introDelay?: number;
  isPlaying?: boolean;
  ariaLabel?: string;
  className?: string;
};

const HeroCardHand = ({
  availability,
  titleQuiet,
  title,
  descriptionLead,
  description,
  primaryButton,
  secondaryButton,
  introDelay = 0,
  isPlaying = false,
  ariaLabel,
  className,
}: HeroCardHandProps) => {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const planetRef = useRef<HTMLDivElement>(null);
  const [pulseSignal, setPulseSignal] = useState<{ id: number; angle: number } | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Portal planet, visualiser & SoundRing zoom as visitor scrolls into the world of music
  const portalScale = useTransform(smooth, [0, 0.65, 1], [1, 3.2, 4.5]);
  const portalRotate = useTransform(smooth, [0, 1], [0, 20]);
  const portalOpacity = useTransform(smooth, [0, 0.52, 0.78, 1], [1, 1, 0.35, 0]);

  // Inner planet sphere opens up cleanly as we pass inside
  const coreScale = useTransform(smooth, [0, 0.58, 0.85], [1, 3.5, 5.1]);
  const coreOpacity = useTransform(smooth, [0, 0.38, 0.62], [1, 0.9, 0]);

  // Tilted planetary dust rings sweep past the viewer
  const ringScale = useTransform(smooth, [0, 0.6], [1, 2.9]);
  const ringOpacity = useTransform(smooth, [0, 0.3, 0.6], [0.92, 0.72, 0]);

  // Staggered concentric orbital rings rushing past the camera
  const orbit1Scale = useTransform(smooth, [0, 0.62], [1, 2.6]);
  const orbit1Opacity = useTransform(smooth, [0, 0.25, 0.58], [0.32, 0.65, 0]);
  const orbit2Scale = useTransform(smooth, [0.04, 0.72], [0.85, 3.7]);
  const orbit2Opacity = useTransform(smooth, [0, 0.22, 0.5, 0.72], [0, 0.52, 0.4, 0]);
  const orbit3Scale = useTransform(smooth, [0.08, 0.8], [0.65, 4.8]);
  const orbit3Opacity = useTransform(smooth, [0.05, 0.3, 0.62, 0.8], [0, 0.42, 0.32, 0]);

  // Restrained cosmic bloom tight behind the planet
  const bloomScale = useTransform(smooth, [0, 0.5, 0.9], [1, 2.2, 3.0]);
  const bloomOpacity = useTransform(smooth, [0, 0.32, 0.72], [0.42, 0.72, 0.1]);

  // Title rushes gently forward and dissolves as visitor enters the planet
  const titleScale = useTransform(smooth, [0, 0.55], [1, 1.58]);
  const titleY = useTransform(smooth, [0, 0.55], [0, -24]);
  const titleOpacity = useTransform(smooth, [0, 0.3, 0.52], [1, 0.92, 0]);

  // Supporting chrome smoothly clears out immediately on scroll start
  const chromeOpacity = useTransform(smooth, [0, 0.2], [1, 0]);
  const chromeY = useTransform(smooth, [0, 0.24], [0, 32]);
  const pillY = useTransform(smooth, [0, 0.2], [0, -26]);
  const orbDriftScale = useTransform(smooth, [0, 0.5], [1, 2.6]);
  const orbDriftOpacity = useTransform(smooth, [0, 0.32, 0.5], [0.68, 0.4, 0]);

  // Soft cosmic eclipse horizon flare expands across the screen on entry
  const flareScaleX = useTransform(smooth, [0, 0.55], [1, 3.1]);
  const flareOpacity = useTransform(smooth, [0, 0.28, 0.6], [0.58, 0.85, 0]);

  const handleStagePulse = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("a, button")) return;
    const rect = planetRef.current?.getBoundingClientRect();
    let angle = -Math.PI * 0.5;
    if (rect && rect.width > 0 && rect.height > 0) {
      angle = Math.atan2(
        event.clientY - (rect.top + rect.height * 0.5),
        event.clientX - (rect.left + rect.width * 0.5),
      );
    }
    setPulseSignal((prev) => ({ id: (prev?.id ?? 0) + 1, angle }));
  };

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0.001, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: EASE, delay: introDelay + delay },
        };

  const titleWords = title.trim().split(/\s+/);
  const headingLines =
    titleWords.length >= 2
      ? [titleWords[0], titleWords.slice(1).join(" ")]
      : [title];

  return (
    <section
      ref={sectionRef}
      data-intro-delay={introDelay}
      aria-label={ariaLabel ?? [titleQuiet, title].filter(Boolean).join(" ")}
      className={cn(
        "glass-divider relative isolate w-full border-b border-white/10 text-white",
        reduce ? "min-h-[100svh] overflow-x-clip" : "h-[195svh] overflow-x-clip",
        className,
      )}
    >
      <div
        onPointerDown={handleStagePulse}
        className={cn(
          "relative flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden pb-[clamp(0.85rem,2.2svh,2rem)] pt-[clamp(4.1rem,6svh,5.2rem)]",
          !reduce && "sticky top-0",
        )}
      >
        {/* Subtle deep-crimson interstellar dust band behind the planet */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[48%] h-[22rem] w-[72rem] -translate-x-1/2 -translate-y-1/2 -rotate-[12deg] rounded-full opacity-26 blur-[95px]"
          style={{
            background:
              "radial-gradient(ellipse, rgba(250, 36, 60, 0.24) 0%, rgba(120, 16, 48, 0.16) 42%, transparent 74%)",
          }}
        />

        {/* Tight deep-crimson cosmic corona tightly framing the planet */}
        <motion.div
          aria-hidden="true"
          style={reduce ? undefined : { scale: bloomScale, opacity: bloomOpacity }}
          className="pointer-events-none absolute left-1/2 top-[47%] h-[32rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 mix-blend-screen blur-[110px] will-change-transform"
        >
          <div
            className="size-full rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(255,48,88,0.34) 0%, rgba(165,20,52,0.22) 38%, rgba(64,6,26,0.16) 66%, transparent 82%)",
            }}
          />
        </motion.div>

        {/* Staggered faint orbital depth rings for 3D portal entry */}
        {!reduce && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <motion.div
              style={{ scale: orbit1Scale, opacity: orbit1Opacity }}
              className="absolute aspect-square w-[min(92vw,42rem)] rounded-full border border-white/10 shadow-[inset_0_0_24px_rgba(255,55,95,0.08)] will-change-transform"
            />
            <motion.div
              style={{ scale: orbit2Scale, opacity: orbit2Opacity }}
              className="absolute aspect-square w-[min(74vw,33rem)] rounded-full border border-[rgba(255,55,95,0.2)] shadow-[inset_0_0_32px_rgba(250,36,60,0.12)] will-change-transform"
            />
            <motion.div
              style={{ scale: orbit3Scale, opacity: orbit3Opacity }}
              className="absolute aspect-square w-[min(56vw,24rem)] rounded-full border border-white/16 shadow-[0_0_48px_rgba(250,36,60,0.14)] will-change-transform"
            />
          </div>
        )}

        <div className="relative mx-auto flex w-[var(--container)] flex-col items-center text-center">
          {availability && (
            <motion.div
              {...fade(0.2)}
              style={reduce ? undefined : { opacity: chromeOpacity, y: pillY }}
              data-hero-pill
              className="glass-pill mb-[clamp(0.35rem,1svh,0.85rem)] inline-flex max-w-full items-center gap-2.5 rounded-full py-1.5 pl-2.5 pr-4 will-change-transform"
            >
              <div aria-hidden="true" className="relative size-2 shrink-0">
                <motion.div
                  animate={
                    reduce
                      ? undefined
                      : { transform: ["scale(1)", "scale(2.6)"], opacity: [0.75, 0] }
                  }
                  transition={{ duration: 2.2, ease: [0, 0, 0.2, 1], repeat: Infinity }}
                  className="absolute inset-0 rounded-full bg-accent"
                />
                <div className="absolute inset-0 rounded-full bg-accent shadow-[0_0_12px_var(--accent)]" />
              </div>
              <p className="truncate text-[length:var(--text-label)] font-semibold uppercase leading-[1.12] tracking-[0.06em] text-white/90">
                {availability}
              </p>
            </motion.div>
          )}

          {/* Larger Planet + Interactive Audio Visualiser Stage */}
          <div
            ref={planetRef}
            className="relative flex aspect-square w-[min(90vw,47svh,31rem)] items-center justify-center sm:w-[min(80vw,54svh,38rem)] lg:w-[min(60svh,43rem)]"
          >
            {/* Subtle small orbiting moons / droplets in deep space */}
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: orbDriftScale, opacity: orbDriftOpacity }}
              className="pointer-events-none absolute -left-2 top-[22%] size-4 max-sm:hidden sm:size-5"
            >
              <div
                className="size-full rounded-full border border-white/20"
                style={{
                  background:
                    "radial-gradient(circle at 32% 28%, rgba(255,220,230,0.82) 0%, rgba(180,45,78,0.48) 42%, rgba(8,4,8,0.96) 86%)",
                  boxShadow: "0 0 18px rgba(255,55,95,0.28)",
                }}
              />
            </motion.div>
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: orbDriftScale, opacity: orbDriftOpacity }}
              className="pointer-events-none absolute -right-3 bottom-[22%] size-7 max-sm:hidden sm:size-9"
            >
              <div
                className="size-full rounded-full border border-white/15"
                style={{
                  background:
                    "radial-gradient(circle at 30% 24%, rgba(255,235,240,0.72) 0%, rgba(145,28,64,0.42) 38%, rgba(6,3,7,0.98) 84%)",
                  boxShadow: "0 0 24px rgba(250,36,60,0.24)",
                }}
              />
            </motion.div>
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: orbDriftScale, opacity: orbDriftOpacity }}
              className="pointer-events-none absolute right-[12%] top-[7%] size-2.5 max-sm:hidden sm:size-3"
            >
              <div className="size-full rounded-full bg-white/80 shadow-[0_0_12px_rgba(255,255,255,0.7),0_0_24px_rgba(255,55,95,0.5)]" />
            </motion.div>

            {/* Restrained eclipse horizon lens flare behind the planet */}
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scaleX: flareScaleX, opacity: flareOpacity }}
              className="lens-flare-bar pointer-events-none absolute left-[-24%] right-[-24%] top-1/2 -translate-y-1/2 opacity-60 mix-blend-screen will-change-transform"
            />
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scaleX: flareScaleX, opacity: flareOpacity }}
              className="pointer-events-none absolute left-[-10%] right-[-10%] top-1/2 h-10 -translate-y-1/2 rounded-full opacity-28 mix-blend-screen blur-2xl will-change-transform"
            >
              <div
                className="size-full rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(250,36,60,0.45) 36%, rgba(255,240,244,0.68) 50%, rgba(160,24,72,0.42) 64%, transparent 100%)",
                }}
              />
            </motion.div>

            {/* Back half of tilted 3D planetary dust rings */}
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: ringScale, opacity: ringOpacity }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
            >
              <div
                className="absolute h-[26%] w-[108%] -rotate-[14deg] rounded-[50%] border border-white/14 sm:h-[28%] sm:w-[116%] lg:h-[30%] lg:w-[124%]"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent 48%, rgba(255,75,112,0.08) 64%, rgba(255,228,236,0.12) 72%, rgba(184,35,90,0.07) 84%, transparent 100%)",
                  boxShadow:
                    "0 0 28px rgba(250,36,60,0.14), inset 0 0 18px rgba(255,255,255,0.08)",
                  clipPath: "inset(0 0 50% 0)",
                }}
              />
              <div
                className="absolute h-[20%] w-[96%] -rotate-[14deg] rounded-[50%] border border-[rgba(255,140,165,0.22)] sm:h-[21.5%] sm:w-[102%] lg:h-[23%] lg:w-[108%]"
                style={{
                  clipPath: "inset(0 0 50% 0)",
                }}
              />
            </motion.div>

            {/* Expanding silk corona & interactive circular audio visualiser */}
            <motion.div
              aria-hidden="true"
              style={
                reduce
                  ? undefined
                  : {
                      scale: portalScale,
                      rotate: portalRotate,
                      opacity: portalOpacity,
                    }
              }
              className="pointer-events-none absolute inset-0 will-change-transform"
            >
              {/* Subtle outer cosmic halo framing the visualiser circle */}
              <div
                className="pointer-events-none absolute inset-[13.5%] rounded-full border border-white/10 shadow-[0_0_92px_-8px_rgba(250,36,60,0.28)]"
                style={{
                  background:
                    "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.05) 0%, rgba(255,55,95,0.03) 36%, rgba(4,2,6,0.34) 76%, transparent 100%)",
                }}
              />

              {/* Flowing crimson/rose SoundRing silk aura */}
              <div className="pointer-events-none absolute inset-0 mix-blend-screen opacity-88">
                <SoundRing isPlaying={isPlaying} />
              </div>

              {/* Crisp interactive circular audio visualiser bars + waveform ribbon */}
              <PlanetAudioVisualizer
                isPlaying={isPlaying}
                pulseSignal={pulseSignal}
                className="pointer-events-none absolute inset-0 mix-blend-screen"
              />
            </motion.div>

            {/* Unmistakable 3D Eclipse-Lit Planet Sphere Core */}
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: coreScale, opacity: coreOpacity }}
              className="pointer-events-none absolute inset-[18.8%] overflow-hidden rounded-full will-change-transform"
            >
              {/* Deep spherical body lighting (dark obsidian core + sunlit upper-left atmosphere) */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 26% 18%, rgba(255,224,234,0.34) 0%, rgba(220,42,82,0.24) 16%, rgba(76,10,30,0.34) 36%, rgba(12,3,8,0.92) 60%, rgba(2,1,4,0.995) 82%, #000000 100%)",
                  boxShadow:
                    "inset 8px 10px 36px rgba(255, 206, 220, 0.38), inset 2px 3px 10px rgba(255, 255, 255, 0.48), inset -28px -32px 68px rgba(0, 0, 0, 0.98), inset 0 -10px 34px rgba(184, 35, 90, 0.24), 0 0 64px rgba(250, 36, 60, 0.26)",
                }}
              />

              {/* Subtle curved atmospheric cloud bands giving spherical planetary texture */}
              <motion.div
                animate={reduce ? undefined : { rotate: [0, 360] }}
                transition={{ duration: 140, ease: "linear", repeat: Infinity }}
                className="absolute -inset-[20%] opacity-42 mix-blend-screen"
                style={{
                  background:
                    "repeating-linear-gradient(-22deg, transparent 0%, transparent 11%, rgba(255,105,140,0.09) 14%, rgba(255,225,235,0.06) 17%, transparent 22%, transparent 31%, rgba(184,35,90,0.08) 34%, transparent 39%)",
                  maskImage:
                    "radial-gradient(circle at 38% 36%, black 0%, rgba(0,0,0,0.6) 46%, transparent 74%)",
                  WebkitMaskImage:
                    "radial-gradient(circle at 38% 36%, black 0%, rgba(0,0,0,0.6) 46%, transparent 74%)",
                }}
              />

              {/* Soft terminator shadow arc sweeping over lower-right hemisphere */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 76% 78%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.66) 42%, transparent 74%)",
                }}
              />

              {/* Thin luminous sunlit atmospheric Fresnel rim */}
              <div
                className="absolute inset-0 rounded-full border border-white/22"
                style={{
                  maskImage:
                    "conic-gradient(from 235deg at 50% 50%, black 0deg, black 135deg, rgba(0,0,0,0.28) 210deg, rgba(0,0,0,0.08) 290deg, black 360deg)",
                  WebkitMaskImage:
                    "conic-gradient(from 235deg at 50% 50%, black 0deg, black 135deg, rgba(0,0,0,0.28) 210deg, rgba(0,0,0,0.08) 290deg, black 360deg)",
                }}
              />
            </motion.div>

            {/* Front lower arc of tilted 3D planetary rings sweeping past the sphere */}
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: ringScale, opacity: ringOpacity }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
            >
              <div
                className="absolute h-[26%] w-[108%] -rotate-[14deg] rounded-[50%] border border-white/18 sm:h-[28%] sm:w-[116%] lg:h-[30%] lg:w-[124%]"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent 48%, rgba(255,75,112,0.09) 64%, rgba(255,240,245,0.16) 72%, rgba(184,35,90,0.08) 84%, transparent 100%)",
                  boxShadow: "0 4px 26px rgba(250,36,60,0.18)",
                  clipPath: "inset(50% 0 0 0)",
                }}
              />
              <div
                className="absolute h-[20%] w-[96%] -rotate-[14deg] rounded-[50%] border border-[rgba(255,195,210,0.3)] sm:h-[21.5%] sm:w-[102%] lg:h-[23%] lg:w-[108%]"
                style={{
                  clipPath: "inset(50% 0 0 0)",
                }}
              />
            </motion.div>

            {/* Centered white hero headline inside the planet */}
            <motion.div
              style={
                reduce
                  ? undefined
                  : { scale: titleScale, y: titleY, opacity: titleOpacity }
              }
              className="relative z-10 flex max-w-[66%] flex-col items-center justify-center text-center will-change-transform"
            >
              {titleQuiet && (
                <motion.p
                  {...fade(0.3)}
                  className="mb-2 text-[clamp(0.625rem,1.25vw,0.78rem)] font-semibold uppercase tracking-[0.26em] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)] sm:mb-3"
                >
                  {titleQuiet}
                </motion.p>
              )}

              <WeightShiftHeading
                as="h1"
                lines={headingLines}
                min={200}
                max={900}
                reach={2.6}
                speed={1.05}
                className="text-center font-[family-name:var(--font-heading)] text-[clamp(1.05rem,min(2.6vw,3.8svh),2.55rem)] uppercase leading-[1.03] tracking-[-0.03em] text-white drop-shadow-[0_0_24px_rgba(255,255,255,0.28)]"
              />
            </motion.div>
          </div>

          {(descriptionLead || description) && (
            <motion.div
              initial={reduce ? false : { opacity: 0.001, filter: "blur(5px)", y: 10 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: introDelay + 0.45 }}
              style={reduce ? undefined : { opacity: chromeOpacity, y: chromeY }}
              className="mt-[clamp(0.2rem,0.7svh,0.55rem)] max-w-[34rem] text-balance text-[length:var(--text-body-lg)] leading-[1.4] text-muted-foreground [overflow-wrap:anywhere] will-change-transform"
            >
              {descriptionLead && (
                <p className="inline font-semibold text-white">{descriptionLead}</p>
              )}
              {descriptionLead && description && " "}
              {description && <p className="inline">{description}</p>}
            </motion.div>
          )}

          {(primaryButton || secondaryButton) && (
            <motion.div
              {...fade(0.55)}
              style={reduce ? undefined : { opacity: chromeOpacity, y: chromeY }}
              className="mt-[clamp(0.6rem,1.4svh,1.1rem)] flex w-full flex-col justify-center gap-2.5 sm:w-auto sm:flex-row sm:gap-3 will-change-transform"
            >
              {primaryButton &&
                (primaryButton.onClick ? (
                  <button
                    type="button"
                    onClick={primaryButton.onClick}
                    data-hero-button
                    className="btn-primary group w-full sm:w-auto"
                  >
                    <Play className="size-4 fill-current" aria-hidden="true" />
                    <span>{primaryButton.text}</span>
                  </button>
                ) : (
                  <a
                    href={primaryButton.href}
                    data-hero-button
                    className={cn(
                      "btn-primary group w-full sm:w-auto",
                      primaryButton.avatarSrc && "pl-2.5",
                    )}
                  >
                    {primaryButton.avatarSrc && (
                      <Media
                        src={primaryButton.avatarSrc}
                        alt=""
                        decoding="async"
                        className="relative z-[1] size-6 shrink-0 rounded-full object-cover"
                      />
                    )}
                    <span>{primaryButton.text}</span>
                  </a>
                ))}
              {secondaryButton && (
                <a
                  href={secondaryButton.href}
                  className="btn-secondary w-full sm:w-auto"
                >
                  {secondaryButton.text}
                </a>
              )}
            </motion.div>
          )}

          {!reduce && (
            <motion.a
              href="#catalogue"
              aria-label="Scroll to enter the world of music"
              style={{ opacity: chromeOpacity, y: chromeY }}
              className="glass-pill mt-[clamp(0.5rem,1.2svh,0.9rem)] inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white/70 transition-colors hover:border-[var(--glass-border-strong)] hover:text-white"
            >
              <span>Scroll to enter</span>
              <ChevronDown className="size-3.5 animate-bounce text-accent" aria-hidden="true" />
            </motion.a>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroCardHand;
