import { useRef, useEffect, useCallback, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Note, Tag, Notebook } from "../types/noteflow";
import { RichTextToolbar } from "./RichTextToolbar";
import {
  Star,
  Pin,
  MoreVertical,
  Trash2,
  PinOff,
  Hash,
  X,
  Check,
  Clock,
  FileText,
  Target,
  Plus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "./EmptyState";

interface NoteEditorProps {
  note: Note | null;
  tags: Tag[];
  notebooks: Notebook[];
  onUpdate: (id: string, changes: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onTogglePin: (id: string) => void;
  onCreateTag: (name: string, color: string) => Tag;
  fontSize: number;
}

function formatTimestamp(ms: number): string {
  const now = Date.now();
  const diff = now - ms;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function countWords(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return 0;
  return text.split(" ").filter((w) => w.length > 0).length;
}

function countChars(html: string): number {
  return html.replace(/<[^>]+>/g, "").length;
}

const TAG_COLORS = [
  "#667eea", "#f093fb", "#4facfe", "#43e97b",
  "#fa709a", "#fee140", "#a18cd1", "#fda085",
];

export function NoteEditor({
  note,
  tags,
  notebooks,
  onUpdate,
  onDelete,
  onToggleFavorite,
  onTogglePin,
  onCreateTag,
  fontSize,
}: NoteEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const wordGoalInputRef = useRef<HTMLInputElement>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(note?.title ?? "");
  const [showTagInput, setShowTagInput] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tagColor, setTagColor] = useState(TAG_COLORS[0]);
  const [showWordGoalInput, setShowWordGoalInput] = useState(false);
  const [wordGoalInput, setWordGoalInput] = useState("");
  const lastNoteId = useRef<string | null>(null);

  // Focus helpers
  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (showTagInput && tagInputRef.current) {
      tagInputRef.current.focus();
    }
  }, [showTagInput]);

  useEffect(() => {
    if (showWordGoalInput && wordGoalInputRef.current) {
      wordGoalInputRef.current.focus();
    }
  }, [showWordGoalInput]);

  // Sync editor content when note changes
  useEffect(() => {
    if (!note) return;
    if (note.id === lastNoteId.current) return;
    lastNoteId.current = note.id;
    setTitleValue(note.title);
    if (editorRef.current) {
      editorRef.current.innerHTML = note.content;
    }
    setSaveStatus("idle");
  }, [note]);

  const triggerAutoSave = useCallback(
    (id: string, content: string) => {
      setSaveStatus("saving");
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        onUpdate(id, { content });
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 2000);
      }, 2000);
    },
    [onUpdate]
  );

  const handleInput = useCallback(() => {
    if (!note || !editorRef.current) return;
    const content = editorRef.current.innerHTML;
    triggerAutoSave(note.id, content);
  }, [note, triggerAutoSave]);

  const handleCommand = useCallback((command: string, value?: string) => {
    if (command === "formatBlock" && value) {
      document.execCommand("formatBlock", false, value);
    } else {
      document.execCommand(command, false, value);
    }
    editorRef.current?.focus();
  }, []);

  const handleTitleSave = useCallback(() => {
    if (!note) return;
    setIsEditingTitle(false);
    if (titleValue.trim() !== note.title) {
      onUpdate(note.id, { title: titleValue.trim() || "Untitled Note" });
    }
  }, [note, titleValue, onUpdate]);

  const handleAddTag = useCallback(() => {
    if (!note || !tagInput.trim()) return;
    const existingTag = tags.find((t) => t.name.toLowerCase() === tagInput.trim().toLowerCase());
    let tagId: string;
    if (existingTag) {
      tagId = existingTag.id;
    } else {
      const newTag = onCreateTag(tagInput.trim(), tagColor);
      tagId = newTag.id;
    }
    if (!note.tags.includes(tagId)) {
      onUpdate(note.id, { tags: [...note.tags, tagId] });
    }
    setTagInput("");
    setShowTagInput(false);
  }, [note, tagInput, tagColor, tags, onCreateTag, onUpdate]);

  const handleRemoveTag = useCallback(
    (tagId: string) => {
      if (!note) return;
      onUpdate(note.id, { tags: note.tags.filter((t) => t !== tagId) });
    },
    [note, onUpdate]
  );

  const handleSaveWordGoal = useCallback(() => {
    if (!note) return;
    const goal = parseInt(wordGoalInput, 10);
    if (!isNaN(goal) && goal > 0) {
      onUpdate(note.id, { wordCountGoal: goal });
    } else {
      onUpdate(note.id, { wordCountGoal: undefined });
    }
    setShowWordGoalInput(false);
    setWordGoalInput("");
  }, [note, wordGoalInput, onUpdate]);

  const currentNotebook = note ? notebooks.find((nb) => nb.id === note.notebookId) : null;
  const wordCount = note ? countWords(note.content) : 0;
  const charCount = note ? countChars(note.content) : 0;
  const wordGoalProgress =
    note?.wordCountGoal && note.wordCountGoal > 0
      ? Math.min(100, Math.round((wordCount / note.wordCountGoal) * 100))
      : null;

  if (!note) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <EmptyState
          icon="✍️"
          title="No note selected"
          description="Select a note from the list or create a new one to start writing."
        />
      </div>
    );
  }

  return (
    <motion.div
      key={note.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex flex-col h-full overflow-hidden"
    >
      {/* Editor header */}
      <div
        className="flex items-center gap-2 px-4 py-3 border-b shrink-0"
        style={{ borderColor: "rgba(102,126,234,0.15)" }}
      >
        {/* Notebook & metadata row */}
        <div className="flex items-center gap-2 flex-1 min-w-0 text-xs text-muted-foreground">
          {currentNotebook && (
            <span
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{
                background: `${currentNotebook.color}22`,
                color: currentNotebook.color,
                border: `1px solid ${currentNotebook.color}44`,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ background: currentNotebook.color }}
              />
              {currentNotebook.name}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock size={11} />
            {formatTimestamp(note.updatedAt)}
          </span>
        </div>

        {/* Save indicator */}
        <AnimatePresence>
          {saveStatus !== "idle" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-1 text-xs"
              style={{
                color: saveStatus === "saved" ? "#43e97b" : "#f093fb",
              }}
            >
              {saveStatus === "saved" ? <Check size={12} /> : null}
              <span>{saveStatus === "saved" ? "Saved" : "Saving..."}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <button
          type="button"
          onClick={() => onToggleFavorite(note.id)}
          className="p-1.5 rounded-md hover:bg-accent/50 transition-colors"
          aria-label={note.isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Star
            size={16}
            className={note.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}
          />
        </button>
        <button
          type="button"
          onClick={() => onTogglePin(note.id)}
          className="p-1.5 rounded-md hover:bg-accent/50 transition-colors"
          aria-label={note.isPinned ? "Unpin note" : "Pin note"}
        >
          {note.isPinned ? (
            <PinOff size={16} className="text-primary" />
          ) : (
            <Pin size={16} className="text-muted-foreground" />
          )}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="p-1.5 rounded-md hover:bg-accent/50 transition-colors text-muted-foreground"
              aria-label="More options"
            >
              <MoreVertical size={16} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={() => {
                setShowWordGoalInput(true);
                setWordGoalInput(note.wordCountGoal?.toString() ?? "");
              }}
            >
              <Target size={14} className="mr-2" />
              Set word goal
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(note.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 size={14} className="mr-2" />
              Move to trash
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Title */}
      <div className="px-6 pt-5 pb-2 shrink-0">
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            type="text"
            value={titleValue}
            onChange={(e) => setTitleValue(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTitleSave();
              if (e.key === "Escape") {
                setIsEditingTitle(false);
                setTitleValue(note.title);
              }
            }}
            className="w-full bg-transparent text-2xl font-display font-bold text-foreground outline-none border-b-2 pb-1"
            style={{ borderColor: "rgba(102,126,234,0.5)" }}
          />
        ) : (
          <button
            type="button"
            className="text-2xl font-display font-bold text-foreground cursor-text hover:opacity-80 transition-opacity leading-tight text-left w-full bg-transparent border-none p-0"
            onClick={() => setIsEditingTitle(true)}
            title="Click to edit title"
          >
            {note.title || "Untitled Note"}
          </button>
        )}
      </div>

      {/* Tags row */}
      <div className="px-6 pb-3 flex items-center flex-wrap gap-1.5 shrink-0">
        {note.tags.map((tagId) => {
          const tag = tags.find((t) => t.id === tagId);
          if (!tag) return null;
          return (
            <span
              key={tagId}
              className="tag-pill group"
              style={{
                background: `${tag.color}22`,
                color: tag.color,
                border: `1px solid ${tag.color}44`,
              }}
            >
              <Hash size={10} />
              {tag.name}
              <button
                type="button"
                onClick={() => handleRemoveTag(tagId)}
                className="ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:text-foreground"
                aria-label={`Remove ${tag.name} tag`}
              >
                <X size={10} />
              </button>
            </span>
          );
        })}

        {showTagInput ? (
          <div className="flex items-center gap-1">
            <div className="flex gap-1">
              {TAG_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setTagColor(c)}
                  className="w-3 h-3 rounded-full transition-transform hover:scale-125"
                  style={{
                    background: c,
                    outline: tagColor === c ? `2px solid ${c}` : "none",
                    outlineOffset: "1px",
                  }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
            <input
              ref={tagInputRef}
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddTag();
                if (e.key === "Escape") {
                  setShowTagInput(false);
                  setTagInput("");
                }
              }}
              placeholder="Tag name..."
              className="text-xs bg-muted/50 border border-border rounded-full px-2 py-0.5 outline-none w-24 focus:w-32 transition-all"
              style={{ color: tagColor }}
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="p-0.5 text-muted-foreground hover:text-foreground"
              aria-label="Add tag"
            >
              <Check size={12} />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowTagInput(false);
                setTagInput("");
              }}
              className="p-0.5 text-muted-foreground hover:text-foreground"
              aria-label="Cancel"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowTagInput(true)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors px-1.5 py-0.5 rounded-full hover:bg-muted/50"
          >
            <Plus size={11} />
            Add tag
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="shrink-0">
        <RichTextToolbar onCommand={handleCommand} />
      </div>

      {/* Editor content */}
      <div
        className="flex-1 overflow-y-auto px-6 py-4"
        style={{ scrollbarGutter: "stable" }}
      >
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          className="note-content min-h-full outline-none"
          style={{ fontSize: `${fontSize}px` }}
          data-placeholder="Start writing your thoughts..."
          spellCheck={true}
        />
      </div>

      {/* Word count & goal bar */}
      <div
        className="shrink-0 px-6 py-2 border-t flex items-center gap-4 text-xs text-muted-foreground"
        style={{ borderColor: "rgba(102,126,234,0.1)" }}
      >
        <span className="flex items-center gap-1">
          <FileText size={11} />
          {wordCount} words · {charCount} chars
        </span>

        {wordGoalProgress !== null && (
          <div className="flex items-center gap-2 flex-1">
            <Target size={11} />
            <div className="flex-1 h-1 rounded-full bg-muted/50 overflow-hidden max-w-32">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background:
                    wordGoalProgress >= 100
                      ? "linear-gradient(90deg, #43e97b, #38f9d7)"
                      : "linear-gradient(90deg, #667eea, #f093fb)",
                }}
                initial={{ width: "0%" }}
                animate={{ width: `${wordGoalProgress}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
            <span>
              {wordCount}/{note.wordCountGoal} ({wordGoalProgress}%)
            </span>
          </div>
        )}

        {/* Word goal input */}
        <AnimatePresence>
          {showWordGoalInput && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center gap-1 ml-auto"
            >
              <input
                ref={wordGoalInputRef}
                type="number"
                value={wordGoalInput}
                onChange={(e) => setWordGoalInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveWordGoal();
                  if (e.key === "Escape") setShowWordGoalInput(false);
                }}
                placeholder="Word goal..."
                className="text-xs bg-muted/50 border border-border rounded px-2 py-0.5 outline-none w-24"
              />
              <button type="button" onClick={handleSaveWordGoal} className="hover:text-foreground" aria-label="Save word goal">
                <Check size={12} />
              </button>
              <button type="button" onClick={() => setShowWordGoalInput(false)} className="hover:text-foreground" aria-label="Cancel">
                <X size={12} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <span className="ml-auto text-muted-foreground/60">
          {formatTimestamp(note.createdAt)} · Created
        </span>
      </div>
    </motion.div>
  );
}
