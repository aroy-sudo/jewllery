import type { ImgHTMLAttributes } from 'react';

type JewelryImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
  src: string;
  alt: string;
};

function resolveImageSrc(src: string): string {
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) {
    return src;
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (cloudName) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/${src}`;
  }

  return src;
}

/**
 * Renders either a Cloudinary asset (URL or public ID) or an external placeholder URL safely.
 */
export function JewelryImage({ src, alt, ...props }: JewelryImageProps) {
  return <img src={resolveImageSrc(src)} alt={alt} {...props} />;
}
