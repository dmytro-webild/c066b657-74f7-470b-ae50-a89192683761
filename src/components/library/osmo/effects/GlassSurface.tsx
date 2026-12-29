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

const GlassSurface = ({ children, blur = "1.5rem", className }: GlassSurfaceProps) => (
  <div className={cn("relative flex h-[3.5em] w-[15em] items-center justify-center rounded-[50em] text-foreground", className)}>
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 isolate overflow-hidden rounded-[inherit]"
      style={{
        backdropFilter: `saturate(195%) blur(${blur})`,
        WebkitBackdropFilter: `saturate(195%) blur(${blur})`,
      }}
    >
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,224,238,0.18) 0%, rgba(255,42,77,0.09) 38%, rgba(184,15,46,0.08) 62%, rgba(255,92,158,0.12) 82%, rgba(16,4,9,0.48) 100%)",
        }}
      />
      <div
        className="absolute inset-x-[10%] top-0 h-px rounded-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(255,232,242,0.84), rgba(255,42,77,0.86), rgba(184,15,46,0.65), rgba(255,92,158,0.62), transparent)",
        }}
      />
      <div
        className="absolute inset-x-[18%] bottom-0 h-px rounded-full opacity-65"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(255,92,158,0.55), rgba(184,15,46,0.5), transparent)",
        }}
      />
      <div
        className="absolute inset-0 rounded-[inherit] mix-blend-overlay"
        style={{ boxShadow: `inset -0.24em -0.24em 0.16em -0.26em ${white(60)}` }}
      />
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{ boxShadow: `inset 0.22em 0.22em 0.16em -0.24em ${white(86)}` }}
      />
      <div
        className="absolute inset-0 rounded-[inherit] mix-blend-plus-lighter"
        style={{ boxShadow: `inset 0 0 1.6em rgba(255, 42, 77, 0.18), inset 0 -0.4em 1.2em rgba(255, 92, 158, 0.22)` }}
      />
    </div>
    <div className="relative h-full w-full">{children}</div>
  </div>
);

export default GlassSurface;
