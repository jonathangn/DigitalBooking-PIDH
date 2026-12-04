import { optimizedImage, responsiveImage } from '../utils/image';

test('remote photos go through the image CDN as resized WebP with a fallback', () => {
  const url = 'https://i.postimg.cc/X7ZFxJ2B/hoteles.jpg';
  const out = new URL(optimizedImage(url, 440));
  expect(out.origin).toBe('https://wsrv.nl');
  expect(out.searchParams.get('url')).toBe(url);
  expect(out.searchParams.get('w')).toBe('440');
  expect(out.searchParams.get('output')).toBe('webp');
  expect(out.searchParams.get('default')).toBe(url);
});

test('local and empty sources are left alone', () => {
  expect(optimizedImage('/images/logo.png', 300)).toBe('/images/logo.png');
  expect(optimizedImage(undefined, 300)).toBeUndefined();
  expect(responsiveImage('/images/logo.png', 300)).toEqual({
    src: '/images/logo.png',
    srcSet: undefined,
  });
});

test('a 2x candidate is offered for high-density screens', () => {
  const { srcSet } = responsiveImage('https://example.com/a.jpg', 400);
  expect(srcSet).toMatch(/w=400.* 1x, .*w=800.* 2x$/);
});
