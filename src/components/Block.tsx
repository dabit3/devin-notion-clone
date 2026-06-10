import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Block } from '../types';
import { useStore, uid, newBlock } from '../store';
import {
  caretAtEnd, caretAtStart, caretOnFirstLine, caretOnLastLine, deleteTextRange,
  escapeHtml, getCaretOffset, getCaretRect, isUrl, placeCaret, splitAtCaret, stripHtml, textLen,
} from '../editor-utils';
import { ChevronRightIcon, DragIcon, ImageIcon, PlusIcon } from '../icons';
import { HandleMenu } from './HandleMenu';
import { EmojiPicker } from './EmojiPicker';
import { CODE_LANGS } from '../block-meta';
import { toast } from './Toast';

const LIST_TYPES = ['todo', 'bullet', 'numbered', 'toggle'];
const TEXTUAL = ['text', 'h1', 'h2', 'h3', 'todo', 'bullet', 'numbered', 'toggle', 'quote', 'callout'];

export interface BlockRowProps {
  pageId: string;
  block: Block;
  index: number;
  number: number | null;
  locked: boolean;
  prevId: string | null;
  nextId: string | null;
  prevType: string | null;
  prevContent: string;
  dropPos: 'above' | 'below' | null;
  dragging: boolean;
  slashActive: boolean;
  handleSlashKey: (e: React.KeyboardEvent) => boolean;
  onSlashOpen: (blockId: string, anchor: { x: number; y: number }, startOffset: number) => void;
  onSlashInput: (el: HTMLElement) => void;
  onPlusInsert: (newBlockId: string) => void;
  pendingSlash: string | null;
  clearPendingSlash: () => void;
  onDragStartRow: (blockId: string, e: React.DragEvent) => void;
  onDragOverRow: (blockId: string, e: React.DragEvent) => void;
  onDropRow: (blockId: string, e: React.DragEvent) => void;
  onDragEndRow: () => void;
}

const PLACEHOLDERS: Record<string, string> = {
  h1: 'Heading 1',
  h2: 'Heading 2',
  h3: 'Heading 3',
  todo: 'To-do',
  bullet: 'List',
  numbered: 'List',
  toggle: 'Toggle',
  quote: 'Empty quote',
  callout: 'Type something…',
  text: "Write, press '/' for commands…",
};

