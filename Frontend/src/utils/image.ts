// Product and category photos come from the API as full-size JPGs on postimg (about
// 1200 px wide, 200-700 KB each). Our own nginx resizes them (see /img/ in nginx.conf)
// and caches the result, so the browser downloads them at the width they are shown at.
// Third-party image CDNs such as wsrv.nl refuse to fetch from postimg.
const RESIZABLE_HOST = 'i.postimg.cc';
// 880 covers the 2x version of 440 px cards on phones (DPR 1.75-2) without sending the original.
const WIDTHS = [220, 440, 650, 880, 1200] as const;

function pickWidth(width: number): number {
  return WIDTHS.find((w) => w >= width) ?? WIDTHS[WIDTHS.length - 1];
}

export function optimizedImage(url: string | null | undefined, width: number): string | undefined {
  if (!url) return undefined;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (parsed.hostname !== RESIZABLE_HOST) return url;
  return `/img/${pickWidth(width)}${parsed.pathname}`;
}

// src plus a 2x candidate for high-density screens.
export function responsiveImage(
  url: string | null | undefined,
  width: number
): { src: string | undefined; srcSet: string | undefined } {
  const src = optimizedImage(url, width);
  if (!src || src === url) return { src, srcSet: undefined };
  const large = optimizedImage(url, width * 2);
  return { src, srcSet: large === src ? undefined : `${src} 1x, ${large} 2x` };
}

// Every available width, so the browser can pick the smallest one that covers the
// slot described by `sizes` at the screen's pixel density (e.g. 371 px x 1.75 = 650).
export function widthSrcSet(url: string | null | undefined): string | undefined {
  const first = optimizedImage(url, WIDTHS[0]);
  if (!first || first === url) return undefined;
  return WIDTHS.map((w) => `${optimizedImage(url, w)} ${w}w`).join(', ');
}
