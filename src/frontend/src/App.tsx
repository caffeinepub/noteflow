import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { useNotes } from "./hooks/useNotes";
import { useNotebooks } from "./hooks/useNotebooks";
import { useTags } from "./hooks/useTags";
import { useSettings } from "./hooks/useSettings";
import { Sidebar } from "./components/Sidebar";
import { NoteList } from "./components/NoteList";
import { NoteEditor } from "./components/NoteEditor";
import { SettingsPage } from "./components/SettingsPage";
import { FilterView, Note, Notebook, Tag } from "./types/noteflow";
import { Menu, X } from "lucide-react";

export default function App() {
  const { notes, createNote, updateNote, deleteNote, restoreNote, toggleFavorite, togglePin, emptyTrash, importNotes } = useNotes();
  const { notebooks, createNotebook, updateNotebook, deleteNotebook, importNotebooks } = useNotebooks();
  const { tags, createTag, importTags } = useTags();
  const { settings, updateSettings } = useSettings();

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [filterView, setFilterView] = useState<FilterView>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Apply theme and font size
  useEffect(() => {
    const html = document.documentElement;
    if (settings.theme === "dark") {
      html.classList.add("dark");
      html.classList.remove("light");
    } else {
      html.classList.remove("dark");
      html.classList.add("light");
    }
    document.documentElement.style.setProperty("--editor-font-size", `${settings.fontSize}px`);
  }, [settings.theme, settings.fontSize]);

  // Select first note on initial load — run once
  const didInitRef = useRef(false);
  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    const activeNotes = notes.filter((n) => !n.isDeleted);
    if (activeNotes.length > 0) {
      const sorted = [...activeNotes].sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
      setSelectedNoteId(sorted[0].id);
    }
  }, [notes]);

  const handleCreateNote = useCallback(() => {
    const defaultNbId = settings.defaultNotebookId ||
      (filterView.startsWith("notebook:") ? filterView.slice("notebook:".length) : "");
    const note = createNote({ notebookId: defaultNbId });
    setSelectedNoteId(note.id);
    setFilterView("all");
    setSidebarOpen(false);
  }, [createNote, settings.defaultNotebookId, filterView]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().includes("MAC");
      const ctrl = isMac ? e.metaKey : e.ctrlKey;

      if (ctrl && e.key === "n") {
        e.preventDefault();
        handleCreateNote();
      } else if (ctrl && e.key === "f") {
        e.preventDefault();
        const searchEl = document.querySelector<HTMLInputElement>('input[type="search"]');
        searchEl?.focus();
      } else if (ctrl && e.key === "s") {
        e.preventDefault();
        toast.success("Auto-saved", { duration: 1500 });
      } else if (e.key === "Escape" && showSettings) {
        setShowSettings(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSettings, handleCreateNote]);

  const handleSelectNote = useCallback((id: string) => {
    setSelectedNoteId(id);
    setSidebarOpen(false);
  }, []);

  const handleDeleteNote = useCallback(
    (id: string) => {
      deleteNote(id);
      if (selectedNoteId === id) {
        const remaining = notes.filter((n) => !n.isDeleted && n.id !== id);
        setSelectedNoteId(remaining.length > 0 ? remaining[0].id : null);
      }
    },
    [deleteNote, notes, selectedNoteId]
  );

  const handleDeletePermanent = useCallback(
    (id: string) => {
      deleteNote(id, true);
      if (selectedNoteId === id) {
        setSelectedNoteId(null);
      }
    },
    [deleteNote, selectedNoteId]
  );

  const handleFilterChange = useCallback((view: FilterView) => {
    setFilterView(view);
    setSelectedNoteId(null);
    setSearchQuery("");
    setSidebarOpen(false);
  }, []);

  const handleImportData = useCallback(
    (data: { notes: Note[]; notebooks: Notebook[]; tags: Tag[] }) => {
      importNotes(data.notes);
      importNotebooks(data.notebooks);
      importTags(data.tags);
    },
    [importNotes, importNotebooks, importTags]
  );

  const selectedNote = notes.find((n) => n.id === selectedNoteId) ?? null;

  return (
    <div
      className="flex h-screen overflow-hidden bg-mesh"
      style={{ fontFamily: '"Outfit", sans-serif' }}
    >
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "rgba(20,20,35,0.95)",
            border: "1px solid rgba(102,126,234,0.3)",
            color: "white",
            backdropFilter: "blur(12px)",
          },
        }}
      />

      {/* Settings modal */}
      <SettingsPage
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        notes={notes}
        notebooks={notebooks}
        tags={tags}
        onUpdateSettings={updateSettings}
        onImportData={handleImportData}
      />

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 lg:hidden"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar — fixed on mobile, static on desktop */}
      <div
        className={`
          fixed lg:relative z-50 lg:z-auto h-full transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <Sidebar
          notes={notes}
          notebooks={notebooks}
          tags={tags}
          filterView={filterView}
          onFilterChange={handleFilterChange}
          onCreateNotebook={createNotebook}
          onUpdateNotebook={updateNotebook}
          onDeleteNotebook={deleteNotebook}
          onOpenSettings={() => setShowSettings(true)}
        />
      </div>

      {/* Main content area */}
      <div className="flex flex-1 min-w-0 h-full">
        {/* Mobile top bar */}
        <div
          className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center gap-3 px-4 py-3"
          style={{
            background: "rgba(15,15,26,0.9)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(102,126,234,0.15)",
          }}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <span className="font-display font-bold text-sm gradient-text-primary">NoteFlow</span>
        </div>

        {/* Note list panel */}
        <div
          className="hidden lg:flex flex-col h-full pt-0"
          style={{
            borderRight: "1px solid rgba(102,126,234,0.1)",
            background: "rgba(255,255,255,0.02)",
          }}
        >
          <NoteList
            notes={notes}
            tags={tags}
            notebooks={notebooks}
            selectedNoteId={selectedNoteId}
            filterView={filterView}
            onSelectNote={handleSelectNote}
            onCreateNote={handleCreateNote}
            onDeleteNote={filterView === "trash" ? handleDeletePermanent : handleDeleteNote}
            onRestoreNote={restoreNote}
            onEmptyTrash={emptyTrash}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Editor panel */}
        <div className="flex-1 flex flex-col min-w-0 h-full pt-12 lg:pt-0">
          {/* Mobile note list (collapsible) */}
          <div
            className="lg:hidden"
            style={{
              borderBottom: "1px solid rgba(102,126,234,0.1)",
              background: "rgba(255,255,255,0.02)",
            }}
          >
            <NoteList
              notes={notes}
              tags={tags}
              notebooks={notebooks}
              selectedNoteId={selectedNoteId}
              filterView={filterView}
              onSelectNote={handleSelectNote}
              onCreateNote={handleCreateNote}
              onDeleteNote={filterView === "trash" ? handleDeletePermanent : handleDeleteNote}
              onRestoreNote={restoreNote}
              onEmptyTrash={emptyTrash}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </div>

          <div className="flex-1 overflow-hidden">
            <NoteEditor
              note={selectedNote}
              tags={tags}
              notebooks={notebooks}
              onUpdate={updateNote}
              onDelete={handleDeleteNote}
              onToggleFavorite={toggleFavorite}
              onTogglePin={togglePin}
              onCreateTag={createTag}
              fontSize={settings.fontSize}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer
        className="fixed bottom-0 right-0 z-10 text-xs text-muted-foreground/40 px-3 py-1"
        style={{ pointerEvents: "none" }}
      >
        © {new Date().getFullYear()}.{" "}
        <span style={{ pointerEvents: "auto" }}>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-muted-foreground transition-colors"
          >
            Built with ♥ using caffeine.ai
          </a>
        </span>
      </footer>
    </div>
  );
}
