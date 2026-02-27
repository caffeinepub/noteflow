import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Note, Notebook, Tag, FilterView, NOTEBOOK_COLORS } from "../types/noteflow";
import {
  FileText,
  Star,
  Trash2,
  Book,
  Hash,
  Settings,
  Plus,
  ChevronRight,
  ChevronDown,
  X,
  Check,
  Pencil,
  Trash,
  Zap,
} from "lucide-react";


interface SidebarProps {
  notes: Note[];
  notebooks: Notebook[];
  tags: Tag[];
  filterView: FilterView;
  onFilterChange: (view: FilterView) => void;
  onCreateNotebook: (name: string, color: string) => void;
  onUpdateNotebook: (id: string, changes: Partial<Notebook>) => void;
  onDeleteNotebook: (id: string) => void;
  onOpenSettings: () => void;
}

export function Sidebar({
  notes,
  notebooks,
  tags,
  filterView,
  onFilterChange,
  onCreateNotebook,
  onUpdateNotebook,
  onDeleteNotebook,
  onOpenSettings,
}: SidebarProps) {
  const [notebooksOpen, setNotebooksOpen] = useState(true);
  const [tagsOpen, setTagsOpen] = useState(true);
  const [showNewNotebook, setShowNewNotebook] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState("");
  const [newNotebookColor, setNewNotebookColor] = useState(NOTEBOOK_COLORS[0]);
  const [editingNotebookId, setEditingNotebookId] = useState<string | null>(null);
  const [editNotebookName, setEditNotebookName] = useState("");
  const newNotebookInputRef = useRef<HTMLInputElement>(null);
  const editNotebookInputRef = useRef<HTMLInputElement>(null);

  const activeNotes = notes.filter((n) => !n.isDeleted);
  const trashNotes = notes.filter((n) => n.isDeleted);
  const favoriteNotes = activeNotes.filter((n) => n.isFavorite);

  const getNotebookCount = (nbId: string) =>
    activeNotes.filter((n) => n.notebookId === nbId).length;

  const getTagCount = (tagId: string) =>
    activeNotes.filter((n) => n.tags.includes(tagId)).length;

  const handleCreateNotebook = () => {
    if (!newNotebookName.trim()) return;
    onCreateNotebook(newNotebookName.trim(), newNotebookColor);
    setNewNotebookName("");
    setNewNotebookColor(NOTEBOOK_COLORS[0]);
    setShowNewNotebook(false);
  };

  const handleEditNotebook = (nb: Notebook) => {
    setEditingNotebookId(nb.id);
    setEditNotebookName(nb.name);
  };

  const handleSaveEditNotebook = () => {
    if (!editingNotebookId || !editNotebookName.trim()) return;
    onUpdateNotebook(editingNotebookId, { name: editNotebookName.trim() });
    setEditingNotebookId(null);
  };

  const isActive = (view: FilterView) => filterView === view;

  return (
    <nav
      aria-label="Navigation"
      className="glass-sidebar flex flex-col h-full"
      style={{ width: "240px", flexShrink: 0 }}
    >
      {/* Logo */}
      <div
        className="px-5 py-5 flex items-center gap-3 shrink-0"
        style={{ borderBottom: "1px solid rgba(102,126,234,0.15)" }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{
            background: "linear-gradient(135deg, #667eea, #764ba2)",
            boxShadow: "0 2px 12px rgba(102,126,234,0.5)",
          }}
        >
          <Zap size={16} className="text-white" />
        </div>
        <div>
          <div className="font-display font-bold text-sm text-foreground leading-tight">NoteFlow</div>
          <div className="text-xs text-muted-foreground">{activeNotes.length} notes</div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto py-3 px-3">
        {/* Main navigation */}
        <div className="mb-4">
          <NavItem
            icon={<FileText size={14} />}
            label="All Notes"
            count={activeNotes.length}
            isActive={isActive("all")}
            onClick={() => onFilterChange("all")}
            gradientColor="#667eea"
          />
          <NavItem
            icon={<Star size={14} />}
            label="Favorites"
            count={favoriteNotes.length}
            isActive={isActive("favorites")}
            onClick={() => onFilterChange("favorites")}
            gradientColor="#f093fb"
          />
          <NavItem
            icon={<Trash2 size={14} />}
            label="Trash"
            count={trashNotes.length}
            isActive={isActive("trash")}
            onClick={() => onFilterChange("trash")}
            gradientColor="#fa709a"
          />
        </div>

        {/* Notebooks */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setNotebooksOpen(!notebooksOpen)}
            className="flex items-center justify-between w-full px-2 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider mb-1"
          >
            <span className="flex items-center gap-1.5">
              <Book size={11} />
              Notebooks
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowNewNotebook(!showNewNotebook);
                }}
                className="p-0.5 hover:text-foreground rounded transition-colors"
                aria-label="Add notebook"
              >
                <Plus size={11} />
              </button>
              {notebooksOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
            </div>
          </button>

          <AnimatePresence>
            {notebooksOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                {/* New notebook form */}
                <AnimatePresence>
                  {showNewNotebook && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="mb-1.5 p-2 rounded-lg border"
                      style={{
                        background: "rgba(102,126,234,0.08)",
                        borderColor: "rgba(102,126,234,0.2)",
                      }}
                    >
                      <div className="flex gap-1 mb-1.5 flex-wrap">
                        {NOTEBOOK_COLORS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setNewNotebookColor(c)}
                            className="w-4 h-4 rounded-full transition-transform hover:scale-110"
                            style={{
                              background: c,
                              outline: newNotebookColor === c ? `2px solid ${c}` : "none",
                              outlineOffset: "1px",
                            }}
                            aria-label={`Select color ${c}`}
                          />
                        ))}
                      </div>
                      <div className="flex gap-1">
                        <input
                           ref={newNotebookInputRef}
                          type="text"
                          value={newNotebookName}
                          onChange={(e) => setNewNotebookName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleCreateNotebook();
                            if (e.key === "Escape") setShowNewNotebook(false);
                          }}
                          placeholder="Notebook name..."
                          className="flex-1 text-xs bg-transparent border border-border rounded px-2 py-1 outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleCreateNotebook}
                          className="p-1 text-muted-foreground hover:text-foreground"
                          aria-label="Create notebook"
                        >
                          <Check size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowNewNotebook(false)}
                          className="p-1 text-muted-foreground hover:text-foreground"
                          aria-label="Cancel"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {notebooks.map((nb) => (
                  <div key={nb.id} className="group relative">
                    {editingNotebookId === nb.id ? (
                      <div className="flex items-center gap-1 px-2 py-1">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ background: nb.color }}
                        />
                        <input
                           ref={editNotebookInputRef}
                          type="text"
                          value={editNotebookName}
                          onChange={(e) => setEditNotebookName(e.target.value)}
                          onBlur={handleSaveEditNotebook}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveEditNotebook();
                            if (e.key === "Escape") setEditingNotebookId(null);
                          }}
                          className="flex-1 text-xs bg-transparent border-b border-border outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveEditNotebook}
                          className="p-0.5 text-muted-foreground hover:text-foreground"
                          aria-label="Save"
                        >
                          <Check size={11} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onFilterChange(`notebook:${nb.id}`)}
                        className="flex items-center gap-2 w-full px-2 py-1.5 rounded-lg text-xs transition-all duration-150 group/nb"
                        style={
                          isActive(`notebook:${nb.id}`)
                            ? {
                                background: `${nb.color}18`,
                                color: nb.color,
                              }
                            : {}
                        }
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ background: nb.color }}
                        />
                        <span
                          className={`flex-1 truncate text-left font-medium ${
                            isActive(`notebook:${nb.id}`) ? "" : "text-muted-foreground group-hover/nb:text-foreground"
                          }`}
                        >
                          {nb.name}
                        </span>
                        <span className="text-muted-foreground/60 text-xs ml-auto">
                          {getNotebookCount(nb.id)}
                        </span>
                        <div className="hidden group-hover/nb:flex items-center gap-0.5 ml-1">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleEditNotebook(nb); }}
                            className="p-0.5 hover:text-foreground"
                            aria-label={`Edit ${nb.name}`}
                          >
                            <Pencil size={10} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onDeleteNotebook(nb.id); }}
                            className="p-0.5 hover:text-destructive"
                            aria-label={`Delete ${nb.name}`}
                          >
                            <Trash size={10} />
                          </button>
                        </div>
                      </button>
                    )}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setTagsOpen(!tagsOpen)}
              className="flex items-center justify-between w-full px-2 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider mb-1"
            >
              <span className="flex items-center gap-1.5">
                <Hash size={11} />
                Tags
              </span>
              {tagsOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
            </button>

            <AnimatePresence>
              {tagsOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-wrap gap-1 px-1 pb-2">
                    {tags.map((tag) => {
                      const count = getTagCount(tag.id);
                      if (count === 0) return null;
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => onFilterChange(`tag:${tag.id}`)}
                          className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full transition-all duration-150 hover:opacity-80"
                          style={{
                            background: isActive(`tag:${tag.id}`)
                              ? tag.color
                              : `${tag.color}22`,
                            color: isActive(`tag:${tag.id}`) ? "#fff" : tag.color,
                            border: `1px solid ${tag.color}44`,
                          }}
                        >
                          <Hash size={9} />
                          {tag.name}
                          <span className="opacity-70">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className="shrink-0 px-3 py-3"
        style={{ borderTop: "1px solid rgba(102,126,234,0.1)" }}
      >
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex items-center gap-2 w-full px-2 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-all duration-150"
        >
          <Settings size={14} />
          <span className="font-medium">Settings</span>
        </button>
      </div>
    </nav>
  );
}

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  count?: number;
  isActive: boolean;
  onClick: () => void;
  gradientColor: string;
}

function NavItem({ icon, label, count, isActive, onClick, gradientColor }: NavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 w-full px-2 py-2 rounded-lg text-sm transition-all duration-150 relative overflow-hidden"
      style={
        isActive
          ? {
              background: `${gradientColor}18`,
              color: gradientColor,
            }
          : {}
      }
    >
      {isActive && (
        <div
          className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r-full"
          style={{ background: gradientColor }}
        />
      )}
      <span
        className="pl-1"
        style={{ color: isActive ? gradientColor : undefined }}
      >
        {icon}
      </span>
      <span
        className={`flex-1 text-left font-medium ${isActive ? "" : "text-muted-foreground"}`}
      >
        {label}
      </span>
      {count !== undefined && count > 0 && (
        <span
          className="text-xs rounded-full px-1.5 py-0.5 leading-none"
          style={{
            background: isActive ? `${gradientColor}30` : "rgba(255,255,255,0.06)",
            color: isActive ? gradientColor : "oklch(var(--muted-foreground))",
          }}
        >
          {count}
        </span>
      )}
    </button>
  );
}
