import { useEffect, useState } from "react";
import { Utensils } from "lucide-react";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  categoryLabel?: string;
  className?: string;
  loading?: "lazy" | "eager";
}

export function ProductImage({
  src,
  alt,
  categoryLabel,
  className = "",
  loading = "lazy",
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const trimmed = src?.trim() ?? "";

  if (!trimmed || failed) {
    return (
      <div
        role="img"
        aria-label={`${alt} — foto belum tersedia`}
        className={`flex flex-col items-center justify-center bg-[#FAF4EB] px-4 py-5 text-center text-[#766056] ${className}`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#49352C]/12 bg-[#FFFDF9]">
          <Utensils className="h-4 w-4 text-[#D97843]" />
        </div>
        {categoryLabel && (
          <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[#766056]">
            {categoryLabel}
          </span>
        )}
        <span className="mt-0.5 text-[11px] font-medium text-[#49352C]/75">
          Foto belum tersedia
        </span>
      </div>
    );
  }

  return (
    <img
      src={trimmed}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
