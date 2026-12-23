"use client";

import { PackageSearch } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * A catalogue product's photograph, wherever one is shown.
 *
 * Product pictures come out of the catalogue import as paths the web app serves
 * itself (`/catalogue/1206.100.jpg`), but a product added inside the CRM can
 * carry any URL a colleague pasted, and 162 of the 741 imported listings have no
 * photograph at all. So three cases have to look deliberate rather than broken:
 * no picture, a picture that fails to load, and a picture that is still loading.
 * All three fall back to the same placeholder icon, which is why every place
 * that shows a product goes through this component instead of a bare `img`.
 *
 * Plain `img`, not `next/image`: the catalogue is 907 files served statically
 * and a dozen thumbnails are on screen at once, so the optimiser would add a
 * round trip per thumbnail for pictures that are already small.
 */
export function ProductImage({
  src,
  alt = "",
  className = "",
  imageClassName = "",
  fallbackClassName = "h-5 w-5 text-[#9fb3c8]",
}: {
  /** The product's first image, or null when it has none. */
  src?: string | null;
  alt?: string;
  /** Classes for the frame: give it a size. */
  className?: string;
  imageClassName?: string;
  fallbackClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  // The same frame is reused as the user scrolls or edits the picture, so a
  // failure must not stick to the next product shown in it.
  useEffect(() => setFailed(false), [src]);

  const usable = typeof src === "string" && src.trim().length > 0 && !failed;

  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-md border border-[#e7edf3] bg-[#f7f9fb] ${className}`}
    >
      {usable ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          alt={alt}
          className={`h-full w-full object-contain ${imageClassName}`}
          loading="lazy"
          onError={() => setFailed(true)}
          src={src as string}
        />
      ) : (
        <PackageSearch aria-hidden className={fallbackClassName} />
      )}
    </span>
  );
}

/** The picture to show for a catalogue number: its own, else its product's. */
export function variantImage(
  variant: { images?: string[] | null } | null | undefined,
  product: { images?: string[] | null } | null | undefined,
): string | null {
  return variant?.images?.[0] ?? product?.images?.[0] ?? null;
}