export const BlockRow = memo(function BlockRow(props: BlockRowProps) {
  const {
    pageId, block, index, number, locked, prevId, nextId, prevType, prevContent,
    dropPos, dragging, slashActive, handleSlashKey, onSlashOpen, onSlashInput,
    pendingSlash, clearPendingSlash, onDragStartRow, onDragOverRow, onDropRow, onDragEndRow,
  } = props;

  const ref = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [menuAnchor, setMenuAnchor] = useState<{ x: number; y: number } | null>(null);
  const [calloutPicker, setCalloutPicker] = useState<{ x: number; y: number } | null>(null);

  const store = useStore.getState;

  /* ---- contentEditable sync (avoid cursor jumps) ---- */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.innerHTML !== block.content && document.activeElement !== el) {
      el.innerHTML = block.content;
    }
  });

  /* ---- focus requests ---- */
  const focusReq = useStore((s) => (s.focusRequest?.blockId === block.id ? s.focusRequest : null));
  useLayoutEffect(() => {
    if (!focusReq) return;
    const el = ref.current;
    if (!el) return;
    if (el.innerHTML !== block.content) el.innerHTML = block.content;
    placeCaret(el, focusReq.pos);
    store().setFocusRequest(null);
    if (pendingSlash === block.id) {
      clearPendingSlash();
      requestAnimationFrame(() => {
        const rect = getCaretRect() ?? el.getBoundingClientRect();
        onSlashOpen(block.id, { x: rect.left, y: rect.bottom + 4 }, 0);
      });
    }
  }, [focusReq]);

  const sync = () => {
    const el = ref.current;
    if (!el) return;
    if (el.innerHTML === '<br>' || el.innerHTML === '<div><br></div>') el.innerHTML = '';
    store().updateBlock(pageId, block.id, { content: el.innerHTML });
  };

  /* ------------------------------- key handling ------------------------------- */

  const onKeyDown = (e: React.KeyboardEvent) => {
    const el = ref.current!;
    const mod = e.metaKey || e.ctrlKey;

    if (slashActive && handleSlashKey(e)) {
      e.preventDefault();
      return;
    }

    // turn-into shortcuts ⌘⌥0-7
    if (mod && e.altKey && /^[0-7]$/.test(e.key)) {
      const map = ['text', 'h1', 'h2', 'h3', 'todo', 'bullet', 'numbered', 'toggle'] as const;
      store().turnInto(pageId, block.id, map[Number(e.key)]);
      e.preventDefault();
      return;
    }

    if (mod && e.key === 'Enter' && block.type === 'todo') {
      store().updateBlock(pageId, block.id, { checked: !block.checked });
      e.preventDefault();
      return;
    }
    if (mod && e.key === 'Enter' && block.type === 'toggle') {
      store().updateBlock(pageId, block.id, { collapsed: !block.collapsed });
      e.preventDefault();
      return;
    }

    // inline code ⌘E
    if (mod && !e.shiftKey && e.key === 'e') {
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) {
        const range = sel.getRangeAt(0);
        const div = document.createElement('div');
        div.appendChild(range.cloneContents());
        document.execCommand('insertHTML', false, `<code>${div.innerHTML}</code>`);
        sync();
      }
      e.preventDefault();
      return;
    }
    // strikethrough ⌘⇧S
    if (mod && e.shiftKey && e.key.toLowerCase() === 's') {
      document.execCommand('strikeThrough');
      sync();
      e.preventDefault();
      return;
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sync();
      const [before, after] = splitAtCaret(el);
      const atEnd = caretAtEnd(el);
      const empty = textLen(el) === 0;

      // empty list item → turn into text (outdent behavior)
      if (LIST_TYPES.includes(block.type) && empty) {
        if (block.indent > 0) store().updateBlock(pageId, block.id, { indent: block.indent - 1 });
        else store().turnInto(pageId, block.id, 'text');
        return;
      }

      let newType: Block['type'] = 'text';
      let newIndent = block.indent;
      if (LIST_TYPES.includes(block.type)) newType = block.type;
      else if (!atEnd && TEXTUAL.includes(block.type)) newType = block.type;
      // expanded toggle: Enter creates a child block
      if (block.type === 'toggle' && !block.collapsed && atEnd) {
        newType = 'text';
        newIndent = block.indent + 1;
      }

      el.innerHTML = before; // keep DOM in sync so blur doesn't write back stale content
      store().updateBlock(pageId, block.id, { content: before });
      const nb = newBlock({ type: newType, content: after, indent: newIndent, checked: newType === 'todo' ? false : undefined });
      store().insertBlocks(pageId, index + 1, [nb], { blockId: nb.id, pos: 'start' });
      return;
    }

    if (e.key === 'Backspace') {
      const empty = textLen(el) === 0;
      if (!caretAtStart(el) && !empty) return;
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) return;
      e.preventDefault();

      // formatted block → convert to text first
      if (block.type !== 'text') {
        store().turnInto(pageId, block.id, 'text');
        store().setFocusRequest({ blockId: block.id, pos: 'start' });
        return;
      }
      if (block.indent > 0) {
        store().updateBlock(pageId, block.id, { indent: block.indent - 1 });
        return;
      }
      if (!prevId) return;

      if (prevType === 'divider' || prevType === 'image' || prevType === 'table') {
        if (prevType === 'divider') store().removeBlock(pageId, prevId);
        return;
      }
      if (prevType === 'code') {
        store().setFocusRequest({ blockId: prevId, pos: 'end' });
        if (empty) store().removeBlock(pageId, block.id);
        return;
      }
      // merge into previous
      const prevLen = stripHtml(prevContent).length;
      store().updateBlock(pageId, prevId, { content: prevContent + el.innerHTML });
      store().removeBlock(pageId, block.id, { blockId: prevId, pos: prevLen });
      return;
    }

    if (e.key === 'Delete') {
      if (!caretAtEnd(el) || !nextId) return;
      const next = store().pages[pageId]?.blocks.find((b) => b.id === nextId);
      if (!next) return;
      e.preventDefault();
      if (next.type === 'divider') {
        store().removeBlock(pageId, nextId);
        return;
      }
      if (!TEXTUAL.includes(next.type)) return;
      const curLen = textLen(el);
      store().updateBlock(pageId, block.id, { content: el.innerHTML + next.content });
      store().removeBlock(pageId, nextId, { blockId: block.id, pos: curLen });
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      sync();
      if (e.shiftKey) {
        if (block.indent > 0) store().updateBlock(pageId, block.id, { indent: block.indent - 1 });
      } else {
        const blocks = store().pages[pageId]?.blocks ?? [];
        const prev = blocks[index - 1];
        if (prev && block.indent <= prev.indent) {
          store().updateBlock(pageId, block.id, { indent: block.indent + 1 });
        }
      }
      return;
    }

    if (e.key === 'ArrowUp' && !e.shiftKey && !mod) {
      if (prevId && caretOnFirstLine(el)) {
        e.preventDefault();
        store().setFocusRequest({ blockId: prevId, pos: 'end' });
      }
      return;
    }
    if (e.key === 'ArrowDown' && !e.shiftKey && !mod) {
      if (nextId && caretOnLastLine(el)) {
        e.preventDefault();
        store().setFocusRequest({ blockId: nextId, pos: 'start' });
      }
      return;
    }
    if (e.key === 'ArrowLeft' && !e.shiftKey && !mod && prevId && caretAtStart(el)) {
      e.preventDefault();
      store().setFocusRequest({ blockId: prevId, pos: 'end' });
      return;
    }
    if (e.key === 'ArrowRight' && !e.shiftKey && !mod && nextId && caretAtEnd(el)) {
      e.preventDefault();
      store().setFocusRequest({ blockId: nextId, pos: 'start' });
      return;
    }

    // markdown shortcuts on space
    if (e.key === ' ' && block.type === 'text' && !slashActive) {
      const before = (el.textContent || '').slice(0, getCaretOffset(el));
      const md: Record<string, Block['type']> = {
        '#': 'h1', '##': 'h2', '###': 'h3',
        '-': 'bullet', '*': 'bullet', '+': 'bullet',
        '1.': 'numbered', '1)': 'numbered',
        '[]': 'todo', '[ ]': 'todo', '[x]': 'todo',
        '>': 'toggle', '"': 'quote',
      };
      const type = md[before];
      if (type) {
        e.preventDefault();
        deleteTextRange(el, 0, before.length);
        store().updateBlock(pageId, block.id, {
          content: el.innerHTML,
          ...(before === '[x]' ? { checked: true } : {}),
        });
        store().turnInto(pageId, block.id, type);
        store().setFocusRequest({ blockId: block.id, pos: 'start' });
        return;
      }
    }
  };

  const onInput = (e: React.FormEvent<HTMLDivElement>) => {
    const el = ref.current!;
    if (el.innerHTML === '<br>' || el.innerHTML === '<div><br></div>') el.innerHTML = '';
    const data = (e.nativeEvent as InputEvent).data;
    const text = el.textContent || '';

    // open slash menu
    if (data === '/' && !slashActive && !locked) {
      sync();
      const rect = getCaretRect();
      if (rect) onSlashOpen(block.id, { x: rect.left, y: rect.bottom + 4 }, getCaretOffset(el));
      return;
    }
    if (slashActive) {
      sync();
      onSlashInput(el);
      return;
    }

    // instant transforms
    if (block.type === 'text' && text === '```') {
      el.innerHTML = '';
      store().updateBlock(pageId, block.id, { content: '', lang: 'JavaScript' });
      store().turnInto(pageId, block.id, 'code');
      store().setFocusRequest({ blockId: block.id, pos: 'start' });
      return;
    }
    if (block.type === 'text' && text === '---') {
      el.innerHTML = '';
      store().updateBlock(pageId, block.id, { content: '' });
      store().turnInto(pageId, block.id, 'divider');
      const nb = newBlock({});
      store().insertBlocks(pageId, index + 1, [nb], { blockId: nb.id, pos: 'start' });
      return;
    }

    sync();
  };

  const onPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    if (!text) return;
    const sel = window.getSelection();
    if (isUrl(text) && sel && !sel.isCollapsed) {
      document.execCommand('createLink', false, text.trim());
      sync();
      return;
    }
    const lines = text.replace(/\r/g, '').split('\n');
    document.execCommand('insertText', false, lines[0]);
    if (lines.length > 1) {
      sync();
      const rest = lines.slice(1).map((l) => newBlock({ content: escapeHtml(l), indent: block.indent }));
      store().insertBlocks(pageId, index + 1, rest, { blockId: rest[rest.length - 1].id, pos: 'end' });
    }
  };

  const onClickContent = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const a = target.closest('a');
    if (a && (e.metaKey || e.ctrlKey)) {
      window.open(a.getAttribute('href') || '', '_blank');
      e.preventDefault();
    }
  };

  /* ------------------------------ insert below ------------------------------ */

  const insertBelow = (e: React.MouseEvent) => {
    const blocks = store().pages[pageId]?.blocks ?? [];
    const cur = blocks[index];
    const targetIndex = e.altKey ? index : index + 1;
    const nb = newBlock({ indent: cur?.indent ?? 0 });
    props.onPlusInsert(nb.id);
    store().insertBlocks(pageId, targetIndex, [nb], { blockId: nb.id, pos: 'start' });
  };

  /* --------------------------------- render --------------------------------- */

  const colorClass = block.color && block.color !== 'default' ? `c-${block.color}` : '';
  const rowClasses = [
    'block-row',
    `t-${block.type}`,
    colorClass,
    dropPos ? `drag-${dropPos}` : '',
    dragging ? 'dragging' : '',
    menuAnchor ? 'controls-open' : '',
  ].filter(Boolean).join(' ');

  const placeholder = PLACEHOLDERS[block.type] ?? '';
  const phClass = block.type === 'text' ? 'ph-on-focus' : '';

  const contentEditableProps = {
    ref,
    className: `block-content ${phClass} ${block.type === 'todo' && block.checked ? 'checked' : ''}`,
    contentEditable: !locked,
    suppressContentEditableWarning: true,
    'data-placeholder': placeholder,
    'data-block-content': true,
    'data-block-id': block.id,
    onKeyDown,
    onInput,
    onPaste,
    onBlur: sync,
    onClick: onClickContent,
    spellCheck: true,
  } as const;

  const controls = !locked && (
    <div className="block-controls" contentEditable={false}>
      <button className="block-ctl" title="Click to add below, ⌥-click to add above" onClick={insertBelow}>
        <PlusIcon size={16} />
      </button>
      <button
        className="block-ctl handle"
        title="Drag to move, click to open menu"
        draggable
        onDragStart={(e) => onDragStartRow(block.id, e)}
        onDragEnd={onDragEndRow}
        onClick={(e) => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          setMenuAnchor({ x: r.left, y: r.bottom + 4 });
        }}
      >
        <DragIcon size={14} />
      </button>
    </div>
  );

  let body: React.ReactNode;

  switch (block.type) {
    case 'todo':
      body = (
        <div className="block-main">
          <div className="block-marker" contentEditable={false}>
            <button
              className={`todo-checkbox ${block.checked ? 'checked' : ''}`}
              onClick={() => store().updateBlock(pageId, block.id, { checked: !block.checked })}
            >
              {block.checked && (
                <svg viewBox="0 0 14 14" width="10" height="10" fill="none">
                  <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
          <div {...contentEditableProps} />
        </div>
      );
      break;
    case 'bullet':
      body = (
        <div className="block-main">
          <div className="block-marker" contentEditable={false}><span className="bullet-dot">•</span></div>
          <div {...contentEditableProps} />
        </div>
      );
      break;
    case 'numbered':
      body = (
        <div className="block-main">
          <div className="block-marker" contentEditable={false}><span className="number-label">{number ?? 1}.</span></div>
          <div {...contentEditableProps} />
        </div>
      );
      break;
    case 'toggle':
      body = (
        <div className="block-main">
          <div className="block-marker" contentEditable={false}>
            <button
              className={`toggle-triangle ${!block.collapsed ? 'open' : ''}`}
              onClick={() => store().updateBlock(pageId, block.id, { collapsed: !block.collapsed })}
            >
              <ChevronRightIcon size={14} />
            </button>
          </div>
          <div {...contentEditableProps} />
        </div>
      );
      break;
    case 'quote':
      body = (
        <div className="block-main">
          <div {...contentEditableProps} />
        </div>
      );
      break;
    case 'callout':
      body = (
        <div className="block-main">
          <div className="callout-box">
            <span
              className="callout-icon"
              contentEditable={false}
              onClick={(e) => {
                const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                setCalloutPicker({ x: r.left, y: r.bottom + 6 });
              }}
            >
              {block.icon ?? '💡'}
            </span>
            <div {...contentEditableProps} />
          </div>
        </div>
      );
      break;
    case 'divider':
      body = (
        <div className="block-main" contentEditable={false}>
          <div
            className="divider-line"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                store().removeBlock(pageId, block.id, prevId ? { blockId: prevId, pos: 'end' } : null);
              }
            }}
          />
        </div>
      );
      break;
    case 'code':
      body = <CodeBlock {...props} />;
      break;
    case 'image':
      body = <ImageBlock {...props} />;
      break;
    case 'table':
      body = <TableBlock {...props} />;
      break;
    default:
      body = (
        <div className="block-main">
          <div {...contentEditableProps} />
        </div>
      );
  }

  return (
    <div
      ref={rowRef}
      className={rowClasses}
      style={{ marginLeft: block.indent * 24 }}
      data-block-row={block.id}
      onDragOver={(e) => onDragOverRow(block.id, e)}
      onDrop={(e) => onDropRow(block.id, e)}
    >
      {controls}
      {body}
      {menuAnchor && (
        <HandleMenu
          anchor={menuAnchor}
          pageId={pageId}
          block={block}
          index={index}
          onClose={() => setMenuAnchor(null)}
        />
      )}
      {calloutPicker && (
        <EmojiPicker
          anchor={calloutPicker}
          onClose={() => setCalloutPicker(null)}
          onSelect={(emoji) => store().updateBlock(pageId, block.id, { icon: emoji })}
        />
      )}
    </div>
  );
});

