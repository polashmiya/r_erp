import { useState, type ReactNode } from 'react';

export interface ItemImageProps {
  src: string | null;
  fallback: ReactNode;
  className?: string;
}

export function ItemImage({ src, fallback, className }: ItemImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || src === failedSrc) return fallback;
  const image = <img src={src} alt="" loading="lazy" onError={() => setFailedSrc(src)} />;
  return className ? <span className={className}>{image}</span> : image;
}
