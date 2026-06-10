import { useEffect, useRef, useState } from 'react';
import { breadcrumbsFor, pageWordCount, relativeTime, useStore } from '../store';
import type { Page, PageFont } from '../types';
import {
  ChevronsLeftIcon, CopyIcon, DotsIcon, LockIcon, MenuIcon, StarIcon, TrashIcon, UnlockIcon,
} from '../icons';
import { Popover, anchorBelow } from './Popover';
import { toast } from './Toast';

export function Topbar({ page }: { page: Page | null }) {
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const pages = useStore((s) => s.pages);
  const openPage = useStore((s) => s.openPage);
  const [shareOpen, setShareOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const shareBtn = useRef<HTMLButtonElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  // re-render every 30s so "Edited Xm ago" stays fresh
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  const crumbs = page ? breadcrumbsFor(pages, page.id) : [];

  return (
    <div className="topbar">
      {!sidebarOpen && (
        <button className="icon-btn" title="Open sidebar ⌘\" onClick={toggleSidebar} style={{ width: 30, height: 30 }}>
          <MenuIcon size={18} />
        </button>
      )}
      <div className="breadcrumbs">
        {crumbs.map((c, i) => (
          <span key={c.id} style={{ display: 'flex', alignItems: 'center' }}>
            {i > 0 && <span className="crumb-sep">/</span>}
            <button className="crumb" onClick={() => openPage(c.id)}>
              {c.icon && <span>{c.icon}</span>}
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title || 'Untitled'}</span>
            </button>
          </span>
        ))}
      </div>

      {page && (
        <div className="topbar-right">
          <span className="topbar-edited" title={new Date(page.updatedAt).toLocaleString()}>
            Edited {relativeTime(page.updatedAt)}
          </span>
          {page.locked && (
            <button className="locked-pill" onClick={() => useStore.getState().updatePage(page.id, { locked: false })}>
              <LockIcon size={13} /> Locked
            </button>
          )}
          <button ref={shareBtn} className="topbar-share" onClick={() => setShareOpen(true)}>Share</button>
          <button
            className="icon-btn"
            style={{ width: 30, height: 30 }}
            title={page.favorite ? 'Remove from Favorites' : 'Add to Favorites'}
            onClick={() => useStore.getState().toggleFavorite(page.id)}
          >
            <StarIcon size={18} filled={page.favorite} />
          </button>
          <button ref={menuBtn} className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => setMenuOpen(true)}>
            <DotsIcon size={18} />
          </button>
        </div>
      )}

      {shareOpen && page && (
        <SharePopover anchor={anchorBelow(shareBtn.current, -300)} page={page} onClose={() => setShareOpen(false)} />
      )}
      {menuOpen && page && (
        <PageMenu anchor={anchorBelow(menuBtn.current, -240)} page={page} onClose={() => setMenuOpen(false)} />
      )}
    </div>
  );
}

/* --------------------------------- share --------------------------------- */

function SharePopover({ anchor, page, onClose }: { anchor: { x: number; y: number }; page: Page; onClose: () => void }) {
  const [tab, setTab] = useState<'share' | 'publish'>('share');
  const slug = (page.title || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const link = `https://nottion.so/${slug}-${page.id.slice(0, 8)}`;

  const copy = () => {
    navigator.clipboard?.writeText(link).catch(() => {});
    toast('Copied link to clipboard');
  };

  return (
    <Popover anchor={anchor} onClose={onClose} className="share-pop">
      <div className="share-tabs">
        <div className={`share-tab ${tab === 'share' ? 'active' : ''}`} onClick={() => setTab('share')}>Share</div>
        <div className={`share-tab ${tab === 'publish' ? 'active' : ''}`} onClick={() => setTab('publish')}>Publish</div>
      </div>
      <div className="share-body">
        {tab === 'share' ? (
          <>
            <div className="share-link-row">
              <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
              <button className="share-copy-btn" onClick={copy}>Copy link</button>
            </div>
            <div className="share-hint">Anyone with the link can view this page.</div>
          </>
        ) : (
          <div className="publish-empty">
            <div className="globe">🌐</div>
            <div className="pub-title">Publish to web</div>
            <div className="pub-desc">Create a website with Nottion. Publish a static version of this page.</div>
            <button className="publish-btn" onClick={() => toast('Published! (just kidding)')}>Publish</button>
          </div>
        )}
      </div>
    </Popover>
  );
}

/* -------------------------------- page menu -------------------------------- */

const FONTS: { key: PageFont; label: string; family: string }[] = [
  { key: 'default', label: 'Default', family: 'var(--font-sans)' },
  { key: 'serif', label: 'Serif', family: 'var(--font-serif)' },
  { key: 'mono', label: 'Mono', family: 'var(--font-mono)' },
];

function PageMenu({ anchor, page, onClose }: { anchor: { x: number; y: number }; page: Page; onClose: () => void }) {
  const { updatePage, duplicatePage, trashPage, openPage, toggleFavorite } = useStore.getState();

  return (
    <Popover anchor={anchor} onClose={onClose}>
      <div className="menu" style={{ width: 270 }}>
        <div className="menu-heading">Style</div>
        <div style={{ display: 'flex', gap: 6, padding: '4px 8px 8px' }}>
          {FONTS.map((f) => (
            <button
              key={f.key}
              onClick={() => updatePage(page.id, { font: f.key })}
              style={{
                flex: 1, borderRadius: 6, padding: '6px 4px', textAlign: 'center',
                border: `1px solid ${page.font === f.key ? 'var(--accent)' : 'var(--border-strong)'}`,
                color: page.font === f.key ? 'var(--accent)' : 'var(--text)',
              }}
            >
              <div style={{ fontFamily: f.family, fontSize: 17 }}>Ag</div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{f.label}</div>
            </button>
          ))}
        </div>
        <div className="menu-divider" />
        <button className="menu-item" onClick={() => updatePage(page.id, { smallText: !page.smallText })}>
          Small text
          <span className="menu-hint"><span className={`switch ${page.smallText ? 'on' : ''}`} /></span>
        </button>
        <button className="menu-item" onClick={() => updatePage(page.id, { fullWidth: !page.fullWidth })}>
          Full width
          <span className="menu-hint"><span className={`switch ${page.fullWidth ? 'on' : ''}`} /></span>
        </button>
        <div className="menu-divider" />
        <button className="menu-item" onClick={() => { updatePage(page.id, { locked: !page.locked }); onClose(); }}>
          <span className="menu-icon">{page.locked ? <UnlockIcon size={15} /> : <LockIcon size={15} />}</span>
          {page.locked ? 'Unlock page' : 'Lock page'}
        </button>
        <button className="menu-item" onClick={() => { toggleFavorite(page.id); onClose(); }}>
          <span className="menu-icon"><StarIcon size={15} filled={page.favorite} /></span>
          {page.favorite ? 'Remove from Favorites' : 'Add to Favorites'}
        </button>
        <div className="menu-divider" />
        <button
          className="menu-item"
          onClick={() => {
            const id = duplicatePage(page.id);
            if (id) openPage(id);
            onClose();
          }}
        >
          <span className="menu-icon"><CopyIcon size={15} /></span>
          Duplicate
        </button>
        <button className="menu-item danger" onClick={() => { trashPage(page.id); onClose(); }}>
          <span className="menu-icon"><TrashIcon size={15} /></span>
          Move to Trash
        </button>
        <div className="menu-footer">
          Word count: {pageWordCount(page)}
          <br />
          Last edited {relativeTime(page.updatedAt)}
        </div>
      </div>
    </Popover>
  );
}
