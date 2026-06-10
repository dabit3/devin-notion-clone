export type BlockType =
  | 'text'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'todo'
  | 'bullet'
  | 'numbered'
  | 'toggle'
  | 'quote'
  | 'divider'
  | 'callout'
  | 'code'
  | 'image'
  | 'table';

export type BlockColor =
  | 'default'
  | 'gray' | 'brown' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink' | 'red'
  | 'gray_bg' | 'brown_bg' | 'orange_bg' | 'yellow_bg' | 'green_bg' | 'blue_bg' | 'purple_bg' | 'pink_bg' | 'red_bg';

export interface Block {
  id: string;
  type: BlockType;
  content: string; // html
  indent: number;
  checked?: boolean; // todo
  collapsed?: boolean; // toggle
  color?: BlockColor;
  icon?: string; // callout emoji
  lang?: string; // code language
  url?: string; // image
  rows?: string[][]; // table cells
  headerRow?: boolean; // table
}

export type PageFont = 'default' | 'serif' | 'mono';

export interface Page {
  id: string;
  parentId: string | null;
  title: string;
  icon: string | null;
  cover: string | null; // css background value
  coverY: number; // 0-100 background-position-y
  blocks: Block[];
  favorite: boolean;
  inTrash: boolean;
  smallText: boolean;
  fullWidth: boolean;
  locked: boolean;
  font: PageFont;
  createdAt: number;
  updatedAt: number;
  lastVisited: number;
  order: number;
}

export interface FocusRequest {
  blockId: string;
  pos: 'start' | 'end' | number;
}

export type Theme = 'light' | 'dark' | 'system';
