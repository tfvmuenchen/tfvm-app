import parse, { attributesToProps, Element, type HTMLReactParserOptions } from 'html-react-parser'
import { CmsImage } from '@/components/image/CmsImage'
import { rewriteCmsHrefs } from '@/lib/paths'

const wholeNumber = /^\d+$/

function dimension(value: string | undefined): number | null {
  if (!value || !wholeNumber.test(value)) return null
  const number = Number(value)
  return number > 0 ? number : null
}

function isCmsMedia(src: string | undefined): src is string {
  return !!src && (src.startsWith('/storage/') || src.startsWith('/public/'))
}

const options: HTMLReactParserOptions = {
  replace(node) {
    if (!(node instanceof Element) || node.name !== 'img') return

    const { src, alt, width, height } = node.attribs
    const w = dimension(width)
    const h = dimension(height)
    if (!isCmsMedia(src) || w === null || h === null) return

    const props = attributesToProps(node.attribs)
    for (const key of ['src', 'alt', 'width', 'height']) delete props[key]

    return <CmsImage {...props} src={src} alt={alt ?? ''} width={w} height={h} />
  },
}

export function renderCmsHtml(html: string) {
  return parse(rewriteCmsHrefs(html), options)
}
