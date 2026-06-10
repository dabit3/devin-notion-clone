import type { ReactNode } from 'react';
import type { BlockType } from './types';
import { ImageIcon, TableIcon } from './icons';

export interface BlockMeta {
  type: BlockType;
  title: string;
  desc: string;
  keywords: string;
  thumb: ReactNode;
}

const glyph = (text: string, style: React.CSSProperties = {}) => (
  <span style={{ fontFamily: 'var(--font-serif)', ...style }}>{text}</span>
);

export const BLOCK_META: BlockMeta[] = [
  { type: 'text', title: 'Text', desc: 'Just start writing with plain text.', keywords: 'text plain paragraph p', thumb: glyph('Aa', { fontSize: 15 }) },
  { type: 'h1', title: 'Heading 1', desc: 'Big section heading.', keywords: 'heading h1 one title big #', thumb: glyph('H1', { fontSize: 14, fontWeight: 600 }) },
  { type: 'h2', title: 'Heading 2', desc: 'Medium section heading.', keywords: 'heading h2 two subtitle ##', thumb: glyph('H2', { fontSize: 14, fontWeight: 600 }) },
  { type: 'h3', title: 'Heading 3', desc: 'Small section heading.', keywords: 'heading h3 three ###', thumb: glyph('H3', { fontSize: 14, fontWeight: 600 }) },
  {
    type: 'todo', title: 'To-do list', desc: 'Track tasks with a to-do list.', keywords: 'todo task checkbox check []',
    thumb: (
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{ width: 11, height: 11, border: '1.3px solid currentColor', borderRadius: 2, display: 'inline-block' }} />
        <span style={{ width: 12, height: 2, background: 'currentColor', opacity: 0.5, borderRadius: 1 }} />
      </span>
    ),
  },
  { type: 'bullet', title: 'Bulleted list', desc: 'Create a simple bulleted list.', keywords: 'bullet list unordered point -', thumb: glyph('•', { fontSize: 22, lineHeight: 0 }) },
  { type: 'numbered', title: 'Numbered list', desc: 'Create a list with numbering.', keywords: 'numbered list ordered 1.', thumb: glyph('1.', { fontSize: 14 }) },
  { type: 'toggle', title: 'Toggle list', desc: 'Toggles can hide and show content.', keywords: 'toggle collapse expand arrow >', thumb: glyph('▸', { fontSize: 16 }) },
  { type: 'quote', title: 'Quote', desc: 'Capture a quote.', keywords: 'quote blockquote citation "', thumb: glyph('“', { fontSize: 24, lineHeight: 0, marginTop: 10 }) },
  { type: 'divider', title: 'Divider', desc: 'Visually divide blocks.', keywords: 'divider line separator hr ---', thumb: glyph('—', { fontSize: 16 }) },
  { type: 'callout', title: 'Callout', desc: 'Make writing stand out.', keywords: 'callout note info banner', thumb: glyph('💡', { fontSize: 14 }) },
  { type: 'code', title: 'Code', desc: 'Capture a code snippet.', keywords: 'code snippet programming ```', thumb: glyph('</>', { fontFamily: 'var(--font-code)', fontSize: 11 }) },
  { type: 'image', title: 'Image', desc: 'Embed an image with a link.', keywords: 'image picture photo img media', thumb: <ImageIcon size={17} /> },
  { type: 'table', title: 'Table', desc: 'Add a simple table to this page.', keywords: 'table grid cells rows columns', thumb: <TableIcon size={17} /> },
];

export const TURN_INTO_TYPES: BlockType[] = [
  'text', 'h1', 'h2', 'h3', 'todo', 'bullet', 'numbered', 'toggle', 'quote', 'callout', 'code',
];

export const COLOR_OPTIONS: { name: string; key: string }[] = [
  { name: 'Default', key: 'default' },
  { name: 'Gray', key: 'gray' },
  { name: 'Brown', key: 'brown' },
  { name: 'Orange', key: 'orange' },
  { name: 'Yellow', key: 'yellow' },
  { name: 'Green', key: 'green' },
  { name: 'Blue', key: 'blue' },
  { name: 'Purple', key: 'purple' },
  { name: 'Pink', key: 'pink' },
  { name: 'Red', key: 'red' },
];

export const CODE_LANGS = [
  'Plain text', 'Bash', 'C', 'C++', 'C#', 'CSS', 'Go', 'GraphQL', 'HTML', 'Java',
  'JavaScript', 'JSON', 'Kotlin', 'Markdown', 'PHP', 'Python', 'Ruby', 'Rust',
  'SQL', 'Swift', 'TypeScript', 'YAML',
];
