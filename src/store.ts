import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Block, BlockType, FocusRequest, Page, Theme } from './types';

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));

export const newBlock = (partial: Partial<Block> = {}): Block => ({
  id: uid(),
  type: 'text',
  content: '',
  indent: 0,
  ...partial,
});

const newPage = (partial: Partial<Page> = {}): Page => ({
  id: uid(),
  parentId: null,
  title: '',
  icon: null,
  cover: null,
  coverY: 50,
  blocks: [newBlock()],
  favorite: false,
  inTrash: false,
  smallText: false,
  fullWidth: false,
  locked: false,
  font: 'default',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  lastVisited: 0,
  order: 0,
  ...partial,
});

/* ---------------------------------- seed ---------------------------------- */

function seedPages(): Record<string, Page> {
  const pages: Record<string, Page> = {};
  const add = (p: Page) => { pages[p.id] = p; return p; };

  const gettingStarted = add(newPage({
    title: 'Getting Started',
    icon: '👋',
    order: 0,
    blocks: [
      newBlock({ type: 'text', content: 'Welcome to Nottion — a faithful Notion clone!' }),
      newBlock({ type: 'text', content: '' }),
      newBlock({ type: 'text', content: 'Here are the basics:' }),
      newBlock({ type: 'todo', content: 'Click anywhere and just start typing', checked: true }),
      newBlock({ type: 'todo', content: 'Hit <b>/</b> to see all the types of content you can add — headers, lists, toggles, and more' }),
      newBlock({ type: 'todo', content: 'Highlight any text, and use the menu that pops up to <b>style</b> <i>your</i> <u>writing</u> <code>however</code> you like' }),
      newBlock({ type: 'todo', content: 'See the <code>⋮⋮</code> to the left of this checkbox on hover? Click and drag to move this line' }),
      newBlock({ type: 'todo', content: 'Click the <code>+ New page</code> button at the bottom of your sidebar to add a new page' }),
      newBlock({ type: 'toggle', content: 'This is a toggle block. Click the little triangle to see more useful tips!', collapsed: false }),
      newBlock({ type: 'text', content: 'Use <code>⌘ + K</code> to quickly search and jump between pages.', indent: 1 }),
      newBlock({ type: 'text', content: 'Use <code>⌘ + Shift + L</code> to switch between light and dark mode.', indent: 1 }),
      newBlock({ type: 'text', content: 'Type <code>#</code>, <code>##</code>, <code>-</code>, <code>[]</code> or <code>&gt;</code> followed by space for instant markdown formatting.', indent: 1 }),
      newBlock({ type: 'divider', content: '' }),
      newBlock({ type: 'callout', content: '<b>Tip:</b> hover over this page title and try adding an icon or a cover image.', icon: '💡' }),
      newBlock({ type: 'text', content: '' }),
      newBlock({ type: 'h3', content: 'Have a question?' }),
      newBlock({ type: 'text', content: 'Press <code>?</code> in the bottom right corner for keyboard shortcuts.' }),
    ],
  }));

  const tasks = add(newPage({
    title: 'Task List',
    icon: '✔️',
    order: 1,
    blocks: [
      newBlock({ type: 'text', content: 'Use this page to track your daily tasks.' }),
      newBlock({ type: 'h2', content: 'Today' }),
      newBlock({ type: 'todo', content: 'Morning standup', checked: true }),
      newBlock({ type: 'todo', content: 'Review pull requests' }),
      newBlock({ type: 'todo', content: 'Ship the new editor' }),
      newBlock({ type: 'h2', content: 'Upcoming' }),
      newBlock({ type: 'todo', content: 'Plan next sprint' }),
      newBlock({ type: 'todo', content: 'Write project update' }),
    ],
  }));

  const journal = add(newPage({
    title: 'Journal',
    icon: '📔',
    order: 2,
    blocks: [
      newBlock({ type: 'callout', content: 'Daily reflections and notes. Press <code>/</code> to add a new entry template.', icon: '🖋️' }),
      newBlock({ type: 'h2', content: 'June 10, 2026' }),
      newBlock({ type: 'bullet', content: 'Built a Notion clone in an afternoon' }),
      newBlock({ type: 'bullet', content: 'It has dark mode, slash commands, and drag & drop' }),
      newBlock({ type: 'quote', content: 'The best way to predict the future is to invent it.' }),
    ],
  }));

  const reading = add(newPage({
    title: 'Reading List',
    icon: '📚',
    order: 3,
    blocks: [
      newBlock({ type: 'h2', content: 'Currently reading' }),
      newBlock({ type: 'bullet', content: '<b>Snow Crash</b> — Neal Stephenson' }),
      newBlock({ type: 'h2', content: 'Up next' }),
      newBlock({ type: 'bullet', content: 'The Mythical Man-Month' }),
      newBlock({ type: 'bullet', content: 'Thinking, Fast and Slow' }),
      newBlock({ type: 'numbered', content: 'Finish one book per month' }),
      newBlock({ type: 'numbered', content: 'Take notes in the child page' }),
    ],
  }));

  add(newPage({
    title: 'Book Notes',
    icon: '📝',
    parentId: reading.id,
    order: 0,
    blocks: [
      newBlock({ type: 'h1', content: 'Snow Crash' }),
      newBlock({ type: 'text', content: 'Notes and highlights go here…' }),
    ],
  }));

  const travel = add(newPage({
    title: 'Travel Plans',
    icon: '🗺️',
    order: 4,
    cover: 'linear-gradient(135deg, rgb(133, 168, 209) 0%, rgb(99, 130, 176) 100%)',
    blocks: [
      newBlock({ type: 'text', content: 'Places to go, things to see.' }),
      newBlock({ type: 'toggle', content: 'Packing checklist', collapsed: true }),
      newBlock({ type: 'todo', content: 'Passport', indent: 1 }),
      newBlock({ type: 'todo', content: 'Chargers', indent: 1 }),
      newBlock({ type: 'todo', content: 'Camera', indent: 1 }),
    ],
  }));

  add(newPage({
    title: 'Tokyo Trip',
    icon: '🗼',
    parentId: travel.id,
    order: 0,
    blocks: [
      newBlock({ type: 'h2', content: 'Itinerary' }),
      newBlock({ type: 'numbered', content: 'Shibuya crossing & coffee' }),
      newBlock({ type: 'numbered', content: 'TeamLab Planets' }),
      newBlock({ type: 'numbered', content: 'Day trip to Hakone' }),
    ],
  }));

  return pages;
}

