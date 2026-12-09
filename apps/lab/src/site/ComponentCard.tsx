import { useId, type MouseEventHandler, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Card } from '@ringkits/ui/basic';
import type { DocSummary } from './docs-types';
import { SiteLink } from './SiteLink';
import { sitePath } from '../routes';
import { ComponentThumbnail } from './ComponentThumbnail';
import { previewPresentation } from './preview-presentation';

export function ComponentCard({
  page,
  distinguish = false,
  badges,
  onNavigate,
}: {
  page: DocSummary;
  distinguish?: boolean;
  badges?: ReactNode;
  onNavigate?: MouseEventHandler<HTMLAnchorElement>;
}) {
  const component = page.component!;
  const { layout } = previewPresentation(component.id);
  const titleId = useId();
  const descriptionId = useId();
  return (
    <Card
      className="docs-component-card p-0 shadow-none"
      data-component={component.id}
      data-collection={component.collection}
      data-layout={layout}
    >
      <SiteLink
        className="docs-component-link"
        href={sitePath(`docs/${page.slug}`)}
        onClick={onNavigate}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <span>
          <span id={titleId} className="docs-card-title">
            {page.title}
            {distinguish && <small>{component.layerName}</small>}
          </span>
          <span id={descriptionId} className="docs-card-description">
            {page.description}
          </span>
        </span>
        <ArrowRight aria-hidden="true" className="size-4" />
      </SiteLink>
      {badges && <div className="px-[var(--gallery-caption-padding-x)] pb-1">{badges}</div>}
      <ComponentThumbnail id={component.id} />
    </Card>
  );
}
