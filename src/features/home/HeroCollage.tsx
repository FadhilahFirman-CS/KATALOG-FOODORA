import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { HERO_COLLAGE_IMAGES } from "../../data/mockRestaurant";
import { useStorefront } from "../../stores/storefrontStore";
import {
  PuzzlePiece,
  type AssemblyPhase,
} from "../../components/feedback/PuzzlePiece";

interface HeroCollageProps {
  assemblyPhase?: AssemblyPhase;
}

export function HeroCollage({ assemblyPhase = "complete" }: HeroCollageProps) {
  const { restaurant } = useStorefront();
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

      tl.from(".hero-stagger", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
      })
        .from(
          ".collage-card-1",
          { y: 18, opacity: 0, duration: 0.65 },
          "-=0.35"
        )
        .from(
          ".collage-card-2",
          { x: -16, y: 14, opacity: 0, duration: 0.6 },
          "-=0.45"
        )
        .from(
          ".collage-card-3",
          { x: 16, y: 16, opacity: 0, duration: 0.6 },
          "-=0.45"
        );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative overflow-hidden px-4 pb-10 pt-5 sm:px-6 sm:pt-8 lg:px-8 lg:pb-16 lg:pt-10"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Editorial Copy & CTA (Puzzle Group 2) */}
        <PuzzlePiece
          phase={assemblyPhase}
          slot="left"
          fromX={-44}
          fromY={20}
          fromRotate={-1.1}
          delay={0.18}
          className="lg:col-span-6"
        >
          <div className="hero-stagger flex items-center gap-3 text-xs font-semibold text-[#766056]">
            <span className="h-[1px] w-7 bg-[#D97843]" />
            <span>Seduhan Harian &bull; {restaurant.name}</span>
          </div>

          <h1 className="hero-stagger mt-4 font-['Plus_Jakarta_Sans'] text-[34px] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#49352C] sm:text-5xl lg:text-[56px]">
            Kopi Spesialti &amp;{" "}
            <span className="font-editorial font-normal italic text-[#D97843]">
              Sajian Hangat
            </span>{" "}
            di Satu Meja.
          </h1>

          <p className="hero-stagger mt-4 max-w-lg text-sm leading-relaxed text-[#766056] sm:text-[15px]">
            {restaurant.description} Pilih menu langsung dari meja atau pesan
            untuk dibawa pulang lewat ringkasan WhatsApp yang rapi.
          </p>

          <div className="hero-stagger mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#katalog-lengkap"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-[14px] bg-[#D97843] px-5 py-2.5 text-sm font-bold text-[#FFFDF9] transition-colors hover:bg-[#B85E2F]"
            >
              Lihat Daftar Menu
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#promo"
              className="inline-flex min-h-[46px] items-center rounded-[14px] border border-[#49352C]/18 bg-[#FFFDF9] px-5 py-2.5 text-sm font-semibold text-[#49352C] transition-colors hover:bg-[#FAF4EB]"
            >
              Paket Hemat Hari Ini
            </a>
          </div>

          <div className="hero-stagger mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#49352C]/10 pt-4 text-xs text-[#766056]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#D97843]" />
              <strong className="font-semibold text-[#49352C]">
                {restaurant.openingHours}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#4B6142]" />
              <span className="max-w-[240px] truncate sm:max-w-xs">
                {restaurant.address}
              </span>
            </span>
          </div>
        </PuzzlePiece>

        {/* Right: Editorial Food Collage (Puzzle Group 3) */}
        <PuzzlePiece
          phase={assemblyPhase}
          slot="right"
          fromX={48}
          fromY={24}
          fromRotate={1.2}
          delay={0.34}
          className="relative lg:col-span-6"
        >
          {/* Mobile & Tablet Asymmetric Collage */}
          <div className="grid grid-cols-12 gap-2.5 lg:hidden">
            <figure className="collage-card-1 relative col-span-7 aspect-[4/4] overflow-hidden rounded-[20px] border-[3px] border-[#FFFDF9] bg-[#FAF4EB] shadow-[var(--shadow-soft)]">
              <img
                src={HERO_COLLAGE_IMAGES[0].src}
                alt={HERO_COLLAGE_IMAGES[0].alt}
                className="h-full w-full object-cover"
              />
              <figcaption className="absolute bottom-2.5 left-2.5 rounded-lg bg-[#FFFDF9]/95 px-2.5 py-1 text-[11px] font-bold text-[#49352C]">
                {HERO_COLLAGE_IMAGES[0].badge}
              </figcaption>
            </figure>
            <div className="col-span-5 flex flex-col gap-2.5">
              <figure className="collage-card-2 relative flex-1 overflow-hidden rounded-[18px] border-[3px] border-[#FFFDF9] bg-[#FAF4EB] shadow-[var(--shadow-soft)]">
                <img
                  src={HERO_COLLAGE_IMAGES[1].src}
                  alt={HERO_COLLAGE_IMAGES[1].alt}
                  className="h-full w-full object-cover"
                />
              </figure>
              <figure className="collage-card-3 relative flex-1 overflow-hidden rounded-[18px] border-[3px] border-[#FFFDF9] bg-[#FAF4EB] shadow-[var(--shadow-soft)]">
                <img
                  src={HERO_COLLAGE_IMAGES[2].src}
                  alt={HERO_COLLAGE_IMAGES[2].alt}
                  className="h-full w-full object-cover"
                />
              </figure>
            </div>
          </div>

          {/* Desktop Editorial Collage (>=1024px) */}
          <div className="relative mx-auto hidden h-[440px] max-w-[520px] lg:block">
            {/* Warm subtle paper frame behind photos (not neon blur) */}
            <div
              aria-hidden="true"
              className="absolute right-6 top-8 h-[330px] w-[340px] rounded-[32px] border border-[#49352C]/10 bg-[#FAF4EB]"
            />

            {/* Primary Dish Photo */}
            <figure className="collage-card-1 absolute right-3 top-2 z-10 h-[295px] w-[320px] overflow-hidden rounded-[26px] border-[5px] border-[#FFFDF9] bg-[#FAF4EB] shadow-[0_18px_36px_-14px_rgba(73,53,44,0.22)]">
              <img
                src={HERO_COLLAGE_IMAGES[0].src}
                alt={HERO_COLLAGE_IMAGES[0].alt}
                className="h-full w-full object-cover"
              />
            </figure>

            {/* Secondary Coffee Photo */}
            <figure className="collage-card-2 absolute bottom-5 left-2 z-20 h-[215px] w-[200px] -rotate-2 overflow-hidden rounded-[22px] border-[5px] border-[#FFFDF9] bg-[#FAF4EB] shadow-[0_16px_32px_-12px_rgba(73,53,44,0.2)]">
              <img
                src={HERO_COLLAGE_IMAGES[1].src}
                alt={HERO_COLLAGE_IMAGES[1].alt}
                className="h-full w-full object-cover"
              />
            </figure>

            {/* Tertiary Pastry Photo */}
            <figure className="collage-card-3 absolute bottom-1 right-10 z-30 h-[165px] w-[185px] rotate-2 overflow-hidden rounded-[20px] border-[5px] border-[#FFFDF9] bg-[#FAF4EB] shadow-[0_16px_32px_-12px_rgba(73,53,44,0.2)]">
              <img
                src={HERO_COLLAGE_IMAGES[2].src}
                alt={HERO_COLLAGE_IMAGES[2].alt}
                className="h-full w-full object-cover"
              />
            </figure>

            {/* Crisp Editorial Note Card */}
            <div className="absolute left-6 top-8 z-30 rounded-xl border border-[#49352C]/12 bg-[#FFFDF9] px-3.5 py-2.5 shadow-md">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#D97843]">
                Racikan Khas
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#49352C]">
                Kopi Susu Gula Aren
              </p>
            </div>
          </div>
        </PuzzlePiece>
      </div>
    </section>
  );
}
