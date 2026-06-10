# Nottion

A faithful Notion clone built with React, TypeScript, Vite and zustand. No backend — everything persists to `localStorage`.

## Run it

```bash
npm install
npm run dev      # open http://localhost:5173
npm run build    # production build to dist/
```

## What's inside

**Editor**
- Block-based editor: text, headings 1–3, to-do, bulleted, numbered, toggle, quote, divider, callout, code, image, simple table
- Slash command menu (`/`) with search and keyboard navigation
- Markdown shortcuts: `#`, `##`, `###`, `-`, `1.`, `[]`, `[x]`, `>`, `"`, `---`, ` ``` `
- Selection toolbar: bold, italic, underline, strikethrough, inline code, links, text/background colors, turn-into
- Drag handle (`⋮⋮`) to reorder blocks (toggles move with their children), `+` to insert
- Handle menu: delete, duplicate, turn into, colors
- Tab / Shift+Tab indentation, nested toggles, smart Enter/Backspace/arrow-key caret behavior
- Page icon (emoji picker with search), cover images (gradients/patterns, repositionable)
- Page options: font (default/serif/mono), small text, full width, lock page, favorites, word count

**Workspace**
- Sidebar with nested page tree, expand/collapse, drag pages to reorder or nest
- Favorites section, Trash (restore / delete forever), Templates, Inbox
- Home view with greeting and recently-visited page cards
- Quick search (`⌘K`) with create-from-query
- Light / dark / system theming (`⌘⇧L`), resizable & collapsible sidebar (`⌘\`)
- Settings (name, appearance), share/publish popover, help panel (`?`) with all shortcuts

## Keyboard shortcuts

| Action | Keys |
| --- | --- |
| Search | `⌘ K` / `⌘ P` |
| Toggle sidebar | `⌘ \` |
| Light/dark mode | `⌘ ⇧ L` |
| Block menu | `/` |
| Bold / Italic / Underline | `⌘ B` / `⌘ I` / `⌘ U` |
| Inline code | `⌘ E` |
| Strikethrough | `⌘ ⇧ S` |
| Check to-do / toggle | `⌘ ↵` |
| Turn into text/h1/h2/h3… | `⌘ ⌥ 0-7` |
| Indent / outdent | `⇥` / `⇧ ⇥` |
