import { optimizedImage, responsiveImage } from '../utils/image';

test('postimg photos are served resized by our nginx at the nearest width', () => {
  const url = 'https://i.postimg.cc/X7ZFxJ2B/hoteles.jpg';
  expect(optimizedImage(url, 440)).toBe('/img/440/X7ZFxJ2B/hoteles.jpg');
  expect(optimizedImage(url, 500)).toBe('/img/650/X7ZFxJ2B/hoteles.jpg');
  expect(optimizedImage(url, 5000)).toBe('/img/1200/X7ZFxJ2B/hoteles.jpg');
});

test('other hosts, local paths and empty sources are left alone', () => {
  expect(optimizedImage('https://example.com/a.jpg', 300)).toBe('https://example.com/a.jpg');
  expect(optimizedImage('/images/logo.png', 300)).toBe('/images/logo.png');
  expect(optimizedImage(undefined, 300)).toBeUndefined();
  expect(responsiveImage('/images/logo.png', 300)).toEqual({
    src: '/images/logo.png',
    srcSet: undefined,
  });
});

test('a 2x candidate is offered for high-density screens', () => {
  const { srcSet } = responsiveImage('https://i.postimg.cc/abc/x.jpg', 440);
  expect(srcSet).toBe('/img/440/abc/x.jpg 1x, /img/1200/abc/x.jpg 2x');
});
