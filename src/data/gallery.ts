import { photos } from './images';
import type { GalleryCategory, GalleryItem } from './types';

export const galleryCategoryLabels: Record<GalleryCategory, string> = {
  pilgrimage: 'Pilgrimage',
  hills: 'Hills',
  beach: 'Beach',
  groups: 'Groups',
};

/** Gallery photos. Replace with your own trip photos when available. */
export const gallery: GalleryItem[] = [
  { ...photos.shivaSunset, category: 'pilgrimage', ratio: '4/5' },
  { ...photos.darjeeling, category: 'hills', ratio: '3/2' },
  { ...photos.beachSunset, category: 'beach', ratio: '1/1' },
  { ...photos.groupHill, category: 'groups', ratio: '3/2' },
  { ...photos.gangaAarti, category: 'pilgrimage', ratio: '3/2' },
  { ...photos.teaGarden, category: 'hills', ratio: '4/5' },
  { ...photos.seaPromenade, category: 'beach', ratio: '3/2' },
  { ...photos.groupBeach, category: 'groups', ratio: '1/1' },
  { ...photos.jagannath, category: 'pilgrimage', ratio: '2/3' },
  { ...photos.gangtok, category: 'hills', ratio: '1/1' },
  { ...photos.fishingBoat, category: 'beach', ratio: '4/5' },
  { ...photos.familyBeach, category: 'groups', ratio: '3/2' },
  { ...photos.varanasiGhats, category: 'pilgrimage', ratio: '1/1' },
  { ...photos.netarhatSunset, category: 'hills', ratio: '3/2' },
  { ...photos.groupLake, category: 'groups', ratio: '4/5' },
  { ...photos.konarkWheel, category: 'pilgrimage', ratio: '3/2' },
  { ...photos.mahabodhi, category: 'pilgrimage', ratio: '2/3' },
  { ...photos.jharkhandFalls, category: 'hills', ratio: '3/2' },
];
