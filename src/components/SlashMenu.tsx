import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BLOCK_META } from '../block-meta';
import type { BlockType } from '../types';

export interface SlashMenuHandle {
  /** returns true if the key was handled */
  handleKey: (e: React.KeyboardEvent) => boolean;
}

interface Props {
  anchor: { x: number; y: number };
  query: string;
  onSelect: (type: BlockType) => void;
  onClose: () => void;
}

export const SlashMenu = forwardRef<SlashMenuHandle, Props>(function SlashMenu(
  { anchor, query, onSelect, onClose },
  ref
) {
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BLOCK_META;
    return BLOCK_META.filter(
      (m) => m.title.toLowerCase().includes(q) || m.keywords.includes(q)
    );
  }, [query]);

  useEffect(() => setIndex(0), [query]);

  useEffect(() => {
    if (items.length === 0 && query.length > 8) onClose();
  }, [items.length, query, onClose]);

  useEffect(() => {
    const el = listRef.current?.querySelector('.menu-item.selected');
    el?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  useImperativeHandle(ref, () => ({
    handleKey(e: React.KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        setIndex((i) => Math.min(i + 1, items.length - 1));
        return true;
      }
      if (e.key === 'ArrowUp') {
        setIndex((i) => Math.max(i - 1, 0));
        return true;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        if (items[index]) onSelect(items[index].type);
        else onClose();
        return true;
      }
      if (e.key === 'Escape') {
        onClose();
        return true;
      }
      return false;
    },
  }), [items, index, onSelect, onClose]);

  // outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [onClose]);

  const maxH = 380;
  const top = anchor.y + maxH > window.innerHeight - 10 ? Math.max(10, anchor.y - maxH - 30) : anchor.y;
  const left = Math.min(anchor.x, window.innerWidth - 336);

  return createPortal(
    <div ref={popRef} className="popover slash-menu" style={{ left, top }}>
      <div className="menu" ref={listRef}>
        <div className="menu-heading">Basic blocks</div>
        {items.length === 0 && <div className="slash-empty">No results</div>}
        {items.map((m, i) => (
          <button
            key={m.type}
            className={`menu-item ${i === index ? 'selected' : ''}`}
            onMouseEnter={() => setIndex(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelect(m.type)}
          >
            <span className="slash-item-thumb">{m.thumb}</span>
            <span className="slash-item-body">
              <span className="slash-item-title">{m.title}</span>
              <span className="slash-item-desc">{m.desc}</span>
            </span>
          </button>
        ))}
      </div>
    </div>,
    document.body
  );
});
