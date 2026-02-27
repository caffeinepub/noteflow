import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Note, Tag, Notebook, SortOption, FilterView } from "../types/noteflow";
import {
  Search,
  Plus,
  Star,
  Pin,
  Hash,
  ChevronDown,
  Trash2,
  RotateCcw,
  SortAsc,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "./EmptyState";

interface NoteListProps {
  notes: Note[];
  tags: Tag[];
  notebooks: Notebook[];
  selectedNoteId: string | null;
  filterView: FilterView;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onDeleteNote: (id: string) => void;
  onRestoreNote: (id: string) => void;
  onEmptyTrash: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

function getPreview(html: string, maxLen = 100): string {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text.length > maxLen ? text.slice(0, maxLen) + "…" : text;
}

function formatRelative(ms: number): string {
  const diff = Date.now() - ms;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Now";
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const SORT_LABELS: Record<SortOption, string> = {
  updatedAt: "Last modified",
  createdAt: "Date created",
  title: "Title",
  favorites: "Favorites first",
};

export function NoteList({
  notes,
  tags,
  notebooks,
  selectedNoteId,
  filterView,
  onSelectNote,
  onCreateNote,
  onDeleteNote,
  onRestoreNote,
  onEmptyTrash,
  searchQuery,
  onSearchChange,
}: NoteListProps) {
  const [sortOption, setSortOption] = useState<SortOption>("updatedAt");
  const isTrash = filterView === "trash";

  const filteredNotes = useMemo(() => {
    let result = notes;

    // Apply view filter
    if (filterView === "all") {
      result = result.filter((n) => !n.isDeleted);
    } else if (filterView === "favorites") {
      result = result.filter((n) => !n.isDeleted && n.isFavorite);
    } else if (filterView === "trash") {
      result = result.filter((n) => n.isDeleted);
    } else if (filterView.startsWith("notebook:")) {
      const nbId = filterView.slice("notebook:".length);
      result = result.filter((n) => !n.isDeleted && n.notebookId === nbId);
    } else if (filterView.startsWith("tag:")) {
      const tagId = filterView.slice("tag:".length);
      result = result.filter((n) => !n.isDeleted && n.tags.includes(tagId));
    }

    // Apply search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.replace(/<[^>]+>/g, " ").toLowerCase().includes(q)
      );
    }

    // Sort
    const pinned = result.filter((n) => n.isPinned);
    const unpinned = result.filter((n) => !n.isPinned);

    const sortFn = (a: Note, b: Note): number => {
      switch (sortOption) {
        case "updatedAt":
          return b.updatedAt - a.updatedAt;
        case "createdAt":
          return b.createdAt - a.createdAt;
        case "title":
          return a.title.localeCompare(b.title);
        case "favorites":
          if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
          return b.updatedAt - a.updatedAt;
        default:
          return 0;
      }
    };

    return [...pinned.sort(sortFn), ...unpinned.sort(sortFn)];
  }, [notes, filterView, searchQuery, sortOption]);

  const getViewTitle = useCallback(() => {
    if (filterView === "all") return "All Notes";
    if (filterView === "favorites") return "Favorites";
    if (filterView === "trash") return "Trash";
    if (filterView.startsWith("notebook:")) {
      const nb = notebooks.find((n) => n.id === filterView.slice("notebook:".length));
      return nb?.name ?? "Notebook";
    }
    if (filterView.startsWith("tag:")) {
      const tag = tags.find((t) => t.id === filterView.slice("tag:".length));
      return tag ? `#${tag.name}` : "Tag";
    }
    return "Notes";
  }, [filterView, notebooks, tags]);

  return (
    <div className="flex flex-col h-full" style={{ width: "320px", flexShrink: 0 }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0"
        style={{ borderBottom: "1px solid rgba(102,126,234,0.1)" }}
      >
        <h2 className="font-display font-semibold text-sm text-foreground truncate">
          {getViewTitle()}
          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
            ({filteredNotes.length})
          </span>
        </h2>
        <div className="flex items-center gap-1">
          {isTrash && filteredNotes.length > 0 && (
            <button
              type="button"
              onClick={onEmptyTrash}
              className="flex items-center gap-1 text-xs text-destructive hover:opacity-80 transition-opacity px-2 py-1 rounded-md hover:bg-destructive/10"
            >
              <Trash2 size={12} />
              Empty
            </button>
          )}
          {!isTrash && (
            <button
              type="button"
              onClick={onCreateNote}
              className="p-1.5 rounded-md transition-all duration-150 hover:opacity-80"
              style={{
                background: "linear-gradient(135deg, #667eea, #764ba2)",
                boxShadow: "0 2px 8px rgba(102,126,234,0.4)",
              }}
              aria-label="Create new note"
            >
              <Plus size={14} className="text-white" />
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2 shrink-0">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg outline-none transition-all focus:ring-1 focus:ring-ring/50"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(102,126,234,0.2)",
              color: "inherit",
            }}
            aria-label="Search notes"
          />
        </div>
      </div>

      {/* Sort */}
      <div className="px-3 pb-2 shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-muted/30"
            >
              <SortAsc size={12} />
              {SORT_LABELS[sortOption]}
              <ChevronDown size={10} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
              <DropdownMenuItem key={opt} onClick={() => setSortOption(opt)}>
                {SORT_LABELS[opt]}
                {sortOption === opt && (
                  <span className="ml-auto text-primary text-xs">✓</span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Note list */}
      <div className="flex-1 overflow-y-auto px-2">
        {filteredNotes.length === 0 ? (
          <EmptyState
            icon={isTrash ? "🗑️" : searchQuery ? "🔍" : filterView === "favorites" ? "⭐" : "📝"}
            title={
              isTrash
                ? "Trash is empty"
                : searchQuery
                ? "No results found"
                : filterView === "favorites"
                ? "No favorites yet"
                : "No notes yet"
            }
            description={
              isTrash
                ? "Deleted notes will appear here"
                : searchQuery
                ? `Nothing matched "${searchQuery}"`
                : "Create your first note to get started"
            }
          />
        ) : (
          <AnimatePresence initial={false}>
            {filteredNotes.map((note, i) => (
              <NoteCard
                key={note.id}
                note={note}
                tags={tags}
                isSelected={note.id === selectedNoteId}
                isTrash={isTrash}
                index={i}
                onSelect={() => onSelectNote(note.id)}
                onDelete={() => onDeleteNote(note.id)}
                onRestore={() => onRestoreNote(note.id)}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

interface NoteCardProps {
  note: Note;
  tags: Tag[];
  isSelected: boolean;
  isTrash: boolean;
  index: number;
  onSelect: () => void;
  onDelete: () => void;
  onRestore: () => void;
}

function NoteCard({ note, tags, isSelected, isTrash, index, onSelect, onDelete, onRestore }: NoteCardProps) {
  const preview = getPreview(note.content);
  const noteTags = tags.filter((t) => note.tags.includes(t.id)).slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
      layout
    >
      <button
        type="button"
        onClick={onSelect}
        className="w-full text-left mb-1.5 rounded-xl p-3 group cursor-pointer transition-all duration-150 relative"
        style={{
          background: isSelected
            ? "linear-gradient(135deg, rgba(102,126,234,0.2), rgba(240,147,251,0.1))"
            : "rgba(255,255,255,0.03)",
          border: isSelected
            ? "1px solid rgba(102,126,234,0.4)"
            : "1px solid rgba(255,255,255,0.06)",
          boxShadow: isSelected ? "0 0 12px rgba(102,126,234,0.15)" : "none",
        }}
        aria-pressed={isSelected}
        aria-label={`Note: ${note.title}`}
      >
        {/* Left color bar */}
        <div
          className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full"
          style={{ background: note.color }}
        />

        <div className="pl-2">
          {/* Title row */}
          <div className="flex items-start gap-2 mb-1">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                {note.isPinned && <Pin size={10} className="text-primary shrink-0" />}
                {note.isFavorite && <Star size={10} className="fill-yellow-400 text-yellow-400 shrink-0" />}
                <span className="text-sm font-semibold text-foreground truncate leading-snug">
                  {note.title || "Untitled Note"}
                </span>
              </div>
              {preview && (
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {preview}
                </p>
              )}
            </div>
            <span className="text-xs text-muted-foreground/60 shrink-0 mt-0.5">
              {formatRelative(note.updatedAt)}
            </span>
          </div>

          {/* Tags */}
          {noteTags.length > 0 && (
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              {noteTags.map((tag) => (
                <span
                  key={tag.id}
                  className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full"
                  style={{
                    background: `${tag.color}22`,
                    color: tag.color,
                  }}
                >
                  <Hash size={8} />
                  {tag.name}
                </span>
              ))}
              {note.tags.length > 2 && (
                <span className="text-xs text-muted-foreground">+{note.tags.length - 2}</span>
              )}
            </div>
          )}
        </div>

        {/* Trash actions */}
        {isTrash && (
          <div className="flex gap-1 mt-2 justify-end">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onRestore(); }}
              className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
            >
              <RotateCcw size={10} />
              Restore
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-md text-destructive hover:bg-destructive/10 transition-colors"
            >
              <Trash2 size={10} />
              Delete
            </button>
          </div>
        )}
      </button>
    </motion.div>
  );
}
