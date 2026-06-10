import { useMemo } from 'react';
import { newBlock, relativeTime, useStore } from '../store';
import { PageIcon, PlusIcon } from '../icons';

export function HomeView() {
  const pages = useStore((s) => s.pages);
  const userName = useStore((s) => s.userName);
  const openPage = useStore((s) => s.openPage);
  const createPage = useStore((s) => s.createPage);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 5) return 'Good night';
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const recent = useMemo(
    () =>
      Object.values(pages)
        .filter((p) => !p.inTrash)
        .sort((a, b) => (b.lastVisited || b.updatedAt) - (a.lastVisited || a.updatedAt))
        .slice(0, 11),
    [pages]
  );

  return (
    <div className="home-view">
      <div className="home-inner">
        <div className="home-greeting">
          {greeting}, {userName}
        </div>

        <div className="home-section">
          <div className="home-section-label">
            <span style={{ display: 'inline-flex' }}>🕐</span> Recently visited
          </div>
          <div className="home-cards">
            {recent.map((p) => (
              <div key={p.id} className="home-card" onClick={() => openPage(p.id)}>
                <div
                  className="home-card-banner"
                  style={p.cover ? { background: p.cover, backgroundSize: 'cover' } : undefined}
                >
                  <span className="home-card-icon">
                    {p.icon ?? <PageIcon size={22} style={{ display: 'inline-block', color: 'var(--text-tertiary)' }} />}
                  </span>
                </div>
                <div className="home-card-body">
                  <div className="home-card-title">{p.title || 'Untitled'}</div>
                  <div className="home-card-time">{relativeTime(p.lastVisited || p.updatedAt)}</div>
                </div>
              </div>
            ))}
            <div
              className="home-card new-card"
              onClick={() => {
                const id = createPage({ blocks: [newBlock()] });
                openPage(id);
              }}
            >
              <PlusIcon size={15} /> New page
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
