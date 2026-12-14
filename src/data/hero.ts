import { photos } from './images';
import type { Photo } from './types';

/**
 * Photos that crossfade behind the home page hero, in order. The first one loads first,
 * so pick a strong image for it. Add, remove or reorder freely.
 */
export const heroSlides: Photo[] = [
  photos.darjeeling,
  photos.jagannath,
  photos.beachSunset,
  photos.varanasiGhats,
  photos.mahabodhi,
  photos.jharkhandFalls,
];

/** Seconds each photo stays on screen */
export const heroSlideSeconds = 6;
