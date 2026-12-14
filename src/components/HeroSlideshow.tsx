import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Photo } from '../data/types';

const WIDTHS = [480, 640, 960, 1280, 1600, 1920];

function url(src: string, w: number) {
  return `${src}?auto=format&fit=crop&w=${w}&q=55`;
}

/**
 * Full-bleed background photos that crossfade one after another.
 * - The first photo is loaded with high priority (it is the page's main image); the rest load
 *   only after it has finished, so they never slow down the first paint.
 * - The slideshow only moves on to a photo once it has loaded, and pauses while the tab is hidden.
 * - A pause/play button is provided (WCAG 2.2.2), and it starts paused for reduced-motion users.
 */
export default function HeroSlideshow({ slides, seconds }: { slides: Photo[]; seconds: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loadRest, setLoadRest] = useState(false);
  const [loaded, setLoaded] = useState<boolean[]>(() => slides.map((_, i) => i === 0));
  const firstRef = useRef<HTMLImageElement>(null);
  const multiple = slides.length > 1;

  const markLoaded = (i: number) =>
    setLoaded((prev) => (prev[i] ? prev : prev.map((v, j) => (j === i ? true : v))));

  // Start loading the other photos once the first is on screen (it may finish before hydration).
  useEffect(() => {
    const img = firstRef.current;
    if (!img || img.complete) {
      setLoadRest(true);
      return;
    }
    const done = () => setLoadRest(true);
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
    return () => {
      img.removeEventListener('load', done);
      img.removeEventListener('error', done);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
  }, []);

  useEffect(() => {
    if (paused || !multiple) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => {
        const next = (i + 1) % slides.length;
        return loaded[next] ? next : i;
      });
    }, seconds * 1000);
    return () => window.clearInterval(id);
  }, [paused, multiple, slides.length, seconds, loaded]);

  return (
    <>
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((photo, i) => {
          if (i > 0 && !loadRest) return null;
          return (
            <img
              key={photo.src}
              ref={i === 0 ? firstRef : undefined}
              src={url(photo.src, 1280)}
              srcSet={WIDTHS.map((w) => `${url(photo.src, w)} ${w}w`).join(', ')}
              // Phones get a lighter file: the photo sits under a dark overlay, so softness is not visible
              sizes="(max-width: 767px) 60vw, 100vw"
              alt=""
              decoding="async"
              loading="eager"
              {...({ fetchpriority: i === 0 ? 'high' : 'low' } as Record<string, string>)}
              onLoad={() => markLoaded(i)}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1500ms] ease-in-out ${
                i === index ? 'opacity-100' : 'opacity-0'
              }`}
            />
          );
        })}
        {/* Overlay: darker only behind the text (left), so the photos stay bright elsewhere */}
        <div className="absolute inset-0 bg-teal-dark/50 lg:bg-transparent lg:bg-gradient-to-r lg:from-teal-dark/75 lg:via-teal-dark/30 lg:to-transparent" />
        {/* Fade the bottom of the hero into the page background */}
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-page via-page/70 to-transparent sm:h-56" />
      </div>

      {multiple && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play background photos' : 'Pause background photos'}
          className="absolute right-4 top-4 z-10 inline-flex h-tap w-tap items-center justify-center rounded-pill border border-white/30 bg-teal-dark/60 text-white backdrop-blur-sm transition-colors hover:bg-teal-dark/80 sm:right-6 sm:top-6"
        >
          {paused ? (
            <Play className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Pause className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      )}
    </>
  );
}
