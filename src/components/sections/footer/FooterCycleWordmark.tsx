import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];
const CYCLE = { type: "spring", duration: 0.8, bounce: 0 } as const;

type Link = { text: string; href: string };
type Contact = { label: string; text: string; href: string };

type FooterCycleWordmarkProps = {
  brand: string;
  logoSrc?: string;
  titleLead: string;
  cycleWords: string[];
  titleQuiet?: string;
  contacts?: Contact[];
  socialsLabel?: string;
  socials?: Link[];
  menuTitle?: string;
  links?: Link[];
  copyright?: string;
  ariaLabel?: string;
  className?: string;
};

const FooterCycleWordmark = ({
  brand,
  logoSrc,
  titleLead,
  cycleWords,
  titleQuiet,
  contacts = [],
  socialsLabel = "Social",
  socials = [],
  menuTitle = "Menu",
  links = [],
  copyright,
  ariaLabel,
  className,
}: FooterCycleWordmarkProps) => {
  const reduce = useReducedMotion();
  const words = cycleWords.filter((word) => word.trim());
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLParagraphElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (reduce || words.length < 2) return;
    const id = window.setInterval(() => setActive((value) => (value + 1) % words.length), 1500);
    return () => window.clearInterval(id);
  }, [reduce, words.length]);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const mark = measureRef.current;
    if (!box || !mark) return;
    const fit = () => {
      const width = mark.scrollWidth;
      if (width > 0) setScale(Math.min(1.6, box.clientWidth / width));
    };
    fit();
    document.fonts?.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, [brand]);

  const word = words[active % Math.max(1, words.length)] ?? "";
  const columns = contacts.length + (socials.length > 0 ? 1 : 0);

  return (
    <footer aria-label={ariaLabel ?? `${brand} footer`} className={cn("relative -mt-px overflow-hidden bg-[color-mix(in_srgb,var(--deep)_62%,transparent)] pt-[var(--section-space)] text-deep-foreground backdrop-blur-2xl", className)}>
      {/* Top cosmic horizon anamorphic lens flare */}
      <div aria-hidden="true" className="lens-flare-bar pointer-events-none absolute inset-x-0 top-0 opacity-90" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[18rem] w-[54rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-48 mix-blend-screen blur-[100px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,42,77,0.36) 0%, rgba(184,15,46,0.28) 42%, rgba(255,92,158,0.24) 66%, transparent 78%)",
        }}
      />

      <div className="relative mx-auto w-[var(--container)]">
        <motion.h2
          aria-label={[titleLead, words[0], titleQuiet].filter(Boolean).join(" ")}
          initial={reduce ? false : { opacity: 0.001, filter: "blur(5px)", y: 10 }}
          whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="max-w-[18em] text-balance text-[length:var(--text-h1)] leading-[0.95] [overflow-wrap:anywhere]"
        >
          <div className="flex flex-wrap items-baseline gap-x-[0.25em]">
            <p>{titleLead}</p>
            {word && (
              <div aria-hidden="true" className="relative inline-flex">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={`${active}-${word}`}
                    initial={reduce ? false : { opacity: 0, y: "60%", filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: "-60%", filter: "blur(6px)" }}
                    transition={CYCLE}
                    className="whitespace-nowrap text-accent drop-shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
                  >
                    {word}
                  </motion.p>
                </AnimatePresence>
              </div>
            )}
          </div>
          {titleQuiet && (
            <p className="text-[color-mix(in_srgb,var(--deep-foreground)_58%,transparent)]">
              {titleQuiet}
            </p>
          )}
        </motion.h2>

        {columns > 0 && (
          <div
            className={cn(
              "mt-[clamp(2.5rem,4.5vw,3.5rem)] grid grid-cols-1 gap-[clamp(1.5rem,3vw,2.5rem)] sm:grid-cols-2",
              columns >= 3 && "lg:grid-cols-3",
              columns >= 4 && "xl:grid-cols-4",
            )}
          >
            {contacts.map((contact, index) => (
              <div key={`${index}-${contact.label}`} className="flex min-w-0 flex-col gap-3">
                <p className="text-[length:var(--text-small)] font-medium leading-[1.2] text-[color-mix(in_srgb,var(--deep-foreground)_55%,var(--deep))]">{contact.label}</p>
                <a
                  href={contact.href}
                  className="w-fit text-[length:var(--text-body-lg)] leading-[1.4] text-deep-foreground [overflow-wrap:anywhere] transition-colors duration-300 hover:text-accent"
                >
                  {contact.text}
                </a>
              </div>
            ))}
            {socials.length > 0 && (
              <div className="flex min-w-0 flex-col gap-3">
                <p className="text-[length:var(--text-small)] font-medium leading-[1.2] text-[color-mix(in_srgb,var(--deep-foreground)_55%,var(--deep))]">{socialsLabel}</p>
                <div className="flex flex-wrap gap-1.5">
                  {socials.map((social, index) => (
                    <a
                      key={`${index}-${social.href}`}
                      href={social.href}
                      className="glass-pill inline-flex min-h-8 items-center rounded-full px-3 text-[length:var(--text-label)] font-semibold leading-[1.12] text-deep-foreground transition-colors duration-300 hover:border-[var(--glass-border-strong)] hover:text-accent"
                    >
                      <p className="whitespace-nowrap">{social.text}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {(links.length > 0 || copyright) && (
          <div className="mt-[clamp(1.75rem,3vw,2rem)] flex flex-col gap-6 border-t border-[var(--glass-border)] pt-[clamp(1.5rem,2.4vw,2rem)] sm:flex-row sm:items-end sm:justify-between">
            {links.length > 0 && (
              <nav aria-label="Footer" className="flex min-w-0 flex-col gap-3">
                <p className="text-[length:var(--text-label)] font-medium leading-[1.2] text-[color-mix(in_srgb,var(--deep-foreground)_55%,var(--deep))]">{menuTitle}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-2">
                  {links.map((link, index) => (
                    <a
                      key={`${index}-${link.href}`}
                      href={link.href}
                      className="whitespace-nowrap text-[length:var(--text-label)] font-semibold leading-[1.2] text-deep-foreground transition-colors duration-300 hover:text-accent"
                    >
                      {link.text}
                    </a>
                  ))}
                </div>
              </nav>
            )}
            {copyright && <p className="text-[length:var(--text-label)] font-semibold leading-[1.2] text-[color-mix(in_srgb,var(--deep-foreground)_72%,var(--deep))]">{copyright}</p>}
          </div>
        )}
      </div>

      <div ref={boxRef} aria-hidden="true" className="relative mx-auto mt-[clamp(2.5rem,5vw,4rem)] w-[var(--container)]">
        <p ref={measureRef} className="pointer-events-none invisible absolute left-0 top-0 w-max whitespace-pre font-[family-name:var(--font-heading)] text-[length:var(--text-display)] font-medium leading-[1] tracking-[var(--heading-tracking)]">
          {brand}
        </p>
        <div style={logoSrc ? undefined : { height: `calc(var(--text-display) * ${scale} * 0.62)` }} className="relative overflow-hidden">
          {logoSrc ? (
            <motion.img
              src={logoSrc}
              alt={brand}
              loading="lazy"
              decoding="async"
              initial={reduce ? false : { opacity: 0.001, y: "30%" }}
              whileInView={{ opacity: 1, y: "0%" }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="block h-auto w-full max-h-[clamp(4rem,14vw,12rem)] object-contain object-center"
            />
          ) : (
            <motion.p
              initial={reduce ? false : { opacity: 0.001, y: "30%" }}
              whileInView={{ opacity: 1, y: "0%" }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE }}
              style={{ fontSize: `calc(var(--text-display) * ${scale})` }}
              className="whitespace-pre text-center font-[family-name:var(--font-heading)] font-medium leading-[1] tracking-[var(--heading-tracking)] text-deep-foreground drop-shadow-[0_0_48px_color-mix(in_srgb,var(--accent)_28%,transparent)]"
            >
              {brand}
            </motion.p>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] backdrop-blur-[12px] [mask-image:linear-gradient(to_bottom,transparent,black)]" />
        </div>
      </div>
    </footer>
  );
};

export default FooterCycleWordmark;
