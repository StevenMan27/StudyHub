import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs md:text-sm">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight size={14} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="font-medium hover:underline"
                style={{ color: 'var(--text-secondary)' }}
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-bold" style={{ color: 'var(--text-primary)' }} aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
