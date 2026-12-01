import type { ImageLoaderConfig } from '@angular/common';

const coverNames = ['angular-keynote', 'signals-deep-dive', 'ssr-at-scale', 'event4', 'event5'];
const responsiveCovers = new Map(
  coverNames.map((name) => [`/images/${name}.png`, `/images/responsive/${name}`]),
);

export function hasResponsiveCover(src: string): boolean {
  return responsiveCovers.has(src);
}

export function eventImageLoader({ src, width = 500 }: ImageLoaderConfig): string {
  const cover = responsiveCovers.get(src);
  if (cover && (width === 500 || width === 1000)) {
    return `${cover}-${width}.jpg`;
  }
  return src;
}
