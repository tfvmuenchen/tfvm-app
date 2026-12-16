import Image, { type ImageProps } from 'next/image'

type CmsImageProps = Readonly<
  Omit<ImageProps, 'src' | 'alt' | 'width' | 'height' | 'sizes' | 'fill'> & {
    src: string
    alt: string
    width: number
    height: number
    maxWidth?: number
    maxHeight?: number
  }
>

export function CmsImage({
  src,
  alt,
  width,
  height,
  maxWidth = 600,
  maxHeight = 420,
  style,
  ...rest
}: CmsImageProps) {
  const scale = width > height ? Math.min(1, maxWidth / width) : Math.min(1, maxHeight / height)
  const fitted = {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }

  return (
    <Image
      {...rest}
      src={src}
      alt={alt}
      width={fitted.width}
      height={fitted.height}
      style={{ ...style, width: `${fitted.width}px`, maxWidth: '100%', height: 'auto' }}
    />
  )
}
