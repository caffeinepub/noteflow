# NoteFlow

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Full-featured notebook/notes SPA called NoteFlow
- Notes management: create, read, update, delete notes with rich text editing
- Rich text toolbar: bold, italic, underline, strikethrough, H1-H3, bullet lists, numbered lists, blockquotes, code blocks
- Note metadata: title (inline edit), auto-save (debounced 2s), character/word count, timestamps, favorite/star, pin to top
- Organization: notebooks/folders, tags system, full-text search, sort (date created, date modified, title, favorites first), filter (all, favorites, tags, notebooks)
- Sidebar: notebooks list with note count, tags cloud, favorites section, trash/recently deleted
- Settings page: import (JSON, .txt, .md), export (JSON, individual Markdown zipped, plain text), theme toggle (dark/light), font size preference, default notebook selection
- Additional: note preview (first 100 chars), color-coded notebooks, keyboard shortcuts (Ctrl+N, Ctrl+S, Ctrl+F), empty state illustrations, word count goal per note
- LocalStorage persistence for all notes, notebooks, tags, settings

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan
1. Backend: Motoko canister with CRUD for notes, notebooks, tags, and settings — user-scoped data store
2. Frontend:
   - App shell with sidebar + main content layout
   - Data layer: useNotes, useNotebooks, useTags, useSettings hooks backed by localStorage
   - NoteList component with search, sort, filter, preview
   - NoteEditor component with contentEditable rich text toolbar
   - Sidebar component: notebooks, tags cloud, favorites, trash
   - Settings page: import/export, theme, font size, default notebook
   - Keyboard shortcut handling
   - Gradient/glassmorphism visual design throughout
