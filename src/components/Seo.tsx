import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { site } from '../data/site';
import { img, photos } from '../data/images';

interface SeoProps {
  title: string;
  description: string;
  /** Unsplash src (without params) or absolute image URL */
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

export default function Seo({ title, description, image, type = 'website', noindex }: SeoProps) {
  const { pathname } = useLocation();
  const fullTitle = title.includes(site.name) ? title : `${title} | ${site.name}`;
  const url = `${site.url}${pathname === '/' ? '' : pathname}`;
  const ogImage = img(image ?? photos.darjeeling.src, 1200, 630);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content="en_IN" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  );
}
