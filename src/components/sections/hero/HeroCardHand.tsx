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
  images,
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

  const backdropPortrait = images[0];

  return (
    <section
      data-intro-delay={introDelay}
      aria-label={ariaLabel ?? [titleQuiet, title].filter(Boolean).join(" ")}
      className={cn(
        "relative flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip border-b border-border bg-black/55 pb-[clamp(3.5rem,7vw,5.5rem)] pt-[clamp(6.25rem,9vw,8rem)] text-foreground",
        className,
      )}
    >
      {backdropPortrait && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Media
            src={backdropPortrait.src}
            alt=""
            decoding="async"
            className="size-full object-cover object-top opacity-[0.14] [mask-image:radial-gradient(ellipse_62%_64%_at_50%_46%,black_0%,transparent_76%)]"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_58%_at_50%_46%,transparent_0%,rgba(5,2,3,0.72)_68%,rgba(10,5,7,0.92)_100%)]" />
        </div>
      )}

      <div className="relative mx-auto flex w-[var(--container)] flex-col items-center text-center">
        {availability && (
          <motion.div
            {...fade(0.2)}
            data-hero-pill
            className="mb-[clamp(1rem,2vw,1.5rem)] inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-black/45 py-1.5 pl-2.5 pr-3.5 backdrop-blur-md"
          >
            <div aria-hidden="true" className="relative size-2 shrink-0">
              <motion.div
                animate={
                  reduce
                    ? undefined
                    : { transform: ["scale(1)", "scale(2.4)"], opacity: [0.6, 0] }
                }
                transition={{ duration: 2.2, ease: [0, 0, 0.2, 1], repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-accent"
              />
              <div className="absolute inset-0 rounded-full bg-accent" />
            </div>
            <p className="truncate text-[length:var(--text-label)] font-semibold leading-[1.12] tracking-[0.04em] uppercase">
              {availability}
            </p>
          </motion.div>
        )}

        <div className="relative flex aspect-square w-[min(96vw,42rem)] items-center justify-center sm:w-[min(86vw,44rem)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 mix-blend-screen"
          >
            <SoundRing />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[16%] rounded-full bg-[radial-gradient(circle,rgba(5,2,3,0.88)_0%,rgba(5,2,3,0.45)_58%,transparent_80%)]"
          />

          <div className="relative z-10 flex max-w-[54%] flex-col items-center justify-center text-center">
            {titleQuiet && (
              <motion.p
                {...fade(0.3)}
                className="mb-2 text-[clamp(0.625rem,1.35vw,0.75rem)] font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:mb-3 sm:tracking-[0.2em]"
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
              className="text-center font-[family-name:var(--font-heading)] text-[clamp(1.1rem,3.1vw,2.45rem)] uppercase leading-[1.02] tracking-[-0.03em] text-foreground drop-shadow-[0_0_28px_rgba(240,68,90,0.28)]"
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
                className="btn-secondary w-full border border-white/15 bg-black/45 backdrop-blur-md hover:bg-card/80 sm:w-auto"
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
