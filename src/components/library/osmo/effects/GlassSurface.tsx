"use client";

import type { ReactNode } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

interface GlassSurfaceProps {
  children?: ReactNode;
  blur?: string;
  className?: string;
}

const white = (pct: number) => `color-mix(in srgb, white ${pct}%, transparent)`;

const GlassSurface = ({ children, blur = "1.25rem", className }: GlassSurfaceProps) => (
  <div className={cn("relative flex h-[3.5em] w-[15em] items-center justify-center rounded-[50em] text-foreground", className)}>
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 isolate overflow-hidden rounded-[inherit]"
      style={{
        backdropFilter: `saturate(175%) blur(${blur})`,
        WebkitBackdropFilter: `saturate(175%) blur(${blur})`,
      }}
    >
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(120,175,255,0.06) 44%, rgba(157,107,255,0.08) 76%, rgba(8,12,32,0.34) 100%)",
        }}
      />
      <div
        className="absolute inset-x-[12%] top-0 h-px rounded-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), rgba(92,225,255,0.82), rgba(157,107,255,0.5), transparent)",
        }}
      />
      <div
        className="absolute inset-0 rounded-[inherit] mix-blend-overlay"
        style={{ boxShadow: `inset -0.22em -0.22em 0.14em -0.26em ${white(55)}` }}
      />
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{ boxShadow: `inset 0.2em 0.2em 0.14em -0.24em ${white(82)}` }}
      />
      <div
        className="absolute inset-0 rounded-[inherit] mix-blend-plus-lighter"
        style={{ boxShadow: `inset 0 0 1.4em rgba(92, 225, 255, 0.14)` }}
      />
    </div>
    <div className="relative h-full w-full">{children}</div>
  </div>
);

export default GlassSurface;