/* ---------------------------------- store --------------------------------- */

interface AppState {
  pages: Record<string, Page>;
  currentPageId: string | null;
  view: 'page' | 'home';
  userName: string;
  theme: Theme;
  sidebarOpen: boolean;
  sidebarWidth: number;
  expanded: Record<string, boolean>;
  focusRequest: FocusRequest | null;
  searchOpen: boolean;
  settingsOpen: boolean;

  setTheme: (t: Theme) => void;
  setUserName: (n: string) => void;
  toggleSidebar: () => void;
  setSidebarWidth: (w: number) => void;
  setSearchOpen: (v: boolean) => void;
  setSettingsOpen: (v: boolean) => void;
  toggleExpanded: (id: string) => void;

  openPage: (id: string) => void;
  goHome: () => void;
  createPage: (opts?: Partial<Page>) => string;
  updatePage: (id: string, patch: Partial<Page>) => void;
  trashPage: (id: string) => void;
  restorePage: (id: string) => void;
  deletePagePermanently: (id: string) => void;
  duplicatePage: (id: string) => string | null;
  toggleFavorite: (id: string) => void;
  movePage: (id: string, parentId: string | null, index: number) => void;

  updateBlock: (pageId: string, blockId: string, patch: Partial<Block>) => void;
  insertBlocks: (pageId: string, index: number, blocks: Block[], focus?: FocusRequest) => void;
  removeBlock: (pageId: string, blockId: string, focus?: FocusRequest | null) => void;
  moveBlock: (pageId: string, blockId: string, toIndex: number) => void;
  turnInto: (pageId: string, blockId: string, type: BlockType) => void;
  setFocusRequest: (f: FocusRequest | null) => void;
}

const touch = (p: Page): Page => ({ ...p, updatedAt: Date.now() });

