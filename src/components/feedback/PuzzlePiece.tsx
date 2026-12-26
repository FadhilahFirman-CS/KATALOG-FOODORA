import React from "react";
import { motion, useReducedMotion } from "motion/react";

export type AssemblyPhase = "loading" | "assembling" | "finalizing" | "complete";
export type PuzzleSlot = "top" | "left" | "right" | "center" | "bottom";

interface PuzzlePieceProps {
  children: React.ReactNode;
  phase: AssemblyPhase;
  slot: PuzzleSlot;
  delay?: number;
  fromX?: number;
  fromY?: number;
  fromRotate?: number;
  className?: string;
}

/**
 * Proportional SVG jigsaw tab badge rendered along the interlocking edge
 * during the assembly phase so tall sections never distort jigsaw curves.
 */
function JigsawTabAccent({ slot }: { slot: PuzzleSlot }) {
  const positionClass =
    slot === "top"
      ? "bottom-[-13px] left-1/2 -translate-x-1/2 rotate-90"
      : slot === "left"
        ? "right-[-13px] top-1/2 -translate-y-1/2"
        : slot === "right"
          ? "left-[-13px] top-1/2 -translate-y-1/2 rotate-180"
          : slot === "bottom"
            ? "top-[-13px] left-1/2 -translate-x-1/2 -rotate-90"
            : "top-[-13px] left-1/3 -translate-x-1/2 -rotate-90";

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-30 hidden sm:block ${positionClass}`}
    >
      <svg width="26" height="36" viewBox="0 0 26 36" fill="none">
        <path
          d="M0 4 C6 4, 7 11, 13 11 C19 11, 24 13, 24 18 C24 23, 19 25, 13 25 C7 25, 6 32, 0 32 Z"
          fill="#FAF4EB"
          stroke="#D97843"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
      </svg>
    </span>
  );
}

export function PuzzlePiece({
  children,
  phase,
  slot,
  delay = 0,
  fromX = 0,
  fromY = 32,
  fromRotate = 0,
  className = "",
}: PuzzlePieceProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced || phase === "complete") {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  const isVisible = phase === "assembling" || phase === "finalizing";

  return (
    <motion.div
      initial={{
        opacity: 0,
        x: fromX,
        y: fromY,
        rotate: fromRotate,
        scale: 0.965,
      }}
      animate={
        isVisible
          ? {
              opacity: 1,
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
            }
          : {
              opacity: 0,
              x: fromX,
              y: fromY,
              rotate: fromRotate,
              scale: 0.965,
            }
      }
      transition={{
        delay,
        duration: 0.78,
        ease: [0.2, 0.9, 0.25, 1],
      }}
      className={`relative ${
        phase === "assembling"
          ? "pointer-events-none rounded-[22px] ring-1 ring-[#D97843]/30 shadow-[0_16px_32px_-16px_rgba(73,53,44,0.22)]"
          : phase === "finalizing"
            ? "rounded-[22px] ring-1 ring-[#E8B86D]/50 transition-all duration-500"
            : ""
      } ${className}`}
    >
      {phase === "assembling" && <JigsawTabAccent slot={slot} />}
      {children}
    </motion.div>
  );
}
