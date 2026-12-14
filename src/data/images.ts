import type { Photo } from './types';

/** Build a sized, compressed Unsplash URL. */
export function img(src: string, width: number, height?: number): string {
  const params = new URLSearchParams({ auto: 'format', fit: 'crop', w: String(width), q: '70' });
  if (height) params.set('h', String(height));
  return `${src}?${params.toString()}`;
}

/** srcset helper for responsive images */
export function srcSet(src: string, widths: number[], ratio?: number): string {
  return widths
    .map((w) => `${img(src, w, ratio ? Math.round(w / ratio) : undefined)} ${w}w`)
    .join(', ');
}

const u = (id: string) => `https://images.unsplash.com/${id}`;

/** All photos are free-to-use Unsplash images (unsplash.com/license). Replace with your own trip photos when available. */
export const photos = {
  jagannath: {
    src: u('photo-1706790574525-d218c4c52b5c'),
    alt: 'Jagannath Temple in Puri decorated with flowers and garlands',
  },
  konarkWheel: {
    src: u('photo-1639980290886-6bdd61c7582b'),
    alt: 'Carved stone chariot wheel on the wall of the Konark Sun Temple',
  },
  jagannathGate: {
    src: u('photo-1786213993602-dd8b0b706f81'),
    alt: 'Devotees gathered before the ornate entrance of the Jagannath Temple, Puri',
  },
  darjeeling: {
    src: u('photo-1622308644420-b20142dc993c'),
    alt: 'Aerial view of Darjeeling town spread across a green hillside',
  },
  gangtok: {
    src: u('photo-1615966192539-f1731963b19a'),
    alt: 'Houses stacked on a mountain slope in Gangtok, Sikkim',
  },
  varanasiGhats: {
    src: u('photo-1561359313-0639aad49ca6'),
    alt: 'Boats on the Ganges in front of the stone ghats and temples of Varanasi',
  },
  gangaAarti: {
    src: u('photo-1627894483216-2138af692e32'),
    alt: 'Priests in saffron robes performing Ganga aarti with lamps in Varanasi',
  },
  prayagraj: {
    src: u('photo-1645344273898-7fd1e33803c2'),
    alt: 'Boats moored on the river near a bridge in Prayagraj',
  },
  netarhatSunset: {
    src: u('photo-1747755372391-7dc235bcd0e2'),
    alt: 'Red sun setting over hazy hills',
  },
  netarhatForest: {
    src: u('photo-1747755372564-775dd9c20153'),
    alt: 'Tall trees in a quiet forest',
  },
  foggyForest: {
    src: u('photo-1662702641221-aa0149a2806f'),
    alt: 'Morning fog drifting through a forest',
  },
  groupHill: {
    src: u('photo-1672135620913-2e8dae4b46e2'),
    alt: 'Group of travellers standing together on a hilltop',
  },
  groupBeach: {
    src: u('photo-1580825175616-77f8df1bb507'),
    alt: 'Group of friends jumping together on a sandy beach',
  },
  groupLake: {
    src: u('photo-1653185077828-ba7821590755'),
    alt: 'Group of people standing on a rock beside a lake',
  },
  familyBeach: {
    src: u('photo-1760532889978-c0168d2a4bbc'),
    alt: 'Family walking along the beach at sunset',
  },
  shivaSunset: {
    src: u('photo-1653282767171-c889318ce51c'),
    alt: 'Statue of Lord Shiva in meditation, silhouetted against the setting sun',
  },
  rockyHills: {
    src: u('photo-1694080745179-460df6f76dc8'),
    alt: 'Rocky hills rising above green countryside under a blue sky',
  },
  forestRiver: {
    src: u('photo-1596103399853-6b41f3fad275'),
    alt: 'Water flowing over flat rocks in a forest river',
  },
  beachSunset: {
    src: u('photo-1633714972458-5c968de4bb19'),
    alt: 'Sun setting over a wide, wet sandy beach',
  },
  seaPromenade: {
    src: u('photo-1605853166869-7967373db45f'),
    alt: 'Seaside promenade with a snack stall under a colourful umbrella',
  },
  fishingBoat: {
    src: u('photo-1605853422175-670791058971'),
    alt: 'Wooden fishing boat pulled up on a rocky shore',
  },
  mahabodhi: {
    src: u('photo-1679806893392-29f024308936'),
    alt: 'Mahabodhi Temple tower in Bodh Gaya under a clear sky',
  },
  greatBuddha: {
    src: u('photo-1724303740927-bbb568013fd1'),
    alt: 'Giant stone Buddha statue against a blue sky',
  },
  nalandaRuins: {
    src: u('photo-1736235300171-eb8aa382b594'),
    alt: 'Brick ruins of the ancient Nalanda university',
  },
  jharkhandFalls: {
    src: u('photo-1609991148865-40902bd1f594'),
    alt: 'Waterfall dropping over rocky cliffs into a forest pool',
  },
  cliffLake: {
    src: u('photo-1619500765355-8ba767d6e261'),
    alt: 'Rocky cliffs around a still green lake',
  },
  teaGarden: {
    src: u('photo-1746175832129-fddb132c075c'),
    alt: 'Tea bushes growing on a lush green hillside',
  },
} satisfies Record<string, Photo>;