const descendantsOf = (pages: Record<string, Page>, id: string): string[] => {
  const out: string[] = [];
  const walk = (pid: string) => {
    Object.values(pages).forEach((p) => {
      if (p.parentId === pid) { out.push(p.id); walk(p.id); }
    });
  };
  walk(id);
  return out;
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      pages: seedPages(),
      currentPageId: null,
      view: 'home',
      userName: 'Nader',
      theme: 'system',
      sidebarOpen: true,
      sidebarWidth: 248,
      expanded: {},
      focusRequest: null,
      searchOpen: false,
      settingsOpen: false,

      setTheme: (theme) => set({ theme }),
      setUserName: (userName) => set({ userName }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarWidth: (sidebarWidth) => set({ sidebarWidth }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
      toggleExpanded: (id) => set((s) => ({ expanded: { ...s.expanded, [id]: !s.expanded[id] } })),

      openPage: (id) =>
        set((s) => {
          const page = s.pages[id];
          if (!page) return {};
          return {
            currentPageId: id,
            view: 'page',
            pages: { ...s.pages, [id]: { ...page, lastVisited: Date.now() } },
          };
        }),

      goHome: () => set({ view: 'home', currentPageId: null }),

      createPage: (opts = {}) => {
        const siblings = Object.values(get().pages).filter((p) => p.parentId === (opts.parentId ?? null));
        const page = newPage({ order: siblings.length, ...opts });
        set((s) => ({
          pages: { ...s.pages, [page.id]: page },
          expanded: page.parentId ? { ...s.expanded, [page.parentId]: true } : s.expanded,
        }));
        return page.id;
      },

      updatePage: (id, patch) =>
        set((s) => {
          const page = s.pages[id];
          if (!page) return {};
          return { pages: { ...s.pages, [id]: touch({ ...page, ...patch }) } };
        }),

      trashPage: (id) =>
        set((s) => {
          const ids = [id, ...descendantsOf(s.pages, id)];
          const pages = { ...s.pages };
          ids.forEach((pid) => { pages[pid] = { ...pages[pid], inTrash: true }; });
          const leavingCurrent = s.currentPageId && ids.includes(s.currentPageId);
          return {
            pages,
            ...(leavingCurrent ? { view: 'home' as const, currentPageId: null } : {}),
          };
        }),

      restorePage: (id) =>
        set((s) => {
          const ids = [id, ...descendantsOf(s.pages, id)];
          const pages = { ...s.pages };
          ids.forEach((pid) => { pages[pid] = { ...pages[pid], inTrash: false }; });
          const page = pages[id];
          // if the parent is still trashed, move to root
          if (page.parentId && pages[page.parentId]?.inTrash) {
            pages[id] = { ...page, parentId: null };
          }
          return { pages };
        }),

      deletePagePermanently: (id) =>
        set((s) => {
          const ids = new Set([id, ...descendantsOf(s.pages, id)]);
          const pages: Record<string, Page> = {};
          Object.values(s.pages).forEach((p) => { if (!ids.has(p.id)) pages[p.id] = p; });
          return { pages };
        }),

      duplicatePage: (id) => {
        const src = get().pages[id];
        if (!src) return null;
        const copy = newPage({
          ...src,
          id: uid(),
          title: src.title ? `${src.title} (1)` : '',
          blocks: src.blocks.map((b) => ({ ...b, id: uid() })),
          favorite: false,
          order: src.order + 0.5,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
        set((s) => ({ pages: { ...s.pages, [copy.id]: copy } }));
        return copy.id;
      },

      toggleFavorite: (id) =>
        set((s) => {
          const page = s.pages[id];
          if (!page) return {};
          return { pages: { ...s.pages, [id]: { ...page, favorite: !page.favorite } } };
        }),

      movePage: (id, parentId, index) =>
        set((s) => {
          if (id === parentId) return {};
          // prevent moving into own descendant
          if (parentId && descendantsOf(s.pages, id).includes(parentId)) return {};
          const pages = { ...s.pages };
          const siblings = Object.values(pages)
            .filter((p) => p.parentId === parentId && p.id !== id && !p.inTrash)
            .sort((a, b) => a.order - b.order);
          siblings.splice(Math.max(0, Math.min(index, siblings.length)), 0, { ...pages[id], parentId });
          siblings.forEach((p, i) => { pages[p.id] = { ...p, order: i }; });
          return { pages, expanded: parentId ? { ...s.expanded, [parentId]: true } : s.expanded };
        }),

      updateBlock: (pageId, blockId, patch) =>
        set((s) => {
          const page = s.pages[pageId];
          if (!page) return {};
          const blocks = page.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b));
          return { pages: { ...s.pages, [pageId]: touch({ ...page, blocks }) } };
        }),

      insertBlocks: (pageId, index, blocksToAdd, focus) =>
        set((s) => {
          const page = s.pages[pageId];
          if (!page) return {};
          const blocks = [...page.blocks];
          blocks.splice(index, 0, ...blocksToAdd);
          return {
            pages: { ...s.pages, [pageId]: touch({ ...page, blocks }) },
            ...(focus ? { focusRequest: focus } : {}),
          };
        }),

      removeBlock: (pageId, blockId, focus) =>
        set((s) => {
          const page = s.pages[pageId];
          if (!page) return {};
          const blocks = page.blocks.filter((b) => b.id !== blockId);
          if (blocks.length === 0) blocks.push(newBlock());
          return {
            pages: { ...s.pages, [pageId]: touch({ ...page, blocks }) },
            ...(focus !== undefined && focus !== null ? { focusRequest: focus } : {}),
          };
        }),

      moveBlock: (pageId, blockId, toIndex) =>
        set((s) => {
          const page = s.pages[pageId];
          if (!page) return {};
          const from = page.blocks.findIndex((b) => b.id === blockId);
          if (from < 0) return {};
          // move the block together with its indented subtree (toggle children)
          let end = from + 1;
          while (end < page.blocks.length && page.blocks[end].indent > page.blocks[from].indent) end++;
          if (toIndex > from && toIndex < end) return {}; // dropping inside own subtree
          const blocks = [...page.blocks];
          const slice = blocks.splice(from, end - from);
          const target = toIndex > from ? toIndex - slice.length : toIndex;
          blocks.splice(Math.max(0, Math.min(target, blocks.length)), 0, ...slice);
          return { pages: { ...s.pages, [pageId]: touch({ ...page, blocks }) } };
        }),

      turnInto: (pageId, blockId, type) =>
        set((s) => {
          const page = s.pages[pageId];
          if (!page) return {};
          const blocks = page.blocks.map((b) => {
            if (b.id !== blockId) return b;
            const next: Block = { ...b, type };
            if (type === 'callout' && !next.icon) next.icon = '💡';
            if (type === 'todo' && next.checked === undefined) next.checked = false;
            if (type === 'toggle' && next.collapsed === undefined) next.collapsed = false;
            if (type === 'divider') next.content = '';
            return next;
          });
          return { pages: { ...s.pages, [pageId]: touch({ ...page, blocks }) } };
        }),

      setFocusRequest: (focusRequest) => set({ focusRequest }),
    }),
    {
      name: 'nottion-data',
      version: 1,
      partialize: (s) => ({
        pages: s.pages,
        currentPageId: s.currentPageId,
        view: s.view,
        userName: s.userName,
        theme: s.theme,
        sidebarOpen: s.sidebarOpen,
        sidebarWidth: s.sidebarWidth,
        expanded: s.expanded,
      }),
    }
  )
);

/* -------------------------------- selectors -------------------------------- */

export const childrenOf = (pages: Record<string, Page>, parentId: string | null) =>
  Object.values(pages)
    .filter((p) => p.parentId === parentId && !p.inTrash)
    .sort((a, b) => a.order - b.order);

export const breadcrumbsFor = (pages: Record<string, Page>, id: string): Page[] => {
  const chain: Page[] = [];
  let cur: Page | undefined = pages[id];
  while (cur) {
    chain.unshift(cur);
    cur = cur.parentId ? pages[cur.parentId] : undefined;
  }
  return chain;
};

export const pageWordCount = (page: Page) => {
  const div = document.createElement('div');
  const text = page.blocks
    .map((b) => { div.innerHTML = b.content; return div.textContent || ''; })
    .join(' ');
  return (page.title + ' ' + text).trim().split(/\s+/).filter(Boolean).length;
};

export const relativeTime = (ts: number) => {
  if (!ts) return '';
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'yesterday';
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};
