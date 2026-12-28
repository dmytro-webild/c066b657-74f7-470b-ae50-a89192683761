import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Play } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import LaunchfolioTwoTone from "@/components/kit/LaunchfolioTwoTone";
import FloatingModelScene from "@/components/kit/FloatingModelScene";
import VinylDiscModel from "@/components/models/VinylDiscModel";
import { canUseWebGL } from "@/components/kit/webgl";
import Media from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];
const VINYL_MODEL = <VinylDiscModel />;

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
  images,
  introDelay = 0,
  ariaLabel,
  className,
}: HeroCardHandProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [webglReady] = useState(() => canUseWebGL());
  const spin = useMotionValue(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const modelProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useEffect(() => {
    if (reduce || !webglReady) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      spin.set(spin.get() + dt * 0.22);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce, webglReady, spin]);

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0.001 },
          animate: { opacity: 1 },
          transition: { duration: 0.6, ease: EASE, delay: introDelay + delay },
        };

  const fallbackImage = images[0];

  return (
    <section
      ref={sectionRef}
      data-card-hand
      data-intro-delay={introDelay}
      aria-label={ariaLabel ?? [titleQuiet, title].filter(Boolean).join(" ")}
      className={cn(
        "relative overflow-x-clip border-b border-border pb-[var(--section-space)] pt-[clamp(7rem,10vw,9rem)] text-foreground",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_28%,transparent),transparent_65%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[-8%] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.16),transparent_68%)] blur-3xl"
      />

      <div className="relative mx-auto grid w-[var(--container)] grid-cols-1 items-center gap-[clamp(2.5rem,5vw,4rem)] lg:grid-cols-[1.1fr_1fr] lg:gap-[clamp(1.25rem,2.5vw,2.5rem)]">
        <div className="flex min-w-0 flex-col items-start">
          {availability && (
            <motion.div
              {...fade(0.4)}
              data-hero-pill
              className="mb-[clamp(1.25rem,2vw,1.75rem)] inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-2.5 pr-3.5"
            >
              <div aria-hidden="true" className="relative size-2 shrink-0">
                <motion.div
                  animate={
                    reduce
                      ? undefined
                      : { transform: ["scale(1)", "scale(2.4)"], opacity: [0.55, 0] }
                  }
                  transition={{ duration: 2.2, ease: [0, 0, 0.2, 1], repeat: Infinity }}
                  className="absolute inset-0 rounded-full bg-accent"
                />
                <div className="absolute inset-0 rounded-full bg-accent" />
              </div>
              <p className="truncate text-[length:var(--text-label)] font-semibold leading-[1.12]">
                {availability}
              </p>
            </motion.div>
          )}

          <LaunchfolioTwoTone
            as="h1"
            quiet={titleQuiet}
            strong={title}
            onLoad
            delay={introDelay + 0.2}
            className="max-w-[12em] text-[length:var(--text-h1)] leading-[0.95]"
          />

          {(descriptionLead || description) && (
            <motion.div
              initial={reduce ? false : { opacity: 0.001, filter: "blur(5px)", y: 10 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: introDelay + 0.55 }}
              className="mt-[clamp(1.25rem,2.4vw,2rem)] max-w-[28rem] text-[length:var(--text-body-lg)] leading-[1.45] text-muted-foreground [overflow-wrap:anywhere]"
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
              {...fade(0.4)}
              className="mt-[clamp(1.75rem,3vw,2.25rem)] flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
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
                <a href={secondaryButton.href} className="btn-secondary w-full sm:w-auto">
                  {secondaryButton.text}
                </a>
              )}
            </motion.div>
          )}
        </div>

        <div
          data-card-hand-slot
          className="relative mx-auto aspect-square w-full max-w-[26rem] lg:max-w-[30rem]"
          aria-hidden="true"
        >
          <div className="pointer-events-none absolute inset-[12%] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_22%,transparent),transparent_68%)] blur-2xl" />
          {webglReady ? (
            <FloatingModelScene
              model={VINYL_MODEL}
              progress={modelProgress}
              spin={spin}
              started
              active
              reduce={!!reduce}
              scale={1.08}
              shadow
              reflect
              env="studio"
            />
          ) : (
            fallbackImage && (
              <div className="absolute inset-0 overflow-hidden rounded-[var(--radius-image)] border border-border bg-card shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)]">
                <Media
                  src={fallbackImage.src}
                  alt={fallbackImage.alt ?? title}
                  loading="eager"
                  decoding="async"
                  className="size-full object-cover"
                />
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroCardHand;
