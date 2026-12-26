/**
 * Compresses an uploaded image File into an optimized WebP data URL
 * (max width 960px, quality 0.82) for fast loading in catalog & gallery.
 */
export async function compressImageFileToWebP(
  file: File,
  maxWidth = 960,
  quality = 0.82
): Promise<{ dataUrl: string; sizeKb: number; mimeType: string }> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca file gambar."));
      el.src = bitmapUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.round(img.width * scale);
    const height = Math.round(img.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context tidak tersedia.");
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/webp", quality);
    const sizeKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
    return { dataUrl, sizeKb, mimeType: "image/webp" };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
