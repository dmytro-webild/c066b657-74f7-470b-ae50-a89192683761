import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { usePreloadImages } from "@/components/kit/kitMotion";
import LaunchfolioTwoTone from "@/components/kit/LaunchfolioTwoTone";
import { lfSettle, lfSlide } from "@/components/kit/launchfolioReveal";
import { MotionMedia } from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type SeriesItem = {
  name: string;
  role: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
  links?: { text: string; href: string }[];
};

type YugaProjectSectionProps = {
  titleQuiet?: string;
  title: string;
  description?: string;
  stats?: { value: string; label: string }[];
  items: SeriesItem[];
  className?: string;
};

export default function YugaProjectSection({
  titleQuiet,
  title,
  description,
  stats = [],
  items,
  className,
}: YugaProjectSectionProps) {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  usePreloadImages(sectionRef);

  return (
    <section
      ref={sectionRef}
      aria-label={[titleQuiet, title].filter(Boolean).join(" ")}
      className={cn(
        "glass-divider relative overflow-x-clip border-b border-border py-[var(--section-space)] text-foreground",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] top-[6%] h-[30rem] w-[32rem] rounded-full opacity-55 mix-blend-screen blur-[105px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,42,77,0.32) 0%, rgba(255,92,158,0.26) 48%, transparent 74%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[2%] left-[-8%] h-[22rem] w-[26rem] rounded-full opacity-48 mix-blend-screen blur-[100px]"
        style={{
          background:
            "radial-gradient(circle, rgba(184,15,46,0.34) 0%, rgba(255,214,229,0.18) 52%, transparent 76%)",
        }}
      />
      <div
        aria-hidden="true"
        className="liquid-orb pointer-events-none absolute left-[6%] top-[12%] size-10 opacity-60 max-md:hidden"
      />
      <div className="relative mx-auto w-[var(--container)]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <LaunchfolioTwoTone
              quiet={titleQuiet}
              strong={title}
              className="max-w-[14em] text-[length:var(--text-h2)] leading-[1] tracking-[var(--heading-tracking)] [font-family:var(--font-heading)] [font-weight:var(--heading-weight)]"
            />
            {description && (
              <p className="mt-5 max-w-[38rem] text-[length:var(--text-body)] leading-[1.65] text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {stats.length > 0 && (
            <div className="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end">
              {stats.map((stat, i) => (
                <motion.div key={stat.label} {...lfSlide(i, reduce)} className="kit-card flex flex-col gap-1 px-5 py-4">
                  <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-h2)] font-medium leading-none tracking-[var(--heading-tracking)] text-accent tabular-nums drop-shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_42%,transparent)]">
                    {stat.value}
                  </p>
                  <p className="text-[length:var(--text-label)] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <ul className="mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-1 gap-[clamp(1rem,1.8vw,1.5rem)] md:grid-cols-3">
          {items.map((item, index) => (
            <motion.li
              key={`${index}-${item.name}`}
              {...lfSlide(index, reduce)}
              className="kit-card flex min-w-0 flex-col overflow-hidden p-4"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-image)*0.8)]">
                <MotionMedia
                  {...lfSettle(reduce)}
                  src={item.imageSrc}
                  alt={item.imageAlt ?? item.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col pt-5">
                <p className="text-[length:var(--text-label)] font-semibold uppercase tracking-[0.05em] text-accent">
                  {item.role}
                </p>
                <h3 className="mt-1.5 text-[length:calc(var(--text-h3)*0.7)] leading-[1.25] tracking-[var(--heading-tracking)] [font-family:var(--font-heading)] [font-weight:var(--heading-weight)] [overflow-wrap:anywhere]">
                  {item.name}
                </h3>
                <p className="mt-2.5 text-[length:var(--text-small)] leading-[1.6] text-muted-foreground [overflow-wrap:anywhere]">
                  {item.description}
                </p>
                {item.links && item.links.length > 0 && (
                  <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-5">
                    {item.links.map((link, linkIndex) => (
                      <li key={`${linkIndex}-${link.text}`}>
                        <a
                          href={link.href}
                          className="btn-link text-[length:var(--text-label)] font-semibold underline decoration-border underline-offset-4 hover:decoration-current"
                        >
                          {link.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
