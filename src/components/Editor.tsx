import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore, newBlock } from '../store';
import type { Block, BlockType, Page } from '../types';
import { BlockRow } from './Block';
import { SlashMenu, SlashMenuHandle } from './SlashMenu';
import { SelectionToolbar } from './SelectionToolbar';
import { EmojiPicker } from './EmojiPicker';
import { CoverPicker } from './CoverPicker';
import { deleteTextRange, getCaretOffset, placeCaret } from '../editor-utils';
import { randomEmoji } from '../data/emojis';
import { randomCover } from '../data/covers';
import { ImageIcon } from '../icons';

interface SlashState {
  blockId: string;
  anchor: { x: number; y: number };
  startOffset: number; // text offset right after the '/' (0 when opened via + button)
  query: string;
}

export function Editor({ page }: { page: Page }) {
  const updatePage = useStore((s) => s.updatePage);
  const locked = page.locked;

  /* ------------------------------- slash menu ------------------------------- */
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [pendingSlash, setPendingSlash] = useState<string | null>(null);
  const slashRef = useRef<SlashMenuHandle>(null);

  const openSlash = useCallback((blockId: string, anchor: { x: number; y: number }, startOffset: number) => {
    setSlash({ blockId, anchor, startOffset, query: '' });
  }, []);

  const closeSlash = useCallback(() => setSlash(null), []);

  const onSlashInput = useCallback((el: HTMLElement) => {
    setSlash((s) => {
      if (!s) return s;
      const offset = getCaretOffset(el);
      const start = s.startOffset;
      if (offset < start) return null; // deleted the slash
      const query = (el.textContent || '').slice(start, offset);
      if (query.startsWith(' ') || query.length > 24) return null;
      return { ...s, query };
    });
  }, []);

  const applySlash = useCallback((type: BlockType) => {
    if (!slash) return;
    const store = useStore.getState();
    const { blockId, startOffset } = slash;
    const el = document.querySelector(`[data-block-content][data-block-id="${blockId}"]`) as HTMLElement | null;
    const blocks = store.pages[page.id]?.blocks ?? [];
    const index = blocks.findIndex((b) => b.id === blockId);
    if (index < 0) { setSlash(null); return; }

    let caretPos = 0;
    if (el) {
      if (startOffset > 0) {
        const cur = getCaretOffset(el);
        deleteTextRange(el, startOffset - 1, Math.max(cur, startOffset));
        caretPos = startOffset - 1;
      }
      store.updateBlock(page.id, blockId, { content: el.innerHTML });
    }

    if (type === 'divider') {
      store.turnInto(page.id, blockId, 'divider');
      const nb = newBlock({});
      store.insertBlocks(page.id, index + 1, [nb], { blockId: nb.id, pos: 'start' });
    } else if (type === 'table') {
      store.updateBlock(page.id, blockId, { rows: [['', ''], ['', ''], ['', '']], headerRow: true });
      store.turnInto(page.id, blockId, 'table');
    } else if (type === 'image') {
      store.turnInto(page.id, blockId, 'image');
    } else if (type === 'code') {
      store.updateBlock(page.id, blockId, { lang: 'JavaScript' });
      store.turnInto(page.id, blockId, 'code');
      store.setFocusRequest({ blockId, pos: 'start' });
    } else {
      store.turnInto(page.id, blockId, type);
      store.setFocusRequest({ blockId, pos: caretPos });
    }
    setSlash(null);
  }, [slash, page.id]);

  const handleSlashKey = useCallback((e: React.KeyboardEvent): boolean => {
    return slashRef.current?.handleKey(e) ?? false;
  }, []);

  /* ------------------------------- drag & drop ------------------------------- */
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ blockId: string; pos: 'above' | 'below' } | null>(null);

  const onDragStartRow = useCallback((blockId: string, e: React.DragEvent) => {
    setDraggingId(blockId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/block-id', blockId);
    const row = document.querySelector(`[data-block-row="${blockId}"]`) as HTMLElement | null;
    if (row) e.dataTransfer.setDragImage(row, 0, 12);
  }, []);

  const onDragOverRow = useCallback((blockId: string, e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes('text/block-id')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const pos = e.clientY < rect.top + rect.height / 2 ? 'above' : 'below';
    setDropTarget((cur) => (cur?.blockId === blockId && cur.pos === pos ? cur : { blockId, pos }));
  }, []);

  const onDropRow = useCallback((blockId: string, e: React.DragEvent) => {
    e.preventDefault();
    const dragId = e.dataTransfer.getData('text/block-id');
    setDropTarget(null);
    setDraggingId(null);
    if (!dragId || dragId === blockId) return;
    const store = useStore.getState();
    const blocks = store.pages[page.id]?.blocks ?? [];
    const targetIndex = blocks.findIndex((b) => b.id === blockId);
    if (targetIndex < 0) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const below = e.clientY >= rect.top + rect.height / 2;
    store.moveBlock(page.id, dragId, below ? targetIndex + 1 : targetIndex);
  }, [page.id]);

  const onDragEndRow = useCallback(() => {
    setDraggingId(null);
    setDropTarget(null);
  }, []);

  /* ------------------------------ page chrome ------------------------------ */
  const [iconPicker, setIconPicker] = useState<{ x: number; y: number } | null>(null);
  const [coverPicker, setCoverPicker] = useState<{ x: number; y: number } | null>(null);
  const [repositioning, setRepositioning] = useState(false);
  const repositionStart = useRef<{ y: number; coverY: number } | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  // title sync
  useEffect(() => {
    const el = titleRef.current;
    if (el && el.textContent !== page.title && document.activeElement !== el) {
      el.textContent = page.title;
    }
  }, [page.id, page.title]);

  // auto-focus the title on freshly created pages
  useEffect(() => {
    const isFresh =
      !page.title &&
      page.blocks.length === 1 &&
      page.blocks[0].type === 'text' &&
      !page.blocks[0].content;
    if (isFresh && !locked) {
      requestAnimationFrame(() => titleRef.current?.focus());
    }
  }, [page.id]);

  useEffect(() => {
    document.title = page.title || 'Untitled';
  }, [page.title]);

  const onTitleKeyDown = (e: React.KeyboardEvent) => {
    const store = useStore.getState();
    if (e.key === 'Enter') {
      e.preventDefault();
      const nb = newBlock({});
      store.insertBlocks(page.id, 0, [nb], { blockId: nb.id, pos: 'start' });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const first = store.pages[page.id]?.blocks[0];
      if (first) store.setFocusRequest({ blockId: first.id, pos: 'start' });
    }
  };

  const onCoverMouseDown = (e: React.MouseEvent) => {
    if (!repositioning) return;
    repositionStart.current = { y: e.clientY, coverY: page.coverY };
    const onMove = (ev: MouseEvent) => {
      if (!repositionStart.current) return;
      const dy = ev.clientY - repositionStart.current.y;
      const next = Math.max(0, Math.min(100, repositionStart.current.coverY - dy / 3));
      updatePage(page.id, { coverY: next });
    };
    const onUp = () => {
      repositionStart.current = null;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  /* ----------------------------- computed blocks ----------------------------- */

  const { rows, toggleHints } = useMemo(() => {
    const blocks = page.blocks;
    const rows: {
      block: Block; index: number; number: number | null; hidden: boolean;
      prevId: string | null; nextId: string | null; prevType: string | null; prevContent: string;
    }[] = [];
    const collapsedStack: number[] = [];
    const toggleHints = new Set<string>(); // toggle ids needing "empty" hint

    blocks.forEach((b, i) => {
      while (collapsedStack.length && b.indent <= collapsedStack[collapsedStack.length - 1]) collapsedStack.pop();
      const hidden = collapsedStack.length > 0;
      if (b.type === 'toggle' && b.collapsed) collapsedStack.push(b.indent);

      // numbered list numbering
      let number: number | null = null;
      if (b.type === 'numbered') {
        number = 1;
        for (let j = i - 1; j >= 0; j--) {
          const pb = blocks[j];
          if (pb.indent > b.indent) continue;
          if (pb.indent < b.indent || pb.type !== 'numbered') break;
          number++;
        }
      }
      rows.push({ block: b, index: i, number, hidden, prevId: null, nextId: null, prevType: null, prevContent: '' });
    });

    // expanded toggles with no children get a hint row
    blocks.forEach((b, i) => {
      if (b.type === 'toggle' && !b.collapsed) {
        const next = blocks[i + 1];
        if (!next || next.indent <= b.indent) toggleHints.add(b.id);
      }
    });

    // prev/next among visible rows
    const visible = rows.filter((r) => !r.hidden);
    visible.forEach((r, vi) => {
      r.prevId = vi > 0 ? visible[vi - 1].block.id : null;
      r.nextId = vi < visible.length - 1 ? visible[vi + 1].block.id : null;
      const prev = vi > 0 ? visible[vi - 1].block : null;
      r.prevType = prev?.type ?? null;
      r.prevContent = prev?.content ?? '';
    });

    return { rows, toggleHints };
  }, [page.blocks]);

  const addToggleChild = (toggle: Block, index: number) => {
    const store = useStore.getState();
    const nb = newBlock({ indent: toggle.indent + 1 });
    store.insertBlocks(page.id, index + 1, [nb], { blockId: nb.id, pos: 'start' });
  };

  const clickBottom = () => {
    if (locked) return;
    const store = useStore.getState();
    const blocks = store.pages[page.id]?.blocks ?? [];
    const last = blocks[blocks.length - 1];
    if (last && last.type === 'text' && !last.content) {
      store.setFocusRequest({ blockId: last.id, pos: 'end' });
    } else {
      const nb = newBlock({});
      store.insertBlocks(page.id, blocks.length, [nb], { blockId: nb.id, pos: 'start' });
    }
  };

  const contentClasses = [
    'page-content',
    page.fullWidth ? 'full-width' : '',
    page.smallText ? 'small-text' : '',
    page.font !== 'default' ? `font-${page.font}` : '',
  ].filter(Boolean).join(' ');

  return (
    <div className="page-scroll" key={page.id}>
      {page.cover && (
        <div
          className={`page-cover ${repositioning ? 'repositioning' : ''}`}
          style={{ background: page.cover, backgroundSize: 'cover', backgroundPositionY: `${page.coverY}%` }}
          onMouseDown={onCoverMouseDown}
        >
          {repositioning && <div className="reposition-hint">Drag to reposition · click Save when done</div>}
          {!locked && (
            <div className="cover-actions">
              {repositioning ? (
                <button className="cover-btn" onClick={() => setRepositioning(false)}>Save position</button>
              ) : (
                <>
                  <button className="cover-btn" onClick={(e) => setCoverPicker({ x: e.clientX - 200, y: e.clientY + 8 })}>
                    Change cover
                  </button>
                  <button className="cover-btn" onClick={() => setRepositioning(true)}>Reposition</button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className="page-body">
        <div className={contentClasses}>
          <div className={`page-header ${page.cover ? '' : 'no-cover'}`}>
            {page.icon && (
              <div
                className={`page-icon ${page.cover ? 'over-cover' : ''}`}
                onClick={(e) => {
                  if (locked) return;
                  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  setIconPicker({ x: r.left, y: r.bottom + 8 });
                }}
              >
                {page.icon}
              </div>
            )}
            {!locked && (
              <div className="page-hover-controls">
                {!page.icon && (
                  <button className="hover-control" onClick={() => updatePage(page.id, { icon: randomEmoji() })}>
                    <span style={{ fontSize: 16 }}>☺</span> Add icon
                  </button>
                )}
                {!page.cover && (
                  <button className="hover-control" onClick={() => updatePage(page.id, { cover: randomCover(), coverY: 50 })}>
                    <ImageIcon size={16} /> Add cover
                  </button>
                )}
              </div>
            )}
            <div
              ref={titleRef}
              className="page-title"
              contentEditable={!locked}
              suppressContentEditableWarning
              spellCheck
              data-placeholder="New page"
              onInput={(e) => updatePage(page.id, { title: (e.currentTarget.textContent || '').replace(/\n/g, ' ') })}
              onKeyDown={onTitleKeyDown}
              onPaste={(e) => {
                e.preventDefault();
                document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\n/g, ' '));
              }}
            />
          </div>

          <div className="page-blocks">
            {rows.map((r) => {
              if (r.hidden) return null;
              return (
                <div key={r.block.id}>
                  <BlockRow
                    pageId={page.id}
                    block={r.block}
                    index={r.index}
                    number={r.number}
                    locked={locked}
                    prevId={r.prevId}
                    nextId={r.nextId}
                    prevType={r.prevType}
                    prevContent={r.prevContent}
                    dropPos={dropTarget?.blockId === r.block.id ? dropTarget.pos : null}
                    dragging={draggingId === r.block.id}
                    slashActive={slash?.blockId === r.block.id}
                    handleSlashKey={handleSlashKey}
                    onSlashOpen={openSlash}
                    onSlashInput={onSlashInput}
                    onPlusInsert={setPendingSlash}
                    pendingSlash={pendingSlash}
                    clearPendingSlash={() => setPendingSlash(null)}
                    onDragStartRow={onDragStartRow}
                    onDragOverRow={onDragOverRow}
                    onDropRow={onDropRow}
                    onDragEndRow={onDragEndRow}
                  />
                  {toggleHints.has(r.block.id) && (
                    <div
                      className="toggle-empty-hint"
                      style={{ marginLeft: (r.block.indent + 1) * 24 + 2 }}
                      onClick={() => addToggleChild(r.block, r.index)}
                    >
                      Empty toggle. Click or drop blocks inside.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="page-bottom-pad" onClick={clickBottom} />
      </div>

      {slash && (
        <SlashMenu
          ref={slashRef}
          anchor={slash.anchor}
          query={slash.query}
          onSelect={applySlash}
          onClose={closeSlash}
        />
      )}

      <SelectionToolbar pageId={page.id} />

      {iconPicker && (
        <EmojiPicker
          anchor={iconPicker}
          onClose={() => setIconPicker(null)}
          onSelect={(emoji) => updatePage(page.id, { icon: emoji })}
          onRemove={() => updatePage(page.id, { icon: null })}
        />
      )}
      {coverPicker && (
        <CoverPicker
          anchor={coverPicker}
          onClose={() => setCoverPicker(null)}
          onSelect={(cover) => updatePage(page.id, { cover })}
          onRemove={() => updatePage(page.id, { cover: null })}
        />
      )}
    </div>
  );
}