/* --------------------------------- code block --------------------------------- */

function CodeBlock({ pageId, block, index, nextId, locked }: BlockRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const store = useStore.getState;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if ((el.textContent || '') !== block.content && document.activeElement !== el) {
      el.textContent = block.content;
    }
  });

  const focusReq = useStore((s) => (s.focusRequest?.blockId === block.id ? s.focusRequest : null));
  useLayoutEffect(() => {
    if (!focusReq) return;
    const el = ref.current;
    if (!el) return;
    placeCaret(el, focusReq.pos === 'start' ? 'start' : 'end');
    store().setFocusRequest(null);
  }, [focusReq]);

  const sync = () => {
    const el = ref.current;
    if (el) store().updateBlock(pageId, block.id, { content: el.textContent || '' });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const el = ref.current!;
    if (e.key === 'Enter') {
      e.preventDefault();
      document.execCommand('insertText', false, '\n');
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand('insertText', false, '  ');
      return;
    }
    if (e.key === 'Backspace' && (el.textContent || '').length === 0) {
      e.preventDefault();
      store().turnInto(pageId, block.id, 'text');
      store().setFocusRequest({ blockId: block.id, pos: 'start' });
      return;
    }
    if (e.key === 'ArrowDown' && caretAtEnd(el)) {
      e.preventDefault();
      if (nextId) store().setFocusRequest({ blockId: nextId, pos: 'start' });
      else {
        const nb = newBlock({});
        store().insertBlocks(pageId, index + 1, [nb], { blockId: nb.id, pos: 'start' });
      }
    }
  };

  return (
    <div className="block-main">
      <div className="code-box">
        <select
          className="code-lang"
          contentEditable={false}
          value={block.lang ?? 'Plain text'}
          onChange={(e) => store().updateBlock(pageId, block.id, { lang: e.target.value })}
        >
          {CODE_LANGS.map((l) => <option key={l}>{l}</option>)}
        </select>
        <button
          className="code-copy"
          contentEditable={false}
          onClick={() => {
            navigator.clipboard?.writeText(block.content).then(() => toast('Copied to clipboard'));
          }}
        >
          Copy
        </button>
        <div
          ref={ref}
          className="code-content"
          contentEditable={!locked}
          suppressContentEditableWarning
          spellCheck={false}
          data-placeholder="Write some code…"
          data-block-id={block.id}
          onKeyDown={onKeyDown}
          onInput={sync}
          onBlur={sync}
          onPaste={(e) => {
            e.preventDefault();
            document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
          }}
        />
      </div>
    </div>
  );
}

