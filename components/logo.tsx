/**
 * The DC Power logo, cut from the logo.jpeg artwork at exactly 2:1 (public/brand/logo-*.webp).
 * A plain <img> on purpose: it is tiny, fixed-size and identical on every page, so the image
 * optimizer would only add a round trip. Up to 88px wide it ships 2x and 3x files; anything wider
 * uses the 264px file, which the header already cached on 3x screens.
 */
export function Logo({
  height,
  lazy = false,
  className,
}: {
  height: number;
  lazy?: boolean;
  className?: string;
}) {
  const width = height * 2;
  const compact = width <= 88;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- fixed-size brand mark, see above
    <img
      src={compact ? '/brand/logo-176.webp' : '/brand/logo-264.webp'}
      srcSet={compact ? '/brand/logo-176.webp 2x, /brand/logo-264.webp 3x' : undefined}
      width={width}
      height={height}
      alt="DC Power Uganda"
      decoding="async"
      loading={lazy ? 'lazy' : undefined}
      className={className}
    />
  );
}
