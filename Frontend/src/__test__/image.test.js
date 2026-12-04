import { optimizedImage, responsiveImage, widthSrcSet } from '../utils/image';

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
  expect(srcSet).toBe('/img/440/abc/x.jpg 1x, /img/880/abc/x.jpg 2x');
});

test('width descriptors list every resized size for the sizes attribute', () => {
  expect(widthSrcSet('https://i.postimg.cc/abc/x.jpg')).toBe(
    '/img/220/abc/x.jpg 220w, /img/440/abc/x.jpg 440w, /img/650/abc/x.jpg 650w, /img/880/abc/x.jpg 880w, /img/1200/abc/x.jpg 1200w'
  );
  expect(widthSrcSet('/images/logo.png')).toBeUndefined();
});
