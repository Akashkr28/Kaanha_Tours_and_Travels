import type { ImgHTMLAttributes } from 'react';
import { img, srcSet } from '../data/images';
import type { Photo } from '../data/types';

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  photo: Photo;
  /** Base width used for src fallback */
  width: number;
  /** Width / height, used to crop and to reserve layout space */
  ratio: number;
  /** Responsive sizes attribute */
  sizes: string;
  priority?: boolean;
}

const WIDTHS = [360, 480, 640, 800, 1080, 1400];

/** Responsive, lazy-loaded Unsplash image with reserved aspect ratio (no layout shift). */
export default function Img({
  photo,
  width,
  ratio,
  sizes,
  priority,
  className = '',
  ...rest
}: Props) {
  return (
    <img
      src={img(photo.src, width, Math.round(width / ratio))}
      srcSet={srcSet(photo.src, WIDTHS, ratio)}
      sizes={sizes}
      alt={photo.alt}
      width={width}
      height={Math.round(width / ratio)}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      // React 18 only knows the lowercase attribute
      {...({ fetchpriority: priority ? 'high' : 'auto' } as Record<string, string>)}
      className={`bg-line/60 object-cover ${className}`}
      {...rest}
    />
  );
}
