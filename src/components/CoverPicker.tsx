import { Anchor, Popover } from './Popover';
import { COVER_GROUPS } from '../data/covers';

interface Props {
  anchor: Anchor;
  onClose: () => void;
  onSelect: (cover: string) => void;
  onRemove: () => void;
}

export function CoverPicker({ anchor, onClose, onSelect, onRemove }: Props) {
  return (
    <Popover anchor={anchor} onClose={onClose} className="cover-picker">
      <div className="emoji-head" style={{ justifyContent: 'flex-end' }}>
        <button className="emoji-action" onClick={() => { onRemove(); onClose(); }}>Remove</button>
      </div>
      <div className="cover-picker-scroll">
        {COVER_GROUPS.map((group) => (
          <div key={group.name}>
            <div className="emoji-cat-label">{group.name}</div>
            <div className="cover-grid">
              {group.covers.map((c) => (
                <button
                  key={c.name}
                  className="cover-swatch"
                  title={c.name}
                  style={{ background: c.value }}
                  onClick={() => { onSelect(c.value); onClose(); }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Popover>
  );
}
