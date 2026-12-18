// Pre-compressed WebP copies of the home page photos, made ahead of time by
// scripts/optimize_images.py into public/opt/. Serving these static files costs
// no Vercel Image Optimization transformations, and they are a fraction of the
// size of the original JPGs that the home page used to load as CSS backgrounds.
import manifest from '../data/optimized-images.json'

const MAP = manifest as Record<string, Record<string, string>>

// Smallest pre-made copy at least `width` wide (or the largest one), else the original.
export function optimizedSrc(src: string, width = 800): string {
  const sizes = src ? MAP[src] : undefined
  if (!sizes) return src
  const widths = Object.keys(sizes).map(Number).sort((a, b) => a - b)
  const pick = widths.find((w) => w >= width) ?? widths[widths.length - 1]
  return sizes[String(pick)]
}

export function hasOptimized(src: string): boolean {
  return !!(src && MAP[src])
}

// next/image loader: returns the pre-made file instead of /_next/image, so the
// responsive srcset and priority preload still work without a transformation.
export function staticLoader({ src, width }: { src: string; width: number }): string {
  return optimizedSrc(src, width)
}
