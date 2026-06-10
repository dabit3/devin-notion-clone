/* Caret + contentEditable helpers */

export const serializeRange = (frag: DocumentFragment): string => {
  const div = document.createElement('div');
  div.appendChild(frag);
  return div.innerHTML;
};

export const textLen = (el: HTMLElement) => (el.textContent || '').length;

export const getCaretOffset = (el: HTMLElement): number => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return 0;
  const range = sel.getRangeAt(0);
  if (!el.contains(range.startContainer)) return 0;
  const pre = document.createRange();
  pre.selectNodeContents(el);
  pre.setEnd(range.startContainer, range.startOffset);
  return pre.toString().length;
};

export const caretAtStart = (el: HTMLElement) => getCaretOffset(el) === 0;
export const caretAtEnd = (el: HTMLElement) => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  const range = sel.getRangeAt(0);
  if (!el.contains(range.endContainer)) return false;
  const post = document.createRange();
  post.selectNodeContents(el);
  post.setStart(range.endContainer, range.endOffset);
  return post.toString().length === 0;
};

export const placeCaret = (el: HTMLElement, pos: 'start' | 'end' | number) => {
  el.focus();
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  if (pos === 'start') {
    range.selectNodeContents(el);
    range.collapse(true);
  } else if (pos === 'end') {
    range.selectNodeContents(el);
    range.collapse(false);
  } else {
    // walk text nodes to find offset
    let remaining = pos;
    let found = false;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const len = node.textContent?.length ?? 0;
      if (remaining <= len) {
        range.setStart(node, remaining);
        range.collapse(true);
        found = true;
        break;
      }
      remaining -= len;
      node = walker.nextNode();
    }
    if (!found) {
      range.selectNodeContents(el);
      range.collapse(false);
    }
  }
  sel.removeAllRanges();
  sel.addRange(range);
};

/** Split element content at caret; returns [beforeHTML, afterHTML] */
export const splitAtCaret = (el: HTMLElement): [string, string] => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return [el.innerHTML, ''];
  const range = sel.getRangeAt(0);
  const before = document.createRange();
  before.selectNodeContents(el);
  before.setEnd(range.startContainer, range.startOffset);
  const after = document.createRange();
  after.selectNodeContents(el);
  after.setStart(range.endContainer, range.endOffset);
  return [serializeRange(before.cloneContents()), serializeRange(after.cloneContents())];
};

/** Get caret rect for positioning menus */
export const getCaretRect = (): DOMRect | null => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0).cloneRange();
  range.collapse(true);
  let rect = range.getBoundingClientRect();
  if (rect.x === 0 && rect.y === 0) {
    // empty element: use the element rect
    const node = range.startContainer;
    const el = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    if (el) rect = el.getBoundingClientRect();
  }
  return rect;
};

/** Is the caret visually on the first/last line of the element */
export const caretOnFirstLine = (el: HTMLElement): boolean => {
  if (caretAtStart(el)) return true;
  const rect = getCaretRect();
  if (!rect || rect.height === 0) return true;
  const elRect = el.getBoundingClientRect();
  return rect.top - elRect.top < rect.height * 0.9;
};

export const caretOnLastLine = (el: HTMLElement): boolean => {
  if (caretAtEnd(el)) return true;
  const rect = getCaretRect();
  if (!rect || rect.height === 0) return true;
  const elRect = el.getBoundingClientRect();
  return elRect.bottom - rect.bottom < rect.height * 0.9;
};

/** Text content before the caret within el */
export const textBeforeCaret = (el: HTMLElement): string => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return '';
  const range = sel.getRangeAt(0);
  const pre = document.createRange();
  pre.selectNodeContents(el);
  pre.setEnd(range.startContainer, range.startOffset);
  return pre.toString();
};

/** Find the text node + local offset at a global text offset within el */
export const nodeAtOffset = (el: HTMLElement, offset: number): [Node, number] => {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  let remaining = offset;
  let last: Node | null = null;
  while (node) {
    const len = node.textContent?.length ?? 0;
    if (remaining <= len) return [node, remaining];
    remaining -= len;
    last = node;
    node = walker.nextNode();
  }
  return last ? [last, last.textContent?.length ?? 0] : [el, 0];
};

/** Delete the text between two global text offsets within el */
export const deleteTextRange = (el: HTMLElement, from: number, to: number) => {
  if (to <= from) return;
  const [sn, so] = nodeAtOffset(el, from);
  const [en, eo] = nodeAtOffset(el, to);
  const range = document.createRange();
  range.setStart(sn, so);
  range.setEnd(en, eo);
  range.deleteContents();
};

export const isUrl = (text: string) => /^https?:\/\/[^\s]+$/i.test(text.trim());

export const stripHtml = (html: string) => {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || '';
};

export const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
