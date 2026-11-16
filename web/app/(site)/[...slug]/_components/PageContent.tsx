import { CmsPage } from '@/types/page';
import { use } from 'react';
import parse from 'html-react-parser'
import { rewriteCmsHrefs } from '@/lib/paths'

type PageContentProps = Readonly<{
  promise: Promise<{ data: CmsPage }>;
}>;


export function PageContent({ promise }: PageContentProps) {
  const page = use(promise).data;
  console.log('page', page);
  return (
    <article>
      <h2>{parse(rewriteCmsHrefs(page.meta_title ?? ''))}</h2>
      <div>{parse(rewriteCmsHrefs(page.content_html ?? ''))}</div>
    </article>
  );
}
