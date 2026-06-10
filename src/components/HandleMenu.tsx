import { useState } from 'react';
import { Anchor, Popover } from './Popover';
import { BLOCK_META, COLOR_OPTIONS, TURN_INTO_TYPES } from '../block-meta';
import type { Block, BlockColor, BlockType } from '../types';
import { useStore } from '../store';
import { uid } from '../store';
import { ChevronRightIcon, CopyIcon, TrashIcon } from '../icons';
import { toast } from './Toast';

interface Props {
  anchor: Anchor;
  pageId: string;
  block: Block;
  index: number;
  onClose: () => void;
}

export function HandleMenu({ anchor, pageId, block, index, onClose }: Props) {
  const { turnInto, updateBlock, removeBlock, insertBlocks } = useStore.getState();
  const [sub, setSub] = useState<'turn' | 'color' | null>(null);
  const [subTop, setSubTop] = useState(0);

  const openSub = (which: 'turn' | 'color') => (e: React.MouseEvent) => {
    setSub(which);
    setSubTop((e.currentTarget as HTMLElement).getBoundingClientRect().top);
  };

  const doTurnInto = (type: BlockType) => {
    turnInto(pageId, block.id, type);
    onClose();
  };

  const doColor = (key: string, bg: boolean) => {
    const color = (key === 'default' ? 'default' : bg ? `${key}_bg` : key) as BlockColor;
    updateBlock(pageId, block.id, { color });
    onClose();
  };

  const doDuplicate = () => {
    insertBlocks(pageId, index + 1, [{ ...block, id: uid() }]);
    onClose();
  };

  const doDelete = () => {
    removeBlock(pageId, block.id);
    onClose();
  };

  const doCopyLink = () => {
    navigator.clipboard?.writeText(`${location.origin}/#block-${block.id}`).catch(() => {});
    toast('Copied link to block');
    onClose();
  };

  const canTurn = !['divider', 'image', 'table'].includes(block.type);

  return (
    <>
      <Popover anchor={anchor} onClose={onClose} ignoreSelector=".handle-submenu">
        <div className="menu" style={{ width: 226 }}>
          <button className="menu-item danger" onClick={doDelete}>
            <span className="menu-icon"><TrashIcon size={16} /></span>
            Delete
            <span className="menu-hint">Del</span>
          </button>
          <button className="menu-item" onClick={doDuplicate}>
            <span className="menu-icon"><CopyIcon size={16} /></span>
            Duplicate
          </button>
          {canTurn && (
            <button className="menu-item" onMouseEnter={openSub('turn')} onClick={openSub('turn')}>
              <span className="menu-icon" style={{ fontSize: 13, fontWeight: 600 }}>⇄</span>
              Turn into
              <span className="menu-hint"><ChevronRightIcon size={13} /></span>
            </button>
          )}
          <button className="menu-item" onClick={doCopyLink} onMouseEnter={() => setSub(null)}>
            <span className="menu-icon" style={{ fontSize: 13 }}>🔗</span>
            Copy link to block
          </button>
          <div className="menu-divider" />
          <button className="menu-item" onMouseEnter={openSub('color')} onClick={openSub('color')}>
            <span className="menu-icon"><span className="color-letter">A</span></span>
            Color
            <span className="menu-hint"><ChevronRightIcon size={13} /></span>
          </button>
          <div className="menu-footer">Last edited just now</div>
        </div>
      </Popover>

      {sub === 'turn' && (
        <Popover
          anchor={{ x: anchor.x + 228, y: subTop }}
          onClose={() => setSub(null)}
          className="handle-submenu"
        >
          <div className="menu" style={{ width: 210, maxHeight: 320 }}>
            <div className="menu-heading">Turn into</div>
            {TURN_INTO_TYPES.map((t) => {
              const meta = BLOCK_META.find((m) => m.type === t)!;
              return (
                <button key={t} className="menu-item" onClick={() => doTurnInto(t)}>
                  <span className="menu-icon" style={{ fontSize: 12 }}>{meta.thumb}</span>
                  {meta.title}
                  {block.type === t && <span className="menu-hint">✓</span>}
                </button>
              );
            })}
          </div>
        </Popover>
      )}

      {sub === 'color' && (
        <Popover
          anchor={{ x: anchor.x + 228, y: subTop }}
          onClose={() => setSub(null)}
          className="handle-submenu"
        >
          <div className="menu" style={{ width: 200, maxHeight: 360 }}>
            <div className="menu-heading">Color</div>
            {COLOR_OPTIONS.map((c) => (
              <button key={c.key} className="menu-item" onClick={() => doColor(c.key, false)}>
                <span className="menu-icon">
                  <span className="color-letter" style={{ color: c.key === 'default' ? 'var(--text)' : `var(--c-${c.key})` }}>A</span>
                </span>
                {c.name}
                {(block.color ?? 'default') === c.key && <span className="menu-hint">✓</span>}
              </button>
            ))}
            <div className="menu-divider" />
            <div className="menu-heading">Background</div>
            {COLOR_OPTIONS.map((c) => (
              <button key={c.key} className="menu-item" onClick={() => doColor(c.key, c.key !== 'default')}>
                <span className="menu-icon">
                  <span className="color-letter" style={{ background: c.key === 'default' ? 'transparent' : `var(--cb-${c.key})` }}>A</span>
                </span>
                {c.name} background
                {block.color === `${c.key}_bg` && <span className="menu-hint">✓</span>}
              </button>
            ))}
          </div>
        </Popover>
      )}
    </>
  );
}
