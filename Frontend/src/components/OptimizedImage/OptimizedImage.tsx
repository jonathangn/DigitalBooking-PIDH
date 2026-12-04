import { useState, type ImgHTMLAttributes } from 'react';
import { responsiveImage, widthSrcSet } from '../../utils/image';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  src: string | null | undefined;
  /** Width in CSS pixels the image is displayed at; a 2x version is offered too. */
  displayWidth: number;
  /**
   * Optional `sizes` attribute: the slot width per breakpoint. When given, every resized
   * width is offered and the browser picks one; otherwise it gets a 1x/2x pair.
   */
  sizes?: string;
  priority?: boolean;
};

// <img> that loads a resized copy and falls back to the original URL on error.
function OptimizedImage({ src, displayWidth, sizes, priority = false, onError, ...rest }: Props) {
  const [failed, setFailed] = useState(false);
  const optimized = responsiveImage(src, displayWidth);
  const srcSet = sizes ? (widthSrcSet(src) ?? optimized.srcSet) : optimized.srcSet;
  const priorityProps = priority
    ? { loading: 'eager' as const, fetchpriority: 'high' }
    : { loading: 'lazy' as const };

  return (
    <img
      {...rest}
      {...priorityProps}
      src={failed ? (src ?? undefined) : optimized.src}
      srcSet={failed ? undefined : srcSet}
      sizes={failed || !sizes || !srcSet ? undefined : sizes}
      decoding="async"
      onError={(event) => {
        if (!failed) setFailed(true);
        onError?.(event);
      }}
    />
  );
}

export default OptimizedImage;
