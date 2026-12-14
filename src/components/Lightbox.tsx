import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { img } from '../data/images';
import type { Photo } from '../data/types';

/**
 * Accessible lightbox built on the native <dialog> element:
 * focus is trapped and restored by the browser, Escape closes, arrow keys move between photos.
 */
export default function Lightbox({
  photos,
  index,
  onClose,
  onIndex,
}: {
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = index !== null;
  const photo = open ? photos[index] : undefined;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const go = (delta: number) => {
    if (index === null) return;
    onIndex((index + delta + photos.length) % photos.length);
  };

  return (
    // A modal <dialog> is interactive: arrow keys browse photos, backdrop click closes.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-label="Photo viewer"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
      onClick={(e) => {
        // Click on the backdrop closes
        if (e.target === ref.current) onClose();
      }}
      className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-teal-dark/95"
    >
      {photo && (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-4 sm:p-10">
          <div className="absolute right-3 top-3 sm:right-6 sm:top-6">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo viewer"
              className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-white/10 text-white hover:bg-white/20"
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <figure className="flex max-h-full min-h-0 flex-col items-center">
            <img
              key={photo.src}
              src={img(photo.src, 1200)}
              alt={photo.alt}
              className="max-h-[75vh] w-auto max-w-full rounded-card object-contain"
            />
            <figcaption className="mt-4 max-w-2xl text-center text-[15px] text-white/85">
              {photo.alt}
              <span className="ml-2 text-white/60">
                ({(index ?? 0) + 1} of {photos.length})
              </span>
            </figcaption>
          </figure>
          {photos.length > 1 && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous photo"
                className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next photo"
                className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
