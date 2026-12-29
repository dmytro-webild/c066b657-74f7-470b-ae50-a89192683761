import { motion, useReducedMotion } from "motion/react";
import { Play } from "lucide-react";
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
      data-intro-delay={introDelay}
      aria-label={ariaLabel ?? [titleQuiet, title].filter(Boolean).join(" ")}
      className={cn(
        "glass-divider relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip border-b border-border bg-transparent pb-[clamp(3.5rem,7vw,5.5rem)] pt-[clamp(6.25rem,9vw,8rem)] text-foreground",
        className,
      )}
    >
      {/* Hero cosmic light leak bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] h-[34rem] w-[52rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 mix-blend-screen blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(92,225,255,0.28) 0%, rgba(100,125,255,0.24) 40%, rgba(157,107,255,0.16) 64%, transparent 80%)",
        }}
      />

      <div className="relative mx-auto flex w-[var(--container)] flex-col items-center text-center">
        {availability && (
          <motion.div
            {...fade(0.2)}
            data-hero-pill
            className="glass-pill mb-[clamp(1rem,2vw,1.5rem)] inline-flex max-w-full items-center gap-2.5 rounded-full py-1.5 pl-2.5 pr-4"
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

        <div className="relative flex aspect-square w-[min(96vw,42rem)] items-center justify-center sm:w-[min(86vw,44rem)]">
          {/* Anamorphic horizontal lens flare streaking behind the ring */}
          <div
            aria-hidden="true"
            className="lens-flare-bar pointer-events-none absolute left-[-22%] right-[-22%] top-1/2 -translate-y-1/2 opacity-80 mix-blend-screen"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[-10%] right-[-10%] top-1/2 h-14 -translate-y-1/2 rounded-full opacity-35 mix-blend-screen blur-2xl"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(92,225,255,0.45) 38%, rgba(255,255,255,0.65) 50%, rgba(157,107,255,0.45) 62%, transparent 100%)",
            }}
          />

          {/* Outer frosted cosmic glass halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[12%] rounded-full border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-1px_0_rgba(92,225,255,0.22),0_0_90px_-10px_rgba(92,225,255,0.22)]"
            style={{
              background:
                "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.08) 0%, rgba(92,225,255,0.03) 34%, rgba(4,6,20,0.46) 72%, rgba(4,5,16,0.22) 100%)",
              backdropFilter: "blur(10px) saturate(145%)",
              WebkitBackdropFilter: "blur(10px) saturate(145%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 mix-blend-screen"
          >
            <SoundRing />
          </div>

          {/* Inner optical glass lens disc with crisp rim reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[21%] rounded-full border border-white/20"
            style={{
              background:
                "radial-gradient(circle at 32% 20%, rgba(255,255,255,0.12) 0%, rgba(92,225,255,0.05) 32%, rgba(4,6,22,0.72) 76%, rgba(4,5,16,0.84) 100%)",
              boxShadow:
                "inset 0 1px 1px rgba(255,255,255,0.45), inset 0 -18px 40px rgba(92,225,255,0.08), 0 0 60px rgba(100,125,255,0.18)",
            }}
          />

          <div className="relative z-10 flex max-w-[54%] flex-col items-center justify-center text-center">
            {titleQuiet && (
              <motion.p
                {...fade(0.3)}
                className="mb-2 text-[clamp(0.625rem,1.35vw,0.75rem)] font-semibold uppercase tracking-[0.2em] text-accent/90 sm:mb-3"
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
              className="text-center font-[family-name:var(--font-heading)] text-[clamp(1.1rem,3.1vw,2.45rem)] uppercase leading-[1.02] tracking-[-0.03em] text-foreground drop-shadow-[0_0_32px_color-mix(in_srgb,var(--accent)_42%,transparent)]"
            />
          </div>
        </div>

        {(descriptionLead || description) && (
          <motion.div
            initial={reduce ? false : { opacity: 0.001, filter: "blur(5px)", y: 10 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: introDelay + 0.45 }}
            className="mt-[clamp(0.5rem,1.2vw,1rem)] max-w-[34rem] text-balance text-[length:var(--text-body-lg)] leading-[1.45] text-muted-foreground [overflow-wrap:anywhere]"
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
            className="mt-[clamp(1.5rem,2.6vw,2rem)] flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row"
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
      </div>
    </section>
  );
};

export default HeroCardHand;
