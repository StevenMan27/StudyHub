import { useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, HelpCircle, Download } from 'lucide-react';
import Fuse from 'fuse.js';
import { useTranslation } from 'react-i18next';
import type { SearchIndexItem } from '../../types';
import { resolveStaticUrl } from '../../utils/baseUrl';

let cachedItems: SearchIndexItem[] | null = null;
let cachedFetchPromise: Promise<SearchIndexItem[]> | null = null;

async function ensureSearchIndex(): Promise<SearchIndexItem[]> {
  if (cachedItems) return cachedItems;
  if (!cachedFetchPromise) {
    cachedFetchPromise = fetch(resolveStaticUrl('search-index.json'))
      .then((res) => (res.ok ? res.json() : []))
      .then((data: SearchIndexItem[]) => {
        cachedItems = Array.isArray(data) ? data : [];
        return cachedItems;
      })
      .catch(() => []);
  }
  return cachedFetchPromise;
}

export function CssSearchBar({
  wide = false,
  expandedDefault = false,
  className = '',
}: {
  wide?: boolean;
  expandedDefault?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchIndexItem[]>(cachedItems ?? []);
  const [isLoading, setIsLoading] = useState(false);

  const fuse = useMemo(
    () =>
      new Fuse(items, {
        keys: [
          { name: 'title', weight: 0.48 },
          { name: 'courseAcronym', weight: 0.24 },
          { name: 'subtitle', weight: 0.16 },
          { name: 'keywords', weight: 0.12 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [items],
  );

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return items.slice(0, 6);
    return fuse.search(trimmed, { limit: 10 }).map((entry) => entry.item);
  }, [query, items, fuse]);

  const handleFocus = () => {
    if (items.length > 0 || isLoading) return;
    setIsLoading(true);
    ensureSearchIndex()
      .then((loaded) => setItems(loaded))
      .finally(() => setIsLoading(false));
  };

  const handleSelect = (route: string) => {
    inputRef.current?.blur();
    navigate(route);
  };

  const iconFor = (kind: SearchIndexItem['kind']) => {
    if (kind === 'quiz') return <HelpCircle size={15} aria-hidden="true" />;
    if (kind === 'download') return <Download size={15} aria-hidden="true" />;
    return <BookOpen size={15} aria-hidden="true" />;
  };

  return (
    <div
      className={`css-search-slot ${wide ? 'css-search-slot--wide' : ''} ${className}`}
      role="search"
    >
      <div className={`css-search ${expandedDefault ? 'css-search--expanded-default' : ''}`}>
        <label
          htmlFor={inputId}
          className="css-search__trigger"
        >
          <span className="sr-only">{t('search.label')}</span>
          <Search size={17} aria-hidden="true" />
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={query}
          onFocus={handleFocus}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search.placeholder')}
          className="css-search__input"
          autoComplete="off"
        />
        <div className="css-search__results" role="region" aria-live="polite" aria-label="Hasil pencarian">
          <div className="border-b px-4 py-2.5 text-xs font-semibold" style={{ borderColor: 'var(--border-divider)', color: 'var(--text-secondary)' }}>
            {isLoading
              ? t('search.loading')
              : query.trim()
                ? `${results.length} hasil ditemukan`
                : 'Akses Cepat Materi & Kuis'}
          </div>

          {!isLoading && results.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t('search.empty')}
            </div>
          ) : (
            <ul className="divide-y p-1.5" style={{ borderColor: 'var(--border-divider)' }}>
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(item.route)}
                    className="flex min-h-[48px] w-full items-start gap-3 rounded-xl px-3 py-2.5 text-start transition-colors hover:opacity-95"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span
                      className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: 'var(--accent-soft-bg)', color: 'var(--accent-soft-fg)' }}
                    >
                      {iconFor(item.kind)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{item.title}</span>
                      <span className="block truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {item.courseAcronym}
                        {item.weekNumber ? ` · Week ${item.weekNumber}` : ''}
                        {' · '}
                        {item.subtitle}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t px-4 py-2 text-[11px]" style={{ borderColor: 'var(--border-divider)', color: 'var(--text-secondary)' }}>
            {t('search.hint')}
          </div>
        </div>
      </div>
    </div>
  );
}
