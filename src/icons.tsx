import type { CSSProperties } from 'react';

interface IconProps {
  size?: number;
  style?: CSSProperties;
  className?: string;
}

const base = (size = 16) => ({
  width: size,
  height: size,
  display: 'block' as const,
  flexShrink: 0,
});

type P = IconProps;

export const SearchIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 20 20" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
    <path d="M13.5 13.5L17.5 17.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const HomeIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 20 20" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M3.5 8.5L10 3l6.5 5.5V16a1 1 0 0 1-1 1h-3.6v-4.4H8.1V17H4.5a1 1 0 0 1-1-1V8.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const InboxIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 20 20" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M3 11.5L5.2 4.8A1 1 0 0 1 6.15 4h7.7a1 1 0 0 1 .95.8L17 11.5V15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M3 11.5h4l1 2h4l1-2h4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const SettingsIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 24 24" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
    <path
      d="M12 2.8l1.2 2.4 2.6.5 2-1.7 1.7 1.7-1.7 2 .5 2.6 2.4 1.2-1.1 2.2-2.6-.2-1.8 2 .4 2.6-2.3 1-1.6-2.1h-2.6l-1.6 2.1-2.3-1 .4-2.6-1.8-2-2.6.2L2.7 12l2.4-1.2.5-2.6-1.7-2 1.7-1.7 2 1.7 2.6-.5L11.4 2.8z"
      stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"
    />
  </svg>
);

export const TrashIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 20 20" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M4 5.5h12M8.5 3.5h3M5.5 5.5l.8 10.2a1 1 0 0 0 1 .9h5.4a1 1 0 0 0 1-.9l.8-10.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8.3 8.5v5M11.7 8.5v5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const TemplateIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 20 20" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <rect x="3.5" y="3.5" width="13" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3.5 7.5h13M7.5 7.5V16.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const PlusIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const ChevronRightIcon = ({ size = 14, ...p }: P) => (
  <svg viewBox="0 0 14 14" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronDownIcon = ({ size = 14, ...p }: P) => (
  <svg viewBox="0 0 14 14" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronsLeftIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 20 20" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M11 5l-5 5 5 5M16 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const MenuIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 20 20" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const DotsIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" style={{ ...base(size), ...p.style }} className={p.className}>
    <circle cx="3.4" cy="8" r="1.3" />
    <circle cx="8" cy="8" r="1.3" />
    <circle cx="12.6" cy="8" r="1.3" />
  </svg>
);

export const DragIcon = ({ size = 14, ...p }: P) => (
  <svg viewBox="0 0 10 16" fill="currentColor" style={{ width: size * 0.62, height: size, display: 'block', flexShrink: 0, ...p.style }} className={p.className}>
    <circle cx="3" cy="3" r="1.4" />
    <circle cx="7" cy="3" r="1.4" />
    <circle cx="3" cy="8" r="1.4" />
    <circle cx="7" cy="8" r="1.4" />
    <circle cx="3" cy="13" r="1.4" />
    <circle cx="7" cy="13" r="1.4" />
  </svg>
);

export const StarIcon = ({ size = 17, filled = false, ...p }: P & { filled?: boolean }) => (
  <svg viewBox="0 0 20 20" fill={filled ? 'rgb(246, 192, 80)' : 'none'} style={{ ...base(size), ...p.style }} className={p.className}>
    <path
      d="M10 2.8l2.2 4.5 4.9.7-3.6 3.5.9 4.9L10 14.1l-4.4 2.3.9-4.9L2.9 8l4.9-.7L10 2.8z"
      stroke={filled ? 'rgb(246, 192, 80)' : 'currentColor'} strokeWidth="1.4" strokeLinejoin="round"
    />
  </svg>
);

export const PageIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M4 2.5h5.5L12.5 6v7.5a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M9.5 2.5V6H13" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M5.5 9h5M5.5 11.5h3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const ComposeIcon = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 20 20" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M9 4H5a1.5 1.5 0 0 0-1.5 1.5V15A1.5 1.5 0 0 0 5 16.5h9.5A1.5 1.5 0 0 0 16 15v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M14.7 3.3a1.6 1.6 0 0 1 2.3 2.3L10.5 12l-3 .7.7-3 6.5-6.4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const CopyIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1" stroke="currentColor" strokeWidth="1.3" />
    <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

export const LinkIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M6.5 9.5l3-3M5 7.5L3.6 8.9a2.4 2.4 0 0 0 3.4 3.4L8.5 11M11 8.5l1.4-1.4a2.4 2.4 0 1 0-3.4-3.4L7.5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const RestoreIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M3 7a5 5 0 1 1 1.5 3.5M3 7V3.5M3 7h3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const XIcon = ({ size = 14, ...p }: P) => (
  <svg viewBox="0 0 14 14" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const CheckIcon = ({ size = 12, ...p }: P) => (
  <svg viewBox="0 0 14 14" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LockIcon = ({ size = 14, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <rect x="3.5" y="7" width="9" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

export const UnlockIcon = ({ size = 14, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <rect x="3.5" y="7" width="9" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 4.9-.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const ImageIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <rect x="2.5" y="3.5" width="11" height="9" rx="1" stroke="currentColor" strokeWidth="1.3" />
    <circle cx="6" cy="7" r="1.1" fill="currentColor" />
    <path d="M3.5 11.5l3-3 2 2 2.5-2.5 1.5 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

export const TableIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <rect x="2.5" y="2.5" width="11" height="11" rx="1" stroke="currentColor" strokeWidth="1.3" />
    <path d="M2.5 6.5h11M2.5 10h11M7 6.5V13.5" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

export const ArrowUpDownIcon = ({ size = 14, ...p }: P) => (
  <svg viewBox="0 0 14 14" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <path d="M4.5 5.5L7 3l2.5 2.5M4.5 8.5L7 11l2.5-2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const HelpIcon = ({ size = 16, ...p }: P) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ ...base(size), ...p.style }} className={p.className}>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3" />
    <path d="M6.3 6.2A1.8 1.8 0 1 1 8.6 8c-.5.3-.6.6-.6 1.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="8" cy="11.2" r="0.8" fill="currentColor" />
  </svg>
);
