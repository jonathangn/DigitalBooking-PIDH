// Product and category photos come from the API as full-size JPGs (about 1200 px wide,
// 200-700 KB each) hosted on postimg. They are routed through wsrv.nl, an open-source
// image CDN, which resizes them to the size they are shown at and converts them to WebP.
// If the CDN cannot fetch an image, `default` makes it redirect to the original URL.
const IMAGE_CDN = 'https://wsrv.nl/';

export function optimizedImage(url: string | null | undefined, width: number): string | undefined {
  if (!url) return undefined;
  if (!/^https?:\/\//i.test(url)) return url;
  const params = new URLSearchParams({
    url,
    w: String(Math.round(width)),
    output: 'webp',
    q: '75',
    default: url,
  });
  return `${IMAGE_CDN}?${params.toString()}`;
}

// src plus a 2x candidate for high-density screens.
export function responsiveImage(
  url: string | null | undefined,
  width: number
): { src: string | undefined; srcSet: string | undefined } {
  const src = optimizedImage(url, width);
  if (!src || src === url) return { src, srcSet: undefined };
  return { src, srcSet: `${src} 1x, ${optimizedImage(url, width * 2)} 2x` };
}
