import { useMemo, useRef, useState } from 'react';
import { childrenOf, newBlock, useStore } from '../store';
import type { Page } from '../types';
import {
  ChevronDownIcon, ChevronRightIcon, ChevronsLeftIcon, ComposeIcon, CopyIcon, DotsIcon,
  HomeIcon, InboxIcon, LinkIcon, PageIcon, PlusIcon, RestoreIcon, SearchIcon, SettingsIcon,
  StarIcon, TemplateIcon, TrashIcon, XIcon,
} from '../icons';
import { Popover, anchorBelow } from './Popover';
import { toast } from './Toast';

export function Sidebar() {
  const open = useStore((s) => s.sidebarOpen);
  const width = useStore((s) => s.sidebarWidth);
  const setWidth = useStore((s) => s.setSidebarWidth);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const userName = useStore((s) => s.userName);
  const pages = useStore((s) => s.pages);
  const view = useStore((s) => s.view);
  const goHome = useStore((s) => s.goHome);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const setSettingsOpen = useStore((s) => s.setSettingsOpen);
  const createPage = useStore((s) => s.createPage);
  const openPage = useStore((s) => s.openPage);

  const [resizing, setResizing] = useState(false);
  const [trashAnchor, setTrashAnchor] = useState<{ x: number; y: number } | null>(null);
  const [templatesAnchor, setTemplatesAnchor] = useState<{ x: number; y: number } | null>(null);
  const [inboxAnchor, setInboxAnchor] = useState<{ x: number; y: number } | null>(null);

  const favorites = useMemo(
    () => Object.values(pages).filter((p) => p.favorite && !p.inTrash).sort((a, b) => a.order - b.order),
    [pages]
  );
  const rootPages = useMemo(() => childrenOf(pages, null), [pages]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setResizing(true);
    const onMove = (ev: MouseEvent) => setWidth(Math.max(190, Math.min(420, ev.clientX)));
    const onUp = () => {
      setResizing(false);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  const newPage = () => {
    const id = createPage({ blocks: [newBlock()] });
    openPage(id);
  };

  return (
    <div className={`sidebar ${open ? '' : 'closed'}`} style={{ width }}>
      <div className="sidebar-inner" style={{ width }}>
        <div className="ws-header">
          <div className="ws-avatar">{(userName[0] || 'N').toUpperCase()}</div>
          <div className="ws-name">
            {userName}'s Notion <ChevronDownIcon size={11} />
          </div>
          <div className="ws-actions">
            <button className="icon-btn ws-collapse" title="Close sidebar ⌘\" onClick={toggleSidebar}>
              <ChevronsLeftIcon size={17} />
            </button>
            <button className="icon-btn" title="New page" onClick={newPage}>
              <ComposeIcon size={17} />
            </button>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="side-item" onClick={() => setSearchOpen(true)}>
            <SearchIcon size={17} />
            <span className="side-label">Search</span>
            <span className="side-kbd">⌘K</span>
          </div>
          <div className={`side-item ${view === 'home' ? 'active' : ''}`} onClick={goHome}>
            <HomeIcon size={17} />
            <span className="side-label">Home</span>
          </div>
          <div className="side-item" onClick={(e) => setInboxAnchor(anchorBelow(e.currentTarget as HTMLElement, 30, -10))}>
            <InboxIcon size={17} />
            <span className="side-label">Inbox</span>
          </div>
        </div>

        <div className="sidebar-scroll">
          {favorites.length > 0 && (
            <div className="sidebar-section">
              <div className="section-label">Favorites</div>
              {favorites.map((p) => (
                <TreeItem key={'fav-' + p.id} page={p} depth={0} treeId="fav" />
              ))}
            </div>
          )}

          <div className="sidebar-section">
            <div className="section-label">
              Private
              <button
                className="icon-btn section-add"
                title="Add a page"
                onClick={(e) => { e.stopPropagation(); newPage(); }}
              >
                <PlusIcon size={14} />
              </button>
            </div>
            {rootPages.map((p) => (
              <TreeItem key={p.id} page={p} depth={0} treeId="main" />
            ))}
            <div className="new-page-row" onClick={newPage}>
              <PlusIcon size={15} />
              Add new page
            </div>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="side-item" onClick={() => setSettingsOpen(true)}>
            <SettingsIcon size={17} />
            <span className="side-label">Settings</span>
          </div>
          <div className="side-item" onClick={(e) => setTemplatesAnchor(anchorBelow(e.currentTarget as HTMLElement, 30, -180))}>
            <TemplateIcon size={17} />
            <span className="side-label">Templates</span>
          </div>
          <div className="side-item" onClick={(e) => setTrashAnchor(anchorBelow(e.currentTarget as HTMLElement, 30, -260))}>
            <TrashIcon size={17} />
            <span className="side-label">Trash</span>
          </div>
        </div>
      </div>

      <div className={`sidebar-resize ${resizing ? 'resizing' : ''}`} onMouseDown={startResize} onDoubleClick={() => setWidth(248)} />

      {trashAnchor && <TrashPopover anchor={trashAnchor} onClose={() => setTrashAnchor(null)} />}
      {templatesAnchor && <TemplatesPopover anchor={templatesAnchor} onClose={() => setTemplatesAnchor(null)} />}
      {inboxAnchor && (
        <Popover anchor={inboxAnchor} onClose={() => setInboxAnchor(null)} className="inbox-pop">
          <div className="inbox-empty">
            <div className="inbox-emoji">🎉</div>
            <div className="inbox-title">You're all caught up</div>
            <div className="inbox-desc">Updates, mentions and comments on your pages will appear here.</div>
          </div>
        </Popover>
      )}
    </div>
  );
}

/* --------------------------------- tree item --------------------------------- */

function TreeItem({ page, depth, treeId }: { page: Page; depth: number; treeId: string }) {
  const pages = useStore((s) => s.pages);
  const currentPageId = useStore((s) => s.currentPageId);
  const view = useStore((s) => s.view);
  const expandedMap = useStore((s) => s.expanded);
  const toggleExpanded = useStore((s) => s.toggleExpanded);
  const openPage = useStore((s) => s.openPage);
  const createPage = useStore((s) => s.createPage);
  const [menuAnchor, setMenuAnchor] = useState<{ x: number; y: number } | null>(null);
  const [drop, setDrop] = useState<'above' | 'below' | 'into' | null>(null);

  const expandKey = `${treeId}:${page.id}`;
  const expanded = !!expandedMap[expandKey];
  const children = childrenOf(pages, page.id);
  const active = view === 'page' && currentPageId === page.id;

  const addChild = (e: React.MouseEvent) => {
    e.stopPropagation();
    const id = createPage({ parentId: page.id });
    if (!expanded) toggleExpanded(expandKey);
    openPage(id);
  };

  /* drag & drop pages */
  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/page-id', page.id);
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDragOver = (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes('text/page-id')) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const rel = (e.clientY - rect.top) / rect.height;
    setDrop(rel < 0.3 ? 'above' : rel > 0.7 ? 'below' : 'into');
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const dragId = e.dataTransfer.getData('text/page-id');
    const target = drop;
    setDrop(null);
    if (!dragId || dragId === page.id) return;
    const { movePage } = useStore.getState();
    if (target === 'into') {
      movePage(dragId, page.id, 9999);
    } else {
      const siblings = childrenOf(useStore.getState().pages, page.parentId).filter((p) => p.id !== dragId);
      const myIndex = siblings.findIndex((p) => p.id === page.id);
      movePage(dragId, page.parentId, target === 'above' ? myIndex : myIndex + 1);
    }
  };

  return (
    <>
      <div
        className={`tree-item ${active ? 'active' : ''} ${drop ? `drag-${drop}` : ''}`}
        style={{ paddingLeft: 4 + depth * 14 }}
        onClick={() => openPage(page.id)}
        draggable
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragLeave={() => setDrop(null)}
        onDrop={onDrop}
      >
        <div
          className="tree-icon-wrap"
          onClick={(e) => { e.stopPropagation(); toggleExpanded(expandKey); }}
          title={expanded ? 'Collapse' : 'Expand'}
        >
          {page.icon
            ? <span className="tree-emoji">{page.icon}</span>
            : <span className="tree-doc"><PageIcon size={16} /></span>}
          <span className={`tree-chevron ${expanded ? 'open' : ''}`}>
            <ChevronRightIcon size={14} />
          </span>
        </div>
        <span className={`tree-title ${page.title ? '' : 'untitled'}`}>{page.title || 'Untitled'}</span>
        <div className="tree-actions">
          <button
            className="icon-btn"
            title="Delete, duplicate and more…"
            onClick={(e) => {
              e.stopPropagation();
              setMenuAnchor(anchorBelow(e.currentTarget as HTMLElement));
            }}
          >
            <DotsIcon size={14} />
          </button>
          <button className="icon-btn" title="Add a page inside" onClick={addChild}>
            <PlusIcon size={14} />
          </button>
        </div>
      </div>

      {expanded && (
        children.length > 0 ? (
          children.map((c) => <TreeItem key={c.id} page={c} depth={depth + 1} treeId={treeId} />)
        ) : (
          <div className="tree-empty-note" style={{ paddingLeft: 32 + depth * 14 }}>
            No pages inside
          </div>
        )
      )}

      {menuAnchor && <TreeItemMenu anchor={menuAnchor} page={page} onClose={() => setMenuAnchor(null)} />}
    </>
  );
}

function TreeItemMenu({ anchor, page, onClose }: { anchor: { x: number; y: number }; page: Page; onClose: () => void }) {
  const { toggleFavorite, duplicatePage, trashPage, openPage, updatePage } = useStore.getState();
  return (
    <Popover anchor={anchor} onClose={onClose}>
      <div className="menu" style={{ width: 230 }}>
        <button className="menu-item" onClick={() => { toggleFavorite(page.id); onClose(); }}>
          <span className="menu-icon"><StarIcon size={15} filled={page.favorite} /></span>
          {page.favorite ? 'Remove from Favorites' : 'Add to Favorites'}
        </button>
        <button
          className="menu-item"
          onClick={() => {
            navigator.clipboard?.writeText(`https://nottion.so/${page.id.slice(0, 8)}`).catch(() => {});
            toast('Copied link to clipboard');
            onClose();
          }}
        >
          <span className="menu-icon"><LinkIcon size={15} /></span>
          Copy link
        </button>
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
        <button
          className="menu-item"
          onClick={() => {
            openPage(page.id);
            onClose();
            requestAnimationFrame(() => {
              const title = document.querySelector('.page-title') as HTMLElement | null;
              title?.focus();
            });
          }}
        >
          <span className="menu-icon">✏️</span>
          Rename
        </button>
        <div className="menu-divider" />
        <button className="menu-item danger" onClick={() => { trashPage(page.id); onClose(); }}>
          <span className="menu-icon"><TrashIcon size={15} /></span>
          Move to Trash
        </button>
        <div className="menu-footer">Last edited {new Date(page.updatedAt).toLocaleDateString()}</div>
      </div>
    </Popover>
  );
}

/* ---------------------------------- trash ---------------------------------- */

function TrashPopover({ anchor, onClose }: { anchor: { x: number; y: number }; onClose: () => void }) {
  const pages = useStore((s) => s.pages);
  const [query, setQuery] = useState('');
  const { restorePage, deletePagePermanently, openPage } = useStore.getState();

  const trashed = Object.values(pages)
    .filter((p) => p.inTrash)
    .filter((p) => (p.title || 'Untitled').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <Popover anchor={anchor} onClose={onClose} className="trash-pop">
      <div className="trash-search">
        <input autoFocus placeholder="Search pages in Trash" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="trash-list">
        {trashed.length === 0 && <div className="trash-empty">No pages in Trash</div>}
        {trashed.map((p) => (
          <div key={p.id} className="trash-row">
            <span style={{ width: 20, textAlign: 'center', flexShrink: 0 }}>
              {p.icon ?? <PageIcon size={15} style={{ display: 'inline-block' }} />}
            </span>
            <span className="trash-title" style={{ cursor: 'pointer' }} onClick={() => { openPage(p.id); onClose(); }}>
              {p.title || 'Untitled'}
            </span>
            <button
              className="icon-btn"
              title="Restore"
              onClick={() => { restorePage(p.id); toast('Page restored'); }}
            >
              <RestoreIcon size={15} />
            </button>
            <button
              className="icon-btn"
              title="Delete permanently"
              onClick={() => {
                if (confirm('Delete this page permanently? This cannot be undone.')) {
                  deletePagePermanently(p.id);
                }
              }}
            >
              <XIcon size={14} />
            </button>
          </div>
        ))}
      </div>
      <div className="trash-note">Pages in Trash can be restored or deleted forever.</div>
    </Popover>
  );
}

/* -------------------------------- templates -------------------------------- */

const TEMPLATES = [
  {
    icon: '📋', title: 'Meeting notes', desc: 'Agenda, notes and action items',
    build: () => ({
      title: 'Meeting notes', icon: '📋',
      blocks: [
        newBlock({ type: 'h2', content: 'Attendees' }),
        newBlock({ type: 'bullet', content: '' }),
        newBlock({ type: 'h2', content: 'Agenda' }),
        newBlock({ type: 'numbered', content: '' }),
        newBlock({ type: 'h2', content: 'Action items' }),
        newBlock({ type: 'todo', content: '' }),
      ],
    }),
  },
  {
    icon: '🗓️', title: 'Weekly planner', desc: 'Plan your week day by day',
    build: () => ({
      title: 'Weekly planner', icon: '🗓️',
      blocks: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].flatMap((d) => [
        newBlock({ type: 'h3', content: d }),
        newBlock({ type: 'todo', content: '' }),
      ]),
    }),
  },
  {
    icon: '💭', title: 'Brainstorm', desc: 'Dump ideas and organize them later',
    build: () => ({
      title: 'Brainstorm', icon: '💭',
      blocks: [
        newBlock({ type: 'callout', content: 'No bad ideas — write everything down!', icon: '⚡' }),
        newBlock({ type: 'bullet', content: '' }),
      ],
    }),
  },
  {
    icon: '🧾', title: 'Project brief', desc: 'Goals, scope, milestones',
    build: () => ({
      title: 'Project brief', icon: '🧾',
      blocks: [
        newBlock({ type: 'h2', content: 'Overview' }),
        newBlock({ type: 'text', content: '' }),
        newBlock({ type: 'h2', content: 'Goals' }),
        newBlock({ type: 'bullet', content: '' }),
        newBlock({ type: 'h2', content: 'Milestones' }),
        newBlock({ type: 'todo', content: '' }),
      ],
    }),
  },
];

function TemplatesPopover({ anchor, onClose }: { anchor: { x: number; y: number }; onClose: () => void }) {
  const { createPage, openPage } = useStore.getState();
  return (
    <Popover anchor={anchor} onClose={onClose} className="templates-pop">
      <div className="menu">
        <div className="menu-heading">Templates</div>
        {TEMPLATES.map((t) => (
          <button
            key={t.title}
            className="menu-item"
            onClick={() => {
              const id = createPage(t.build());
              openPage(id);
              onClose();
            }}
          >
            <span className="menu-icon" style={{ fontSize: 16 }}>{t.icon}</span>
            <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span>{t.title}</span>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{t.desc}</span>
            </span>
          </button>
        ))}
      </div>
    </Popover>
  );
}
