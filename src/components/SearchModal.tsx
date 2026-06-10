import { useEffect, useMemo, useRef, useState } from 'react';
import { breadcrumbsFor, newBlock, relativeTime, useStore } from '../store';
import { stripHtml } from '../editor-utils';
import { PageIcon, PlusIcon, SearchIcon } from '../icons';

export function SearchModal() {
  const open = useStore((s) => s.searchOpen);
  const setOpen = useStore((s) => s.setSearchOpen);
  const pages = useStore((s) => s.pages);
  const userName = useStore((s) => s.userName);
  const openPage = useStore((s) => s.openPage);
  const createPage = useStore((s) => s.createPage);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIndex(0);
    }
  }, [open]);

  const results = useMemo(() => {
    const all = Object.values(pages).filter((p) => !p.inTrash);
    const q = query.trim().toLowerCase();
    if (!q) {
      return all.sort((a, b) => (b.lastVisited || b.updatedAt) - (a.lastVisited || a.updatedAt)).slice(0, 8);
    }
    return all
      .map((p) => {
        const title = (p.title || 'Untitled').toLowerCase();
        const body = p.blocks.map((b) => stripHtml(b.content)).join(' ').toLowerCase();
        let score = 0;
        if (title.startsWith(q)) score = 3;
        else if (title.includes(q)) score = 2;
        else if (body.includes(q)) score = 1;
        return { p, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || b.p.updatedAt - a.p.updatedAt)
      .map((r) => r.p)
      .slice(0, 12);
  }, [pages, query]);

  const showCreate = query.trim().length > 0;
  const total = results.length + (showCreate ? 1 : 0);

  useEffect(() => setIndex(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector('.search-result.selected')?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  if (!open) return null;

  const choose = (i: number) => {
    if (i < results.length) {
      openPage(results[i].id);
    } else if (showCreate) {
      const id = createPage({ title: query.trim(), blocks: [newBlock()] });
      openPage(id);
    }
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, total - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(index);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="search-modal">
        <div className="search-input-row">
          <SearchIcon size={19} />
          <input
            autoFocus
            placeholder={`Search in ${userName}'s Notion…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>
        <div className="search-results" ref={listRef}>
          {!query && <div className="menu-heading" style={{ padding: '4px 10px' }}>Recent</div>}
          {query && results.length > 0 && <div className="menu-heading" style={{ padding: '4px 10px' }}>Best matches</div>}
          {results.map((p, i) => {
            const path = breadcrumbsFor(pages, p.id).slice(0, -1).map((c) => c.title || 'Untitled').join(' / ');
            return (
              <div
                key={p.id}
                className={`search-result ${i === index ? 'selected' : ''}`}
                onMouseEnter={() => setIndex(i)}
                onClick={() => choose(i)}
              >
                <span className="sr-icon">{p.icon ?? <PageIcon size={16} style={{ display: 'inline-block' }} />}</span>
                <span className="sr-body">
                  <div className="sr-title">{p.title || 'Untitled'}</div>
                  {path && <div className="sr-path">{path}</div>}
                </span>
                <span className="sr-time">{relativeTime(p.lastVisited || p.updatedAt)}</span>
              </div>
            );
          })}
          {showCreate && (
            <div
              className={`search-result ${index === results.length ? 'selected' : ''}`}
              onMouseEnter={() => setIndex(results.length)}
              onClick={() => choose(results.length)}
            >
              <span className="sr-icon"><PlusIcon size={15} style={{ display: 'inline-block' }} /></span>
              <span className="sr-body">
                <div className="sr-title">Create new page: "{query.trim()}"</div>
              </span>
            </div>
          )}
          {query && results.length === 0 && !showCreate && <div className="search-empty">No results</div>}
        </div>
        <div className="search-footer">
          <span><kbd>↑</kbd> <kbd>↓</kbd> Select</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>esc</kbd> Dismiss</span>
        </div>
      </div>
    </div>
  );
}
