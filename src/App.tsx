import { useEffect } from 'react';
import { useStore } from './store';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Editor } from './components/Editor';
import { HomeView } from './components/HomeView';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { HelpButton } from './components/HelpButton';
import { ToastHost } from './components/Toast';

export default function App() {
  const theme = useStore((s) => s.theme);
  const view = useStore((s) => s.view);
  const currentPageId = useStore((s) => s.currentPageId);
  const page = useStore((s) => (s.currentPageId ? s.pages[s.currentPageId] ?? null : null));

  /* theme */
  useEffect(() => {
    const apply = () => {
      const resolved =
        theme === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
          : theme;
      document.documentElement.setAttribute('data-theme', resolved);
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  /* global shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const s = useStore.getState();
      if (mod && (e.key === 'k' || e.key === 'p') && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        s.setSearchOpen(!s.searchOpen);
      } else if (mod && e.key === '\\') {
        e.preventDefault();
        s.toggleSidebar();
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        const resolved =
          s.theme === 'system'
            ? window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
            : s.theme;
        s.setTheme(resolved === 'dark' ? 'light' : 'dark');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* if current page was deleted/missing, go home */
  useEffect(() => {
    if (view === 'page' && (!page || page.inTrash)) {
      if (!page) useStore.getState().goHome();
    }
  }, [view, page]);

  useEffect(() => {
    if (view === 'home') document.title = 'Home';
  }, [view]);

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar page={view === 'page' ? page : null} />
        {view === 'page' && page ? <Editor page={page} /> : <HomeView />}
      </div>
      <SearchModal />
      <SettingsModal />
      <HelpButton />
      <ToastHost />
    </div>
  );
}
