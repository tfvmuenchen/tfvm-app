import parse, {
  attributesToProps,
  domToReact,
  Element,
  type DOMNode,
  type HTMLReactParserOptions,
} from 'html-react-parser'
import { CmsImage } from '@/components/image/CmsImage'
import { PreviewLink } from '@/components/preview/PreviewLink'
import { rewriteCmsHrefs } from '@/lib/paths'

const wholeNumber = /^\d+$/
const pdfHref = /\.pdf(?:[?#]|$)/i
const imageHref = /\.(?:jpe?g|png|gif|webp|avif)(?:[?#]|$)/i

function dimension(value: string | undefined): number | null {
  if (!value || !wholeNumber.test(value)) {
    return null
  }
  const number = Number(value)
  return number > 0 ? number : null
}

function isCmsMedia(src: string | undefined): src is string {
  return !!src && (src.startsWith('/storage/') || src.startsWith('/public/'))
}

function previewKind(href: string | undefined): 'pdf' | 'image' | null {
  if (!href) {
    return null
  }
  if (pdfHref.test(href)) {
    return 'pdf'
  }
  if (isCmsMedia(href) && imageHref.test(href)) {
    return 'image'
  }
  return null
}

const options: HTMLReactParserOptions = {
  replace(node) {
    if (!(node instanceof Element)) {
      return
    }

    if (node.name === 'a') {
      const { href } = node.attribs
      const kind = previewKind(href)
      if (!href || !kind) {
        return
      }

      const props = attributesToProps(node.attribs)
      delete props.href

      return (
        <PreviewLink {...props} href={href} kind={kind}>
          {domToReact(node.children as DOMNode[], options)}
        </PreviewLink>
      )
    }

    if (node.name !== 'img') {
      return
    }

    const { src, alt, width, height } = node.attribs
    const w = dimension(width)
    const h = dimension(height)
    if (!isCmsMedia(src) || w === null || h === null) {
      return
    }

    const props = attributesToProps(node.attribs)
    for (const key of ['src', 'alt', 'width', 'height']) {
      delete props[key]
    }

    return <CmsImage {...props} src={src} alt={alt ?? ''} width={w} height={h} />
  },
}

export function renderCmsHtml(html: string) {
  return parse(rewriteCmsHrefs(html), options)
}
