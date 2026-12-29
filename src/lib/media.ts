import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/{media,yt}/**/*.{png,jpg,jpeg}', { eager: true });

/** Look up an image by its path under src/assets/media, e.g. "2024/07/D11.png". */
export function media(src: string): ImageMetadata {
  const f = files[`../assets/media/${src}`] ?? files[`../assets/${src}`];
  if (!f) throw new Error(`Image not found: src/assets/media/${src}`);
  return f.default;
}
/** Compressed background image as a CSS url(). */
export async function bg(src: string, width = 1600) {
  const m = media(src);
  const i = await getImage({ src: m, format: 'webp', width: Math.min(width, m.width), quality: 70 });
  return `url(${i.src})`;
}
