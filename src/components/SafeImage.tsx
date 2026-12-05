import { useEffect, useState, type ImgHTMLAttributes } from "react";

export const FALLBACK_IMAGE = "/images/fallback-hotel.svg";

type SafeImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src?: string | null;
  fallback?: string;
  /** Display width in CSS pixels. Unsplash photos are then downloaded at that size (and 2x for sharp screens). */
  size?: number;
};

/** Unsplash serves any size on request; ask for what the layout needs instead of the full original. */
export const sizedUrl = (url: string, width: number) => {
  if (!/^https:\/\/images\.unsplash\.com\//.test(url)) return url;
  const u = new URL(url);
  u.searchParams.set("w", String(width));
  u.searchParams.set("q", "75");
  u.searchParams.set("auto", "format");
  u.searchParams.set("fit", "crop");
  return u.toString();
};

/** An <img> that shows the fallback photo when `src` is empty or fails to load. */
const SafeImage = ({ src, fallback = FALLBACK_IMAGE, alt = "", loading = "lazy", size, ...props }: SafeImageProps) => {
  const [current, setCurrent] = useState(src || fallback);

  useEffect(() => setCurrent(src || fallback), [src, fallback]);

  return (
    <img
      {...props}
      src={size ? sizedUrl(current, size) : current}
      srcSet={size && current !== fallback ? `${sizedUrl(current, size)} 1x, ${sizedUrl(current, size * 2)} 2x` : undefined}
      alt={alt}
      loading={loading}
      onError={() => {
        if (current !== fallback) setCurrent(fallback);
      }}
    />
  );
};

export default SafeImage;
