import type { ReactNode } from 'react';
import { Badge, Breadcrumb, Button, Icon } from '@openedx/paragon';
import { Launch } from '@openedx/paragon/icons';
import ParagonProvider from './ParagonProvider';

export type BreadcrumbItem = { label: string; href?: string };

export type HeadingStat = {
  label: string;
  icon?: React.ComponentType;
  variant?: 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'danger' | 'light' | 'dark';
};

interface Props {
  /** Omit when the page body supplies its own h1 (e.g. a rendered README). */
  title?: ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  stats?: HeadingStat[];
  description?: ReactNode;
  /** An external link button shown next to the title. */
  action?: { href: string; label: string };
}

export default function PageHeading({ title, breadcrumbs, stats, description, action }: Props) {
  const links = breadcrumbs?.slice(0, -1).filter((item) => item.href) ?? [];
  const active = breadcrumbs?.[breadcrumbs.length - 1]?.label;

  return (
    <ParagonProvider>
      <header className="catalog-page-heading mb-4">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumb ariaLabel="Breadcrumb" links={links} activeLabel={active} className="mb-2" />
        )}
        <div className="d-flex flex-wrap align-items-center justify-content-between" style={{ gap: '0.75rem' }}>
          <div className="d-flex flex-wrap align-items-center" style={{ gap: '0.5rem' }}>
            {title && <h1 className="mb-0 text-break">{title}</h1>}
            {stats?.map((stat) => (
              <Badge
                key={stat.label}
                variant={stat.variant ?? 'primary'}
                className="d-inline-flex align-items-center catalog-stat-badge"
              >
                {stat.icon && <Icon src={stat.icon} size="xs" className="mr-1" />}
                {stat.label}
              </Badge>
            ))}
          </div>
          {action && (
            <Button
              as="a"
              href={action.href}
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="sm"
              iconAfter={Launch}
            >
              {action.label}
            </Button>
          )}
        </div>
        {description && <p className="lead text-gray-700 mt-3 mb-0 catalog-measure">{description}</p>}
      </header>
    </ParagonProvider>
  );
}
