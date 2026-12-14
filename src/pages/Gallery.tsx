import { useMemo, useState } from 'react';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import FilterChips from '../components/FilterChips';
import Lightbox from '../components/Lightbox';
import ContactCta from '../components/ContactCta';
import { gallery, galleryCategoryLabels } from '../data/gallery';
import { img, srcSet } from '../data/images';
import type { GalleryCategory } from '../data/types';

type Filter = 'all' | GalleryCategory;

const options: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...(Object.keys(galleryCategoryLabels) as GalleryCategory[]).map((c) => ({
    value: c,
    label: galleryCategoryLabels[c],
  })),
];

const ratioValue = { '4/5': 4 / 5, '3/2': 3 / 2, '1/1': 1, '2/3': 2 / 3 } as const;
const ratioClass = {
  '4/5': 'aspect-[4/5]',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
  '2/3': 'aspect-[2/3]',
} as const;

export default function Gallery() {
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState<number | null>(null);
  const items = useMemo(
    () => (filter === 'all' ? gallery : gallery.filter((g) => g.category === filter)),
    [filter],
  );

  return (
    <>
      <Seo
        title="Gallery"
        description="Photos from pilgrimages, hill stations, beaches and group tours across India."
      />
      <PageBanner
        title="Gallery"
        intro="A look at the places we drive our travellers to, from Darjeeling's tea hills to the beaches of Puri and Digha."
        crumbs={[{ label: 'Gallery' }]}
      />
      <section aria-label="Photo gallery" className="section">
        <div className="container-site">
          <FilterChips
            label="Filter photos by category"
            options={options}
            value={filter}
            onChange={(v) => {
              setFilter(v);
              setActive(null);
            }}
          />
          <p className="sr-only" aria-live="polite">
            Showing {items.length} photos
          </p>
          <ul className="mt-8 columns-1 gap-4 min-[480px]:columns-2 lg:columns-3 [&>li]:mb-4">
            {items.map((g, i) => (
              <li key={g.src} className="break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  className="group block w-full overflow-hidden rounded-card focus-visible:ring-offset-2"
                  aria-label={`View larger: ${g.alt}`}
                >
                  <img
                    src={img(g.src, 600, Math.round(600 / ratioValue[g.ratio]))}
                    srcSet={srcSet(g.src, [360, 480, 600, 800], ratioValue[g.ratio])}
                    sizes="(min-width: 1024px) 400px, (min-width: 480px) 50vw, 100vw"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={600}
                    height={Math.round(600 / ratioValue[g.ratio])}
                    className={`${ratioClass[g.ratio]} w-full bg-line/60 object-cover transition-transform duration-300 group-hover:scale-[1.03]`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Lightbox photos={items} index={active} onClose={() => setActive(null)} onIndex={setActive} />
      <ContactCta />
    </>
  );
}
