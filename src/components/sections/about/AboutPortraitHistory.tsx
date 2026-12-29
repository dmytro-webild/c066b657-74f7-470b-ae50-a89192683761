import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useKitMotion, usePreloadImages } from "@/components/kit/kitMotion";
import LaunchfolioTwoTone from "@/components/kit/LaunchfolioTwoTone";
import { lfRise, lfSettle, lfSlide } from "@/components/kit/launchfolioReveal";
import { MotionMedia } from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Social = { text: string; href: string };
type Paragraph = { lead: string; text?: string };

type AboutPortraitHistoryProps = {
  titleQuiet?: string;
  title: string;
  imageSrc: string;
  imageAlt?: string;
  name: string;
  role: string;
  socials?: Social[];
  paragraphs: Paragraph[];
  signatureSrc?: string;
  signatureAlt?: string;
  ariaLabel?: string;
  className?: string;
};

const AboutPortraitHistory = ({
  titleQuiet,
  title,
  imageSrc,
  imageAlt,
  name,
  role,
  socials = [],
  paragraphs,
  signatureSrc,
  signatureAlt,
  ariaLabel,
  className,
}: AboutPortraitHistoryProps) => {
  const reduce = useReducedMotion();
  const { ease, base, slow } = useKitMotion();
  const sectionRef = useRef<HTMLElement>(null);
  usePreloadImages(sectionRef);
  const slide = (i: number) => lfSlide(i, reduce);
  const blur = (delay: number) => ({
    initial: reduce ? false : { opacity: 0.001, filter: "blur(5px)", y: 10 },
    whileInView: { opacity: 1, filter: "blur(0px)", y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: slow, ease, delay },
  });

  return (
    <section ref={sectionRef} aria-label={ariaLabel ?? [titleQuiet, title].filter(Boolean).join(" ")} className={cn("glass-divider relative overflow-x-clip border-b border-border py-[var(--section-space)] text-foreground", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[12%] top-[24%] h-[26rem] w-[30rem] rounded-full opacity-45 mix-blend-screen blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(127,76,153,0.34) 0%, rgba(217,47,82,0.22) 52%, transparent 76%)",
        }}
      />
      <div
        aria-hidden="true"
        className="liquid-orb pointer-events-none absolute right-[8%] top-[18%] size-12 opacity-65 max-md:hidden"
      />
      <div className="relative mx-auto flex w-[var(--container)] flex-col gap-[clamp(2.5rem,5vw,4rem)]">
        <LaunchfolioTwoTone
          quiet={titleQuiet}
          strong={title}
          className="max-w-[16em] text-[length:var(--text-h2)] leading-[1] tracking-[var(--heading-tracking)] [overflow-wrap:break-word]"
        />

        <div className="grid grid-cols-1 gap-[clamp(2.5rem,5vw,4rem)] lg:grid-cols-12 lg:gap-x-[clamp(1.5rem,4vw,4rem)]">
          <div className="flex min-w-0 flex-col gap-[clamp(2rem,4vw,3rem)] lg:col-span-5">
            <div className="flex flex-col gap-4">
              <motion.div {...lfRise(0, reduce)} className="kit-card w-full max-w-[16rem] p-2 lg:max-w-[28rem]">
                <div className="aspect-[9/10] w-full overflow-hidden rounded-[calc(var(--radius-image)*0.8)]">
                  <MotionMedia {...lfSettle(reduce)} src={imageSrc} alt={imageAlt ?? name} loading="lazy" decoding="async" className="size-full object-cover" />
                </div>
              </motion.div>
              <div className="flex flex-col gap-1">
                <h3 className="text-[length:calc(var(--text-body-lg)*1.22)] leading-[1.3] tracking-[-0.03em] [overflow-wrap:break-word]">{name}</h3>
                <p className="text-[length:var(--text-small)] font-medium leading-[1.4] tracking-[-0.01em] text-muted-foreground">{role}</p>
              </div>
              {socials.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {socials.map((social, i) => (
                    <motion.li key={`${i}-${social.text}`} {...slide(i)}>
                      <a href={social.href} className="glass-pill inline-flex min-h-8 items-center rounded-full px-3.5 text-[length:var(--text-label)] font-semibold text-foreground whitespace-nowrap transition-colors duration-300 hover:border-[var(--glass-border-strong)] hover:text-accent">
                        {social.text}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

          </div>

          <div className="flex min-w-0 flex-col gap-[clamp(1.5rem,2.6vw,2rem)] lg:col-span-7">
            {paragraphs.map((paragraph, i) => (
              <motion.p
                key={i}
                {...blur(Math.min(i, 4) * 0.1)}
                className="max-w-[34em] text-pretty text-[length:calc(var(--text-body-lg)*1.22)] leading-[1.4] tracking-[-0.03em] text-muted-foreground [overflow-wrap:break-word]"
              >
                <strong className="font-medium text-foreground">{paragraph.lead}</strong>
                {paragraph.text ? ` ${paragraph.text}` : null}
              </motion.p>
            ))}
            {signatureSrc && (
              <MotionMedia
                src={signatureSrc}
                alt={signatureAlt ?? `${name} signature`}
                loading="lazy"
                decoding="async"
                initial={reduce ? false : { opacity: 0.001, filter: "blur(5px)", y: 10 }}
                whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: base, ease, delay: 0.4 }}
                className="h-[clamp(4rem,7vw,6rem)] w-auto max-w-[12rem] self-start object-contain"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutPortraitHistory;
