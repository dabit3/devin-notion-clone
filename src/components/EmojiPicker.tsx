import { useMemo, useState } from 'react';
import { Anchor, Popover } from './Popover';
import { EMOJI_CATEGORIES, ALL_EMOJIS, randomEmoji } from '../data/emojis';

interface Props {
  anchor: Anchor;
  onClose: () => void;
  onSelect: (emoji: string) => void;
  onRemove?: () => void;
}

export function EmojiPicker({ anchor, onClose, onSelect, onRemove }: Props) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return ALL_EMOJIS.filter(([, kw]) => kw.includes(q)).slice(0, 72);
  }, [query]);

  const pick = (e: string) => {
    onSelect(e);
    onClose();
  };

  return (
    <Popover anchor={anchor} onClose={onClose} className="emoji-picker">
      <div className="emoji-head">
        <input
          autoFocus
          className="emoji-search"
          placeholder="Filter…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="emoji-action" onClick={() => pick(randomEmoji())}>Random</button>
        {onRemove && (
          <button className="emoji-action" onClick={() => { onRemove(); onClose(); }}>Remove</button>
        )}
      </div>
      <div className="emoji-grid-wrap">
        {filtered ? (
          filtered.length > 0 ? (
            <div className="emoji-grid">
              {filtered.map(([e], i) => (
                <button key={e + i} className="emoji-cell" onClick={() => pick(e)}>{e}</button>
              ))}
            </div>
          ) : (
            <div className="search-empty">No results</div>
          )
        ) : (
          EMOJI_CATEGORIES.map((cat) => (
            <div key={cat.name}>
              <div className="emoji-cat-label">{cat.name}</div>
              <div className="emoji-grid">
                {cat.emojis.map(([e], i) => (
                  <button key={e + i} className="emoji-cell" onClick={() => pick(e)}>{e}</button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </Popover>
  );
}
