import Link from "next/link"

type MediaPreviewCardProps = Readonly<{
  href: string
  imageUrl: string
  alt: string
}>

export function MediaPreviewCard({ href, imageUrl, alt }: MediaPreviewCardProps) {
  return (
    <Link
      href={href}
      data-layout="media-preview-card"
      className="block overflow-clip md:rounded-sm"
    >
      {/* plain img avoids expanding next/image remotePatterns for third-party CDNs */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        width={720}
        height={480}
        loading="lazy"
        decoding="async"
        className="m-0 block aspect-3/2 w-full object-cover object-[50%_25%]"
      />
    </Link>
  )
}
