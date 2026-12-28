import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { usePreloadImages } from "@/components/kit/kitMotion";
import LaunchfolioTwoTone from "@/components/kit/LaunchfolioTwoTone";
import { lfSettle, lfSlide } from "@/components/kit/launchfolioReveal";
import { MotionMedia } from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Member = {
  name: string;
  role: string;
  imageSrc: string;
  imageAlt?: string;
  links?: { text: string; href: string }[];
};

type TeamPortraitCardsProps = {
  titleQuiet?: string;
  title: string;
  items: Member[];
  ariaLabel?: string;
  className?: string;
};

const TeamPortraitCards = ({ titleQuiet, title, items, ariaLabel, className }: TeamPortraitCardsProps) => {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  usePreloadImages(sectionRef);

  return (
    <section ref={sectionRef} aria-label={ariaLabel ?? title} className={cn("relative border-b border-border py-[var(--section-space)] text-foreground", className)}>
      <div className="mx-auto w-[var(--container)]">
        <LaunchfolioTwoTone
          quiet={titleQuiet}
          strong={title}
          className="min-w-0 max-w-[14em] text-[length:var(--text-h2)] leading-[1] tracking-[var(--heading-tracking)] [font-family:var(--font-heading)] [font-weight:var(--heading-weight)]"
        />
        <ul className="mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-2 gap-x-[clamp(0.75rem,1.6vw,1.25rem)] gap-y-[clamp(2rem,3.5vw,2.75rem)] lg:grid-cols-3 xl:grid-cols-4">
          {items.map((member, index) => (
            <motion.li
              key={`${index}-${member.name}`}
              {...lfSlide(index % 4, reduce)}
              className="flex min-w-0 flex-col"
            >
              <div className="relative aspect-[14/15] w-full overflow-hidden rounded-[var(--radius-image)]">
                <MotionMedia
                  {...lfSettle(reduce)}
                  src={member.imageSrc}
                  alt={member.imageAlt ?? member.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
              <h3 className="mt-[clamp(0.875rem,1.4vw,1.25rem)] text-[length:calc(var(--text-h3)*0.7)] leading-[1.3] tracking-[var(--heading-tracking)] [font-family:var(--font-heading)] [font-weight:var(--heading-weight)] [overflow-wrap:anywhere]">
                {member.name}
              </h3>
              <p className="mt-1 text-[length:var(--text-small)] font-semibold leading-[1.3] text-muted-foreground [overflow-wrap:anywhere]">{member.role}</p>
              {member.links && member.links.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                  {member.links.map((link, linkIndex) => (
                    <li key={`${linkIndex}-${link.text}`}>
                      <a href={link.href} className="btn-link text-[length:var(--text-label)] font-semibold underline decoration-border underline-offset-4">
                        {link.text}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TeamPortraitCards;
