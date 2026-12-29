import { useRef } from "react";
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
  ariaLabel,
  className,
}: HeroCardHandProps) => {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Portal planet & SoundRing zoom as visitor scrolls into the world of music
  const portalScale = useTransform(smooth, [0, 0.65, 1], [1, 3.3, 4.6]);
  const portalRotate = useTransform(smooth, [0, 1], [0, 22]);
  const portalOpacity = useTransform(smooth, [0, 0.52, 0.78, 1], [1, 1, 0.35, 0]);

  // Inner optical core opens up cleanly as we pass inside
  const coreScale = useTransform(smooth, [0, 0.58, 0.85], [1, 3.6, 5.2]);
  const coreOpacity = useTransform(smooth, [0, 0.38, 0.62], [1, 0.9, 0]);

  // Staggered concentric orbital liquid-glass rings rushing past the camera
  const orbit1Scale = useTransform(smooth, [0, 0.62], [1, 2.7]);
  const orbit1Opacity = useTransform(smooth, [0, 0.25, 0.58], [0.55, 0.85, 0]);
  const orbit2Scale = useTransform(smooth, [0.04, 0.72], [0.85, 3.8]);
  const orbit2Opacity = useTransform(smooth, [0, 0.22, 0.5, 0.72], [0, 0.72, 0.55, 0]);
  const orbit3Scale = useTransform(smooth, [0.08, 0.8], [0.65, 4.9]);
  const orbit3Opacity = useTransform(smooth, [0.05, 0.3, 0.62, 0.8], [0, 0.58, 0.45, 0]);

  // Atmospheric bloom expands into a luminous doorway
  const bloomScale = useTransform(smooth, [0, 0.5, 0.9], [1, 2.3, 3.2]);
  const bloomOpacity = useTransform(smooth, [0, 0.32, 0.72], [0.58, 0.92, 0.16]);

  // Title rushes gently forward and dissolves as visitor enters the portal
  const titleScale = useTransform(smooth, [0, 0.55], [1, 1.62]);
  const titleY = useTransform(smooth, [0, 0.55], [0, -24]);
  const titleOpacity = useTransform(smooth, [0, 0.3, 0.52], [1, 0.92, 0]);

  // Supporting chrome smoothly clears out immediately on scroll start
  const chromeOpacity = useTransform(smooth, [0, 0.2], [1, 0]);
  const chromeY = useTransform(smooth, [0, 0.24], [0, 32]);
  const pillY = useTransform(smooth, [0, 0.2], [0, -26]);
  const orbDriftScale = useTransform(smooth, [0, 0.5], [1, 2.8]);
  const orbDriftOpacity = useTransform(smooth, [0, 0.32, 0.5], [0.82, 0.5, 0]);

  // Soft liquid flare horizon expands across the screen on entry
  const flareScaleX = useTransform(smooth, [0, 0.55], [1, 3.2]);
  const flareOpacity = useTransform(smooth, [0, 0.28, 0.6], [0.82, 1, 0]);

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
        "glass-divider relative isolate w-full border-b border-border bg-transparent text-foreground",
        reduce ? "min-h-[100svh] overflow-x-clip" : "h-[195svh] overflow-x-clip",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden pb-[clamp(1.25rem,3svh,2.5rem)] pt-[clamp(4.5rem,7svh,5.75rem)]",
          !reduce && "sticky top-0",
        )}
      >
        {/* Expanding Apple Music red-pink-berry nebula bloom */}
        <motion.div
          aria-hidden="true"
          style={reduce ? undefined : { scale: bloomScale, opacity: bloomOpacity }}
          className="pointer-events-none absolute left-1/2 top-[48%] h-[34rem] w-[52rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 mix-blend-screen blur-[110px] will-change-transform"
        >
          <div
            className="size-full rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(255,55,95,0.34) 0%, rgba(250,36,60,0.3) 38%, rgba(184,35,90,0.22) 66%, transparent 82%)",
            }}
          />
        </motion.div>

        {/* Staggered concentric orbital liquid-glass rings for 3D portal entry */}
        {!reduce && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <motion.div
              style={{ scale: orbit1Scale, opacity: orbit1Opacity }}
              className="absolute aspect-square w-[min(76vw,34rem)] rounded-full border border-[rgba(255,220,228,0.26)] shadow-[inset_0_0_24px_rgba(255,55,95,0.16),0_0_32px_rgba(250,36,60,0.14)] will-change-transform"
            />
            <motion.div
              style={{ scale: orbit2Scale, opacity: orbit2Opacity }}
              className="absolute aspect-square w-[min(62vw,28rem)] rounded-full border border-[rgba(255,55,95,0.34)] shadow-[inset_0_0_36px_rgba(250,36,60,0.2),0_0_48px_rgba(184,35,90,0.2)] will-change-transform"
            />
            <motion.div
              style={{ scale: orbit3Scale, opacity: orbit3Opacity }}
              className="absolute aspect-square w-[min(46vw,21rem)] rounded-full border border-[rgba(255,240,244,0.4)] shadow-[inset_0_0_28px_rgba(255,55,95,0.24),0_0_64px_rgba(250,36,60,0.24)] will-change-transform"
            />
          </div>
        )}

        <div className="relative mx-auto flex w-[var(--container)] flex-col items-center text-center">
          {availability && (
            <motion.div
              {...fade(0.2)}
              style={reduce ? undefined : { opacity: chromeOpacity, y: pillY }}
              data-hero-pill
              className="glass-pill mb-[clamp(0.5rem,1.4svh,1.1rem)] inline-flex max-w-full items-center gap-2.5 rounded-full py-1.5 pl-2.5 pr-4 will-change-transform"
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
              <p className="truncate text-[length:var(--text-label)] font-semibold uppercase leading-[1.12] tracking-[0.06em] text-foreground">
                {availability}
              </p>
            </motion.div>
          )}

          <div className="relative flex aspect-square w-[min(74vw,42svh,28rem)] items-center justify-center sm:w-[min(66vw,44svh,31rem)] lg:w-[min(48svh,34rem)]">
            {/* Floating liquid glass droplet orbs orbiting the portal */}
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: orbDriftScale, opacity: orbDriftOpacity }}
              className="liquid-orb pointer-events-none absolute -left-3 top-[18%] size-10 max-sm:hidden sm:size-12"
            />
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: orbDriftScale, opacity: orbDriftOpacity }}
              className="liquid-orb pointer-events-none absolute -right-4 bottom-[20%] size-14 max-sm:hidden sm:size-16"
            />
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: orbDriftScale, opacity: orbDriftOpacity }}
              className="liquid-orb pointer-events-none absolute right-[10%] top-[6%] size-6 max-sm:hidden sm:size-7"
            />

            {/* Anamorphic horizontal lens flare streaking behind the ring */}
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scaleX: flareScaleX, opacity: flareOpacity }}
              className="lens-flare-bar pointer-events-none absolute left-[-26%] right-[-26%] top-1/2 -translate-y-1/2 opacity-85 mix-blend-screen will-change-transform"
            />
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scaleX: flareScaleX, opacity: flareOpacity }}
              className="pointer-events-none absolute left-[-12%] right-[-12%] top-1/2 h-14 -translate-y-1/2 rounded-full opacity-40 mix-blend-screen blur-2xl will-change-transform"
            >
              <div
                className="size-full rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(250,36,60,0.5) 34%, rgba(255,236,240,0.72) 50%, rgba(184,35,90,0.46) 66%, transparent 100%)",
                }}
              />
            </motion.div>

            {/* Expanding liquid-glass outer halo & SoundRing planet */}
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
              {/* Outer liquid glass halo */}
              <div
                className="pointer-events-none absolute inset-[12%] rounded-full border border-[rgba(255,255,255,0.2)] shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.34),inset_0_-2px_6px_rgba(255,55,95,0.26),0_0_96px_-10px_rgba(250,36,60,0.28)]"
                style={{
                  background:
                    "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.1) 0%, rgba(255,55,95,0.04) 34%, rgba(20,16,18,0.54) 72%, rgba(11,11,13,0.26) 100%)",
                  backdropFilter: "blur(12px) saturate(165%)",
                  WebkitBackdropFilter: "blur(12px) saturate(165%)",
                }}
              />

              <div className="pointer-events-none absolute inset-0 mix-blend-screen">
                <SoundRing />
              </div>
            </motion.div>

            {/* Inner optical liquid-glass lens disc with crisp rim reflection */}
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { scale: coreScale, opacity: coreOpacity }}
              className="pointer-events-none absolute inset-[21%] rounded-full border border-[rgba(255,255,255,0.24)] will-change-transform"
            >
              <div
                className="size-full rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 30% 18%, rgba(255,255,255,0.14) 0%, rgba(255,55,95,0.075) 28%, rgba(250,36,60,0.05) 48%, rgba(14,12,14,0.8) 78%, rgba(11,11,13,0.92) 100%)",
                  boxShadow:
                    "inset 0 2px 3px rgba(255,255,255,0.44), inset 0 -18px 42px rgba(250,36,60,0.15), inset 0 0 36px rgba(184,35,90,0.14), 0 0 70px rgba(250,36,60,0.22)",
                }}
              />
            </motion.div>

            {/* Center title passes toward the viewer as you enter the music planet */}
            <motion.div
              style={
                reduce
                  ? undefined
                  : { scale: titleScale, y: titleY, opacity: titleOpacity }
              }
              className="relative z-10 flex max-w-[54%] flex-col items-center justify-center text-center will-change-transform"
            >
              {titleQuiet && (
                <motion.p
                  {...fade(0.3)}
                  className="mb-2 text-[clamp(0.625rem,1.35vw,0.75rem)] font-semibold uppercase tracking-[0.22em] text-accent sm:mb-3"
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
                className="text-center font-[family-name:var(--font-heading)] text-[clamp(0.95rem,min(2.4vw,3.4svh),2.2rem)] uppercase leading-[1.02] tracking-[-0.03em] text-foreground drop-shadow-[0_0_32px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
              />
            </motion.div>
          </div>

          {(descriptionLead || description) && (
            <motion.div
              initial={reduce ? false : { opacity: 0.001, filter: "blur(5px)", y: 10 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: introDelay + 0.45 }}
              style={reduce ? undefined : { opacity: chromeOpacity, y: chromeY }}
              className="mt-[clamp(0.3rem,0.9svh,0.65rem)] max-w-[34rem] text-balance text-[length:var(--text-body-lg)] leading-[1.42] text-muted-foreground [overflow-wrap:anywhere] will-change-transform"
            >
              {descriptionLead && (
                <p className="inline font-semibold text-foreground">{descriptionLead}</p>
              )}
              {descriptionLead && description && " "}
              {description && <p className="inline">{description}</p>}
            </motion.div>
          )}

          {(primaryButton || secondaryButton) && (
            <motion.div
              {...fade(0.55)}
              style={reduce ? undefined : { opacity: chromeOpacity, y: chromeY }}
              className="mt-[clamp(0.75rem,1.8svh,1.25rem)] flex w-full flex-col justify-center gap-2.5 sm:w-auto sm:flex-row sm:gap-3 will-change-transform"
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
              className="glass-pill mt-[clamp(0.65rem,1.5svh,1.1rem)] inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-[var(--glass-border-strong)] hover:text-foreground"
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
