import { useState, type ReactNode } from 'react';

export function ItemImage({
  src,
  fallback,
  className,
}: {
  src: string | null;
  fallback: ReactNode;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || src === failedSrc) return fallback;
  const image = <img src={src} alt="" loading="lazy" onError={() => setFailedSrc(src)} />;
  return className ? <span className={className}>{image}</span> : image;
}
