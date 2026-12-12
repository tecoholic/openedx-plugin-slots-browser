import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, SearchField } from '@openedx/paragon';
import { Extension, FilterAlt, Layers, Notifications } from '@openedx/paragon/icons';
import type { SearchItem } from '../../lib/search-index';

const TYPE_ICONS = {
  slot: Extension,
  'frontend-slot': Layers,
  filter: FilterAlt,
  event: Notifications,
};

function fuzzyMatch(query: string, text: string) {
  const queryLower = query.toLowerCase();
  const textLower = text.toLowerCase();
  let queryIdx = 0;
  for (let i = 0; i < textLower.length && queryIdx < queryLower.length; i++) {
    if (textLower[i] === queryLower[queryIdx]) {
      queryIdx++;
    }
  }
  return queryIdx === queryLower.length;
}

function score(item: SearchItem, query: string) {
  const queryLower = query.toLowerCase();
  const name = item.name.toLowerCase();
  let total = 0;

  if (name === queryLower) total += 1000;
  else if (name.includes(queryLower)) total += 500;
  else if (fuzzyMatch(query, item.name)) total += 300;

  if (item.description?.toLowerCase().includes(queryLower)) total += 100;
  else if (item.description && fuzzyMatch(query, item.description)) total += 50;

  if (item.category?.toLowerCase().includes(queryLower)) total += 25;

  return total;
}

function search(items: SearchItem[], query: string) {
  if (!query.trim()) return [];
  return items
    .filter((item) =>
      fuzzyMatch(query, `${item.name} ${item.description || ''} ${item.category || ''} ${item.filterType || ''}`),
    )
    .map((item) => ({ item, score: score(item, query) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(({ item }) => item);
}

export default function SiteSearch({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const results = useMemo(() => search(items, query), [items, query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const input = containerRef.current?.querySelector('input');
        input?.focus();
        input?.select();
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div className="catalog-search position-relative w-100" ref={containerRef}>
      <SearchField
        placeholder="Search plugins, filters, slots... (Ctrl+K)"
        value={query}
        onChange={(value: string) => {
          setQuery(value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClear={() => setQuery('')}
        onSubmit={() => {
          if (results[0]) window.location.href = results[0].url;
        }}
        inputProps={{ 'aria-label': 'Search the catalog' }}
      />
      {open && query.trim() && (
        <div className="catalog-search-results position-absolute w-100 mt-1">
          {results.length === 0 ? (
            <div className="bg-white border rounded shadow-sm px-3 py-2 small text-gray-700">No results found</div>
          ) : (
            <ul
              className="catalog-search-list list-unstyled bg-white border rounded shadow mb-0 py-1"
              aria-label="Search results"
            >
              {results.map((item) => (
                <li key={`${item.type}-${item.category ?? ''}-${item.id}`}>
                  <a href={item.url} className="dropdown-item d-flex align-items-start py-2" style={{ gap: '0.5rem' }}>
                    <Icon src={TYPE_ICONS[item.type]} size="sm" className="text-primary mt-1 flex-shrink-0" />
                    <span className="d-block" style={{ minWidth: 0 }}>
                      <span className="d-block font-weight-bold text-primary text-break">{item.name}</span>
                      {item.category && <span className="d-block x-small text-gray-700">{item.category}</span>}
                      {item.description && (
                        <span className="d-block x-small text-gray-500 text-wrap">
                          {item.description.slice(0, 80)}
                          {item.description.length > 80 ? '…' : ''}
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
