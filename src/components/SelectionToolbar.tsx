import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store';
import { BLOCK_META, COLOR_OPTIONS, TURN_INTO_TYPES } from '../block-meta';
import type { BlockType } from '../types';
import { ChevronDownIcon } from '../icons';
import { serializeRange } from '../editor-utils';

/** Floating formatting toolbar that appears over text selections inside blocks */
export function SelectionToolbar({ pageId }: { pageId: string }) {
  const [state, setState] = useState<{ x: number; y: number; blockId: string } | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [turnOpen, setTurnOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [linkValue, setLinkValue] = useState('');
  const savedRange = useRef<Range | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [, forceRender] = useState(0);

  const close = useCallback(() => {
    setState(null);
    setLinkOpen(false);
    setTurnOpen(false);
    setColorOpen(false);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onSelChange = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // don't dismiss while interacting with toolbar popovers
        if (linkOpen || turnOpen || colorOpen) return;
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
          setState(null);
          return;
        }
        const range = sel.getRangeAt(0);
        const container =
          range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
            ? (range.commonAncestorContainer as HTMLElement)
            : range.commonAncestorContainer.parentElement;
        const blockEl = container?.closest('[data-block-content]') as HTMLElement | null;
        if (!blockEl) {
          setState(null);
          return;
        }
        const rect = range.getBoundingClientRect();
        if (rect.width === 0) {
          setState(null);
          return;
        }
        savedRange.current = range.cloneRange();
        setState({
          x: Math.max(8, rect.left),
          y: Math.max(44, rect.top - 40),
          blockId: blockEl.dataset.blockId || '',
        });
      });
    };
    document.addEventListener('selectionchange', onSelChange);
    return () => {
      document.removeEventListener('selectionchange', onSelChange);
      cancelAnimationFrame(raf);
    };
  }, [linkOpen, turnOpen, colorOpen]);

  if (!state) return null;

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  const syncBlock = () => {
    const sel = window.getSelection();
    const node = sel?.anchorNode;
    const el = (node?.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node?.parentElement)
      ?.closest('[data-block-content]') as HTMLElement | null;
    if (el && el.dataset.blockId) {
      useStore.getState().updateBlock(pageId, el.dataset.blockId, { content: el.innerHTML });
    }
  };

  const exec = (command: string, value?: string) => {
    restoreSelection();
    document.execCommand('styleWithCSS', false, 'false');
    document.execCommand(command, false, value);
    syncBlock();
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) savedRange.current = sel.getRangeAt(0).cloneRange();
    forceRender((n) => n + 1);
  };

  const toggleInlineCode = () => {
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const ancestor =
      range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
        ? (range.commonAncestorContainer as HTMLElement)
        : range.commonAncestorContainer.parentElement;
    const codeEl = ancestor?.closest('code');
    if (codeEl) {
      // unwrap
      const parent = codeEl.parentNode!;
      while (codeEl.firstChild) parent.insertBefore(codeEl.firstChild, codeEl);
      parent.removeChild(codeEl);
    } else {
      const html = serializeRange(range.cloneContents());
      document.execCommand('insertHTML', false, `<code>${html}</code>`);
    }
    syncBlock();
  };

  const applyInlineColor = (key: string, bg: boolean) => {
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const html = serializeRange(range.cloneContents());
    if (key === 'default') {
      // strip span wrappers by inserting plain content
      document.execCommand('insertHTML', false, html.replace(/<\/?span[^>]*>/g, ''));
    } else {
      const cls = bg ? `tb-${key}` : `tc-${key}`;
      document.execCommand('insertHTML', false, `<span class="${cls}">${html}</span>`);
    }
    syncBlock();
    setColorOpen(false);
  };

  const applyLink = () => {
    if (!linkValue.trim()) return;
    const url = /^https?:\/\//i.test(linkValue) ? linkValue : `https://${linkValue}`;
    restoreSelection();
    document.execCommand('createLink', false, url);
    syncBlock();
    setLinkOpen(false);
    setLinkValue('');
    close();
  };

  const doTurnInto = (type: BlockType) => {
    useStore.getState().turnInto(pageId, state.blockId, type);
    close();
  };

  const isActive = (cmd: string) => {
    try {
      return document.queryCommandState(cmd);
    } catch {
      return false;
    }
  };

  const blockType = useStore.getState().pages[pageId]?.blocks.find((b) => b.id === state.blockId)?.type;
  const typeTitle = BLOCK_META.find((m) => m.type === blockType)?.title ?? 'Text';

  return createPortal(
    <div
      ref={toolbarRef}
      className="sel-toolbar"
      style={{ left: state.x, top: state.y }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <button className="sel-btn" style={{ fontSize: 13, gap: 4 }} onClick={() => { setTurnOpen((v) => !v); setColorOpen(false); setLinkOpen(false); }}>
        {typeTitle} <ChevronDownIcon size={11} />
      </button>
      <div className="sel-sep" />
      <button className={`sel-btn sel-b ${isActive('bold') ? 'active' : ''}`} title="Bold ⌘B" onClick={() => exec('bold')}>B</button>
      <button className={`sel-btn sel-i ${isActive('italic') ? 'active' : ''}`} title="Italic ⌘I" onClick={() => exec('italic')}>i</button>
      <button className={`sel-btn sel-u ${isActive('underline') ? 'active' : ''}`} title="Underline ⌘U" onClick={() => exec('underline')}>U</button>
      <button className={`sel-btn sel-s ${isActive('strikeThrough') ? 'active' : ''}`} title="Strikethrough" onClick={() => exec('strikeThrough')}>S</button>
      <button className="sel-btn sel-code-glyph" title="Code ⌘E" onClick={toggleInlineCode}>{'</>'}</button>
      <div className="sel-sep" />
      <button className="sel-btn" style={{ fontSize: 13 }} onClick={() => { setLinkOpen((v) => !v); setTurnOpen(false); setColorOpen(false); }}>
        🔗 Link
      </button>
      <button className="sel-btn" onClick={() => { setColorOpen((v) => !v); setTurnOpen(false); setLinkOpen(false); }}>
        <span className="color-letter" style={{ border: 'none', fontSize: 14 }}>A</span>
        <ChevronDownIcon size={11} />
      </button>

      {linkOpen && (
        <div className="popover link-input-pop" style={{ position: 'absolute', top: 34, left: 0 }} onMouseDown={(e) => e.stopPropagation()}>
          <input
            autoFocus
            placeholder="Paste link"
            value={linkValue}
            onMouseDown={(e) => e.stopPropagation()}
            onChange={(e) => setLinkValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') applyLink(); }}
          />
          <button className="link-apply" onClick={applyLink}>Apply</button>
        </div>
      )}

      {turnOpen && (
        <div className="popover" style={{ position: 'absolute', top: 34, left: 0 }}>
          <div className="menu" style={{ width: 200, maxHeight: 300, overflowY: 'auto' }}>
            <div className="menu-heading">Turn into</div>
            {TURN_INTO_TYPES.map((t) => {
              const meta = BLOCK_META.find((m) => m.type === t)!;
              return (
                <button key={t} className="menu-item" onClick={() => doTurnInto(t)}>
                  <span className="menu-icon" style={{ fontSize: 12 }}>{meta.thumb}</span>
                  {meta.title}
                  {blockType === t && <span className="menu-hint">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {colorOpen && (
        <div className="popover" style={{ position: 'absolute', top: 34, right: 0 }}>
          <div className="menu" style={{ width: 190, maxHeight: 320, overflowY: 'auto' }}>
            <div className="menu-heading">Color</div>
            {COLOR_OPTIONS.map((c) => (
              <button key={c.key} className="menu-item" onClick={() => applyInlineColor(c.key, false)}>
                <span className="menu-icon">
                  <span className="color-letter" style={{ color: c.key === 'default' ? 'var(--text)' : `var(--c-${c.key})` }}>A</span>
                </span>
                {c.name}
              </button>
            ))}
            <div className="menu-divider" />
            <div className="menu-heading">Background</div>
            {COLOR_OPTIONS.filter((c) => c.key !== 'default').map((c) => (
              <button key={c.key} className="menu-item" onClick={() => applyInlineColor(c.key, true)}>
                <span className="menu-icon">
                  <span className="color-letter" style={{ background: `var(--cb-${c.key})` }}>A</span>
                </span>
                {c.name} background
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
