import { Quote, Tag } from "lucide-react";
import {
  GALLERY_PHOTOS,
  TESTIMONIALS,
} from "../../data/mockRestaurant";
import { useStorefront } from "../../stores/storefrontStore";
import { ProductImage } from "../../components/food/ProductImage";
import {
  PuzzlePiece,
  type AssemblyPhase,
} from "../../components/feedback/PuzzlePiece";

interface EditorialSectionsProps {
  assemblyPhase?: AssemblyPhase;
}

export function EditorialSections({
  assemblyPhase = "complete",
}: EditorialSectionsProps) {
  const { promotions, restaurant } = useStorefront();

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
      {/* Puzzle Group 7: Promotions & About Story */}
      <PuzzlePiece
        phase={assemblyPhase}
        slot="right"
        fromX={40}
        fromY={36}
        fromRotate={0.8}
        delay={1.02}
        className="space-y-16"
      >
        {/* Promotion Section */}
        {promotions.length > 0 && (
          <section id="promo" aria-label="Promosi Spesial" className="scroll-mt-20">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#49352C] sm:text-3xl">
                Penawaran &amp; Bundling
              </h2>
              <p className="text-xs text-[#766056]">
                Berlaku untuk pemesanan di meja maupun bawa pulang
              </p>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {promotions.map((promo, index) => (
                <article
                  key={promo.id}
                  className={`grid overflow-hidden rounded-[24px] border border-[#49352C]/10 shadow-[var(--shadow-soft)] sm:grid-cols-12 ${
                    index === 0
                      ? "bg-[#49352C] text-[#FFFDF9]"
                      : "bg-[#FFFDF9] text-[#49352C]"
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-[#FAF4EB] sm:col-span-5 sm:aspect-auto">
                    <ProductImage
                      src={promo.imageUrl}
                      alt={promo.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wide ${
                          index === 0
                            ? "bg-[#E8B86D] text-[#49352C]"
                            : "bg-[#F5E9D8] text-[#D97843]"
                        }`}
                      >
                        <Tag className="h-3 w-3" />
                        {promo.badge}
                      </span>
                      <h3
                        className={`mt-3 font-['Plus_Jakarta_Sans'] text-lg font-bold leading-snug sm:text-xl ${
                          index === 0 ? "text-[#FFFDF9]" : "text-[#49352C]"
                        }`}
                      >
                        {promo.title}
                      </h3>
                      <p
                        className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${
                          index === 0 ? "text-[#F5E9D8]/85" : "text-[#766056]"
                        }`}
                      >
                        {promo.subtitle}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-current/10 pt-3.5">
                      <span
                        className={`text-xs font-extrabold sm:text-sm ${
                          index === 0 ? "text-[#E8B86D]" : "text-[#D97843]"
                        }`}
                      >
                        {promo.tag}
                      </span>
                      <a
                        href="#katalog-lengkap"
                        className={`rounded-[10px] px-3.5 py-2 text-xs font-bold transition-colors ${
                          index === 0
                            ? "bg-[#D97843] text-[#FFFDF9] hover:bg-[#B85E2F]"
                            : "bg-[#49352C] text-[#FFFDF9] hover:bg-[#D97843]"
                        }`}
                      >
                        Pilih Menu
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* About / Story Section */}
        <section
          id="about"
          aria-label="Tentang Restoran"
          className="grid scroll-mt-20 items-center gap-8 rounded-[28px] border border-[#49352C]/10 bg-[#FFFDF9] p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 text-xs font-semibold text-[#766056]">
              <span className="h-[1px] w-7 bg-[#D97843]" />
              <span>Dapur &amp; Ruang Seduh</span>
            </div>
            <h2 className="font-editorial mt-3 text-3xl font-normal leading-tight text-[#49352C] sm:text-4xl">
              {restaurant.storyTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#766056] sm:text-[15px]">
              {restaurant.storyBody}
            </p>

            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-[#49352C]/10 pt-5">
              <div>
                <dt className="text-[11px] font-medium text-[#766056]">
                  Biji Kopi
                </dt>
                <dd className="mt-0.5 font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#49352C] sm:text-lg">
                  Arabika Lokal
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#766056]">
                  Pastry &amp; Dapur
                </dt>
                <dd className="mt-0.5 font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#D97843] sm:text-lg">
                  Segar Harian
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#766056]">
                  Fasilitas Meja
                </dt>
                <dd className="mt-0.5 font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#4B6142] sm:text-lg">
                  Wi-Fi &amp; Soket
                </dd>
              </div>
            </dl>
          </div>

          {/* Gallery Trio with Crisp Solid Editorial Captions */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-6">
            <figure className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-[18px] bg-[#FAF4EB]">
              <img
                src={GALLERY_PHOTOS[0].src}
                alt={GALLERY_PHOTOS[0].alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <figcaption className="absolute bottom-3 left-3 rounded-lg bg-[#FFFDF9]/95 px-2.5 py-1 text-[11px] font-bold text-[#49352C] shadow-xs">
                {GALLERY_PHOTOS[0].caption}
              </figcaption>
            </figure>
            {GALLERY_PHOTOS.slice(1).map((photo) => (
              <figure
                key={photo.caption}
                className="relative aspect-[4/3] overflow-hidden rounded-[16px] bg-[#FAF4EB]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <figcaption className="absolute bottom-2.5 left-2.5 rounded-md bg-[#FFFDF9]/95 px-2 py-0.5 text-[10px] font-bold text-[#49352C] shadow-xs">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </PuzzlePiece>

      {/* Testimonials */}
      <section aria-label="Catatan Pengunjung">
        <div className="flex flex-col gap-1 border-b border-[#49352C]/10 pb-3 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#49352C] sm:text-2xl">
            Catatan dari Meja Tamu
          </h2>
          <span className="text-xs text-[#766056]">
            Kesan pelanggan yang singgah di {restaurant.name}
          </span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <blockquote
              key={item.id}
              className={`flex flex-col justify-between rounded-[20px] border border-[#49352C]/10 p-5 ${
                idx === 1 ? "bg-[#FAF4EB]" : "bg-[#FFFDF9]"
              }`}
            >
              <div>
                <Quote className="h-4 w-4 text-[#D97843]" />
                <p className="mt-2.5 text-sm leading-relaxed text-[#49352C]">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-4 flex items-center justify-between border-t border-[#49352C]/8 pt-3">
                <span className="font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#49352C]">
                  {item.author}
                </span>
                <span className="text-[11px] text-[#766056]">{item.role}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
