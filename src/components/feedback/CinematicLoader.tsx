import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { LoadStage } from "../../stores/storefrontStore";

interface CinematicLoaderProps {
  visible: boolean;
  progress: number;
  stage: LoadStage;
  isSlowLoading?: boolean;
  restaurantName: string;
}

const LOADING_MESSAGES = [
  "Preparing something delicious...",
  "Fresh moments are coming...",
  "Almost ready to serve...",
];

const BRAND_LETTERS = "FOODORA".split("");

const FLOATING_BEANS = [
  { id: "bean-1", x: "8%", y: "14%", size: 34, rotate: -24, depth: 1.2, delay: 0.15 },
  { id: "bean-2", x: "86%", y: "16%", size: 28, rotate: 38, depth: 0.9, delay: 0.25 },
  { id: "bean-3", x: "14%", y: "78%", size: 26, rotate: 18, depth: 0.8, delay: 0.35 },
  { id: "bean-4", x: "82%", y: "76%", size: 38, rotate: -42, depth: 1.3, delay: 0.2 },
];

export function CinematicLoader({
  visible,
  progress,
  stage,
  isSlowLoading = false,
  restaurantName,
}: CinematicLoaderProps) {
  const prefersReduced = useReducedMotion();
  const [msgIndex, setMsgIndex] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1150);
    return () => window.clearInterval(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible || prefersReduced) return;
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (!isDesktop) return;

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 18;
      const ny = (e.clientY / window.innerHeight - 0.5) * 14;
      setParallax({ x: nx, y: ny });
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [visible, prefersReduced]);

  const activeMessage = isSlowLoading
    ? "Koneksi lambat, masih menyiapkan data..."
    : stage === "ready"
      ? LOADING_MESSAGES[2]
      : stage === "hydrating"
        ? LOADING_MESSAGES[1]
        : LOADING_MESSAGES[msgIndex];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={containerRef}
          key="foodora-immersive-loader"
          initial={{ opacity: 1 }}
          exit={
            prefersReduced
              ? { opacity: 0, transition: { duration: 0.18 } }
              : {
                  opacity: 0,
                  y: -18,
                  scale: 1.015,
                  transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
                }
          }
          role="status"
          aria-live="polite"
          aria-label="Memuat pengalaman digital FOODORA"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#231712] text-[#FFFDF9]"
        >
          {/* Layer 1: Warm Editorial Asymmetric Split (Clean, No AI Grid/Neon) */}
          <motion.div
            aria-hidden="true"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute -right-[14%] -top-[10%] h-[76vh] w-[68vw] rotate-[-10deg] rounded-[72px] bg-[#F5E9D8] opacity-95 lg:w-[50vw]" />
          </motion.div>

          {/* Main Asymmetric Grid */}
          <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 px-6 py-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
            {/* LEFT COLUMN: Kinetic Brand Typography & Real Loading Indicator */}
            <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-left">
              {/* Official FOODORA Mark + Editorial Tag */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-3 rounded-full border border-[#FFFDF9]/20 bg-[#49352C]/80 px-3.5 py-1.5 backdrop-blur-md"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D97843] text-[11px] font-extrabold tracking-wide text-[#FFFDF9]">
                  FD
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5E9D8]">
                  Digital Cafe Experience
                </span>
              </motion.div>

              {/* Kinetic FOODORA Wordmark */}
              <div className="mt-5 overflow-hidden">
                <h1
                  aria-label="FOODORA"
                  className="flex flex-wrap justify-center font-['Plus_Jakarta_Sans'] text-5xl font-extrabold tracking-[-0.04em] text-[#FFFDF9] sm:text-6xl lg:justify-start lg:text-7xl"
                >
                  {BRAND_LETTERS.map((char, i) => (
                    <motion.span
                      key={`${char}-${i}`}
                      initial={
                        prefersReduced ? false : { y: 48, opacity: 0, rotate: 4 }
                      }
                      animate={{ y: 0, opacity: 1, rotate: 0 }}
                      transition={{
                        delay: 0.1 + i * 0.045,
                        duration: 0.55,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={i >= 4 ? "text-[#E8B86D]" : "text-[#FFFDF9]"}
                    >
                      {char}
                    </motion.span>
                  ))}
                </h1>
              </div>

              {/* Restaurant Tagline Reveal */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.38, duration: 0.5, ease: "easeOut" }}
                className="mt-2 flex items-center gap-3"
              >
                <span className="hidden h-[1px] w-8 bg-[#D97843] sm:inline-block" />
                <p className="font-editorial text-xl italic text-[#F5E9D8] sm:text-2xl">
                  {restaurantName}
                </p>
              </motion.div>

              {/* Integrated Progress & Dynamic Status Copy */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.48, duration: 0.5 }}
                className="mt-8 w-full max-w-sm rounded-2xl border border-[#FFFDF9]/15 bg-[#49352C]/70 p-4 backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeMessage}
                      initial={prefersReduced ? false : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -5 }}
                      transition={{ duration: 0.24 }}
                      className="font-semibold text-[#FFFDF9]"
                    >
                      {activeMessage}
                    </motion.span>
                  </AnimatePresence>
                  <span className="font-mono text-[11px] font-bold text-[#E8B86D]">
                    {Math.round(Math.min(1, Math.max(0.15, progress)) * 100)}%
                  </span>
                </div>

                {/* Real Readiness Progress Bar */}
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#FFFDF9]/15">
                  <motion.div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-[#D97843] via-[#E8B86D] to-[#A9B79A]"
                    initial={{ scaleX: 0.15 }}
                    animate={{
                      scaleX: Math.min(1, Math.max(0.15, progress)),
                    }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: Immersive 3D-Styled Iced Coffee & Floating Elements Focal Point */}
            <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-6">
              <motion.div
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, scale: 0.86, rotate: -5 }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                  rotate: 0,
                  x: prefersReduced ? 0 : parallax.x,
                  y: prefersReduced ? 0 : parallax.y,
                }}
                transition={{
                  opacity: { duration: 0.6 },
                  scale: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                  rotate: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                  x: { type: "spring", stiffness: 90, damping: 20 },
                  y: { type: "spring", stiffness: 90, damping: 20 },
                }}
                className="relative flex h-[270px] w-[270px] items-center justify-center sm:h-[340px] sm:w-[340px] lg:h-[410px] lg:w-[410px]"
              >
                {/* Depth Halo */}
                <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-[#D97843]/40 via-[#E8B86D]/35 to-[#FFFDF9]/50 blur-2xl" />

                {/* Floating 3D-Shaded Roasted Coffee Beans */}
                {FLOATING_BEANS.map((bean, idx) => (
                  <motion.div
                    key={bean.id}
                    initial={
                      prefersReduced ? false : { opacity: 0, scale: 0.4 }
                    }
                    animate={{
                      opacity: 1,
                      scale: 1,
                      x: prefersReduced ? 0 : parallax.x * bean.depth * 0.65,
                      y: prefersReduced ? 0 : parallax.y * bean.depth * 0.65,
                    }}
                    transition={{ delay: bean.delay, duration: 0.55 }}
                    style={{ left: bean.x, top: bean.y }}
                    className="pointer-events-none absolute z-20"
                  >
                    <svg
                      width={bean.size}
                      height={bean.size}
                      viewBox="0 0 40 40"
                      style={{ transform: `rotate(${bean.rotate}deg)` }}
                      className={
                        idx % 2 === 0
                          ? "animate-float-slow drop-shadow-lg"
                          : "animate-tilt-slow drop-shadow-md"
                      }
                      aria-hidden="true"
                    >
                      <defs>
                        <radialGradient id={`beanGrad-${idx}`} cx="35%" cy="30%" r="70%">
                          <stop offset="0%" stopColor="#8C5A3C" />
                          <stop offset="55%" stopColor="#49352C" />
                          <stop offset="100%" stopColor="#261914" />
                        </radialGradient>
                      </defs>
                      <ellipse
                        cx="20"
                        cy="20"
                        rx="14"
                        ry="10"
                        fill={`url(#beanGrad-${idx})`}
                      />
                      <path
                        d="M9 20 C16 16, 24 24, 31 20"
                        fill="none"
                        stroke="#1A100C"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </motion.div>
                ))}

                {/* Editorial Floating Badge */}
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55, duration: 0.5 }}
                  className="absolute left-0 top-8 z-30 rounded-2xl border border-[#49352C]/10 bg-[#FFFDF9]/92 px-3.5 py-2 text-[#49352C] shadow-xl backdrop-blur-md"
                >
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#D97843]">
                    Signature Craft
                  </p>
                  <p className="text-xs font-extrabold">Roasted &amp; Chilled</p>
                </motion.div>

                {/* Sage Accent Pill */}
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.65, duration: 0.5 }}
                  className="absolute bottom-8 right-0 z-30 rounded-2xl border border-[#FFFDF9]/40 bg-[#49352C] px-3.5 py-2 text-[#FFFDF9] shadow-xl"
                >
                  <p className="text-[11px] font-bold text-[#A9B79A]">
                    ● Freshly Brewed
                  </p>
                </motion.div>

                {/* Centerpiece: 3D-Styled Iced Latte Glass with Milk Swirl, Ice Cubes & Droplets */}
                <svg
                  viewBox="0 0 260 280"
                  className="animate-float-slow relative z-10 h-full w-full drop-shadow-[0_24px_38px_rgba(35,23,18,0.42)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="glassBody" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.92" />
                      <stop offset="55%" stopColor="#F5E9D8" stopOpacity="0.72" />
                      <stop offset="100%" stopColor="#E8B86D" stopOpacity="0.55" />
                    </linearGradient>
                    <linearGradient id="espressoSwirl" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#49352C" />
                      <stop offset="55%" stopColor="#9A5332" />
                      <stop offset="100%" stopColor="#D97843" />
                    </linearGradient>
                    <linearGradient id="milkCream" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFDF9" />
                      <stop offset="100%" stopColor="#F5E9D8" />
                    </linearGradient>
                    <linearGradient id="iceFacet" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#E8B86D" stopOpacity="0.35" />
                    </linearGradient>
                  </defs>

                  {/* Milk Splash Crown Behind Rim */}
                  <path
                    d="M72 78 C64 56, 82 42, 92 64 C102 42, 120 48, 126 66 C138 40, 160 44, 164 66 C176 48, 194 58, 186 80 Z"
                    fill="url(#milkCream)"
                    opacity="0.95"
                  />

                  {/* Glass Outer Silhouette */}
                  <path
                    d="M72 78 H188 L174 226 C172 240, 158 248, 130 248 C102 248, 88 240, 86 226 Z"
                    fill="url(#glassBody)"
                    stroke="#FFFDF9"
                    strokeWidth="3"
                  />

                  {/* Layered Iced Espresso & Milk Swirl */}
                  <path
                    d="M80 112 C105 102, 145 124, 180 108 L169 224 C167 235, 155 241, 130 241 C105 241, 93 235, 91 224 Z"
                    fill="url(#espressoSwirl)"
                  />
                  <path
                    d="M86 154 C112 140, 142 168, 174 148 L169 224 C167 235, 155 241, 130 241 C105 241, 93 235, 91 224 Z"
                    fill="url(#milkCream)"
                    opacity="0.88"
                  />

                  {/* 3D Faceted Ice Cubes */}
                  <g transform="translate(92, 86) rotate(-14)">
                    <rect
                      width="32"
                      height="32"
                      rx="7"
                      fill="url(#iceFacet)"
                      stroke="#FFFDF9"
                      strokeWidth="1.8"
                    />
                  </g>
                  <g transform="translate(132, 92) rotate(16)">
                    <rect
                      width="30"
                      height="30"
                      rx="7"
                      fill="url(#iceFacet)"
                      stroke="#FFFDF9"
                      strokeWidth="1.8"
                    />
                  </g>

                  {/* Glass Specular Reflection */}
                  <path
                    d="M86 92 L96 222"
                    stroke="#FFFDF9"
                    strokeOpacity="0.65"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {/* Organic Coffee Droplets */}
                  <circle cx="56" cy="112" r="5" fill="#D97843" className="animate-particle" />
                  <circle cx="206" cy="96" r="6" fill="#E8B86D" className="animate-particle" />
                  <circle cx="198" cy="166" r="4" fill="#49352C" className="animate-particle" />
                </svg>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
