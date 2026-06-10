import { useState } from 'react';
import { Popover } from './Popover';

const SHORTCUTS: [string, string[]][] = [
  ['Search', ['⌘', 'K']],
  ['Toggle sidebar', ['⌘', '\\']],
  ['Light / dark mode', ['⌘', '⇧', 'L']],
  ['New block menu', ['/']],
  ['Bold', ['⌘', 'B']],
  ['Italic', ['⌘', 'I']],
  ['Underline', ['⌘', 'U']],
  ['Inline code', ['⌘', 'E']],
  ['Strikethrough', ['⌘', '⇧', 'S']],
  ['Check to-do', ['⌘', '↵']],
  ['Indent block', ['⇥']],
  ['Outdent block', ['⇧', '⇥']],
  ['Turn into text…heading', ['⌘', '⌥', '0-3']],
  ['Markdown', ['#', '-', '[]', '>', '"', '```']],
];

export function HelpButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="help-btn" title="Help & shortcuts" onClick={() => setOpen(true)}>?</button>
      {open && (
        <Popover
          anchor={{ x: window.innerWidth - 360, y: window.innerHeight - 480 }}
          onClose={() => setOpen(false)}
          className="help-pop"
        >
          <div className="menu">
            <div className="menu-heading">Keyboard shortcuts</div>
            {SHORTCUTS.map(([label, keys]) => (
              <div key={label} className="shortcut-row">
                <span>{label}</span>
                <span className="keys">
                  {keys.map((k, i) => <kbd key={i}>{k}</kbd>)}
                </span>
              </div>
            ))}
          </div>
        </Popover>
      )}
    </>
  );
}
