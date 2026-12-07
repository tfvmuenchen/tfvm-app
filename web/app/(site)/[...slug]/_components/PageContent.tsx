import { CmsPage } from '@/types/page';
import { use } from 'react';
import { renderCmsHtml } from '@/lib/cmsHtml'
import { Card } from '@/components/layout/card/Card';

type PageContentProps = Readonly<{
  promise: Promise<{ data: CmsPage }>;
}>;


export function PageContent({ promise }: PageContentProps) {
  const page = use(promise).data;
  return page.content_html ? (
    <Card>
      <article>
        <div>{renderCmsHtml(page.content_html)}</div>
      </article>
    </Card>
  ) : null;
}
