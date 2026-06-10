import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface Anchor {
  x: number;
  y: number;
}

interface PopoverProps {
  anchor: Anchor;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  /** keep menu open when clicking inside elements matching this selector */
  ignoreSelector?: string;
}

/** Fixed-position popover that clamps to the viewport and closes on outside click / Escape */
export function Popover({ anchor, onClose, children, className = '', ignoreSelector }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: anchor.x, top: anchor.y });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let left = anchor.x;
    let top = anchor.y;
    if (left + rect.width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - rect.width - 8);
    if (top + rect.height > window.innerHeight - 8) top = Math.max(8, anchor.y - rect.height - 30);
    setPos({ left, top });
  }, [anchor.x, anchor.y]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (ref.current && !ref.current.contains(target)) {
        if (ignoreSelector && target.closest(ignoreSelector)) return;
        onClose();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [onClose, ignoreSelector]);

  return createPortal(
    <div ref={ref} className={`popover ${className}`} style={{ left: pos.left, top: pos.top }}>
      {children}
    </div>,
    document.body
  );
}

/** position helper: anchor below a DOM element */
export const anchorBelow = (el: HTMLElement | null, dx = 0, dy = 4): Anchor => {
  if (!el) return { x: 100, y: 100 };
  const r = el.getBoundingClientRect();
  return { x: r.left + dx, y: r.bottom + dy };
};
