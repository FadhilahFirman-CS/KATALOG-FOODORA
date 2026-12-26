import { Clock, Copy, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { useStorefront } from "../../stores/storefrontStore";

interface FooterProps {
  onShowToast: (message: string) => void;
  onNavigate?: (path: string) => void;
}

export function Footer({ onShowToast, onNavigate }: FooterProps) {
  const { restaurant } = useStorefront();

  const handleCopyWifi = async () => {
    try {
      await navigator.clipboard.writeText(restaurant.wifiPassword);
      onShowToast("Password Wi-Fi berhasil disalin!");
    } catch {
      onShowToast(`Password Wi-Fi: ${restaurant.wifiPassword}`);
    }
  };

  const waUrl = `https://wa.me/${restaurant.whatsappNumber}?text=${encodeURIComponent(
    `Halo ${restaurant.name}, saya ingin bertanya mengenai menu atau reservasi meja.`
  )}`;

  return (
    <footer
      id="contact"
      className="mt-16 border-t border-[#49352C]/10 bg-[#FFFDF9] px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
        {/* Brand & Story */}
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#49352C] text-xs font-extrabold text-[#FFFDF9]">
              FD
            </span>
            <span className="font-['Plus_Jakarta_Sans'] text-lg font-extrabold text-[#49352C]">
              FOODORA
            </span>
          </div>
          <p className="mt-3 text-sm font-semibold text-[#49352C]">
            {restaurant.name}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#766056]">
            {restaurant.description}
          </p>
        </div>

        {/* Location & Hours */}
        <div className="space-y-3">
          <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#49352C]">
            Lokasi &amp; Jam Buka
          </h3>
          <p className="flex items-start gap-2.5 text-sm text-[#766056]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D97843]" />
            <span>{restaurant.address}</span>
          </p>
          <p className="flex items-center gap-2.5 text-sm text-[#766056]">
            <Clock className="h-4 w-4 shrink-0 text-[#D97843]" />
            <span>Setiap Hari · {restaurant.openingHours}</span>
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={restaurant.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center rounded-xl border border-[#49352C]/15 px-3.5 py-2 text-xs font-semibold text-[#49352C] transition-colors hover:bg-[#F5E9D8]"
            >
              Buka Google Maps
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4B6142] px-3.5 py-2 text-xs font-semibold text-[#FFFDF9] transition-colors hover:bg-[#3c4f34]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat WhatsApp
            </a>
          </div>
        </div>

        {/* Wi-Fi & Socials */}
        <div className="space-y-3">
          <div className="rounded-2xl bg-[#F5E9D8] p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#766056]">
                  Wi-Fi Pengunjung
                </p>
                <p className="mt-1 text-sm font-bold text-[#49352C]">
                  {restaurant.wifiName}
                </p>
                <p className="text-xs text-[#766056]">
                  Pass: <span className="font-semibold text-[#49352C]">{restaurant.wifiPassword}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyWifi}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-[#49352C] shadow-xs transition-colors hover:bg-[#E8B86D]/30"
              >
                <Copy className="h-3.5 w-3.5" />
                Salin
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={restaurant.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#F5E9D8] px-3.5 py-1.5 text-xs font-semibold text-[#49352C] hover:bg-[#E8B86D]/40"
            >
              Instagram {restaurant.instagramHandle}
            </a>
            <a
              href={restaurant.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#F5E9D8] px-3.5 py-1.5 text-xs font-semibold text-[#49352C] hover:bg-[#E8B86D]/40"
            >
              TikTok {restaurant.tiktokHandle}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-[#49352C]/10 pt-6 text-center text-xs text-[#766056] sm:flex-row">
        <span>
          &copy; {new Date().getFullYear()} FOODORA · {restaurant.name}. Restaurant &amp; Cafe Digital Experience.
        </span>
        <a
          href="/admin"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate("/admin");
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#49352C]/15 bg-[#FAF4EB] px-3.5 py-1.5 font-semibold text-[#49352C] transition-colors hover:border-[#D97843] hover:text-[#D97843]"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#D97843]" />
          Admin Dashboard
        </a>
      </div>
    </footer>
  );
}