/* --------------------------------- image block --------------------------------- */

function ImageBlock({ pageId, block }: BlockRowProps) {
  const [editing, setEditing] = useState(false);
  const [url, setUrl] = useState('');
  const store = useStore.getState;

  if (block.url) {
    return (
      <div className="block-main" contentEditable={false}>
        <div className="image-block">
          <img src={block.url} alt="" draggable={false} />
        </div>
      </div>
    );
  }
  return (
    <div className="block-main" contentEditable={false}>
      {editing ? (
        <form
          className="image-url-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (url.trim()) store().updateBlock(pageId, block.id, { url: url.trim() });
          }}
        >
          <input
            autoFocus
            placeholder="Paste the image link…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button className="link-apply" type="submit">Embed image</button>
        </form>
      ) : (
        <div className="image-placeholder" onClick={() => setEditing(true)}>
          <ImageIcon size={20} />
          Add an image
        </div>
      )}
    </div>
  );
}

/* --------------------------------- table block --------------------------------- */

function TableBlock({ pageId, block, locked }: BlockRowProps) {
  const store = useStore.getState;
  const rows = block.rows ?? [['', ''], ['', ''], ['', '']];

  const setCell = (r: number, c: number, value: string) => {
    const next = rows.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row));
    store().updateBlock(pageId, block.id, { rows: next });
  };
  const addRow = () => store().updateBlock(pageId, block.id, { rows: [...rows, rows[0].map(() => '')] });
  const addCol = () => store().updateBlock(pageId, block.id, { rows: rows.map((r) => [...r, '']) });

  return (
    <div className="block-main" contentEditable={false}>
      <div className="table-block">
        <div className="table-wrap">
          <table className="table-grid">
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className={block.headerRow && ri === 0 ? 'header-row' : ''}>
                  {row.map((cell, ci) => (
                    <td key={ci}>
                      <TableCell value={cell} locked={locked} onChange={(v) => setCell(ri, ci, v)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!locked && <button className="table-add-col" onClick={addCol} title="Add column"><PlusIcon size={13} /></button>}
        </div>
        {!locked && <button className="table-add-row" style={{ width: '100%' }} onClick={addRow} title="Add row"><PlusIcon size={13} /></button>}
      </div>
    </div>
  );
}

function TableCell({ value, locked, onChange }: { value: string; locked: boolean; onChange: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && (el.textContent || '') !== value && document.activeElement !== el) {
      el.textContent = value;
    }
  });
  return (
    <div
      ref={ref}
      className="cell-edit"
      contentEditable={!locked}
      suppressContentEditableWarning
      onInput={() => onChange(ref.current?.textContent || '')}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); }
      }}
    />
  );
}
