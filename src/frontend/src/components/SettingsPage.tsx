import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Note, Notebook, Tag, AppSettings } from "../types/noteflow";
import {
  X,
  Moon,
  Sun,
  Upload,
  Download,
  FileJson,
  FileText,
  Archive,
  Type,
  BookOpen,
  Check,
  AlertCircle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface SettingsPageProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  notes: Note[];
  notebooks: Notebook[];
  tags: Tag[];
  onUpdateSettings: (changes: Partial<AppSettings>) => void;
  onImportData: (data: { notes: Note[]; notebooks: Notebook[]; tags: Tag[] }) => void;
}

type SettingsTab = "appearance" | "import" | "export";

function buildMarkdownContent(note: Note, tags: Tag[], notebooks: Notebook[]): string {
  const nb = notebooks.find((n) => n.id === note.notebookId);
  const noteTags = tags.filter((t) => note.tags.includes(t.id));
  const textContent = note.content.replace(/<[^>]+>/g, "");

  const lines: string[] = [
    `# ${note.title}`,
    "",
    `> **Notebook:** ${nb?.name ?? "None"}`,
    noteTags.length > 0 ? `> **Tags:** ${noteTags.map((t) => `#${t.name}`).join(", ")}` : "",
    `> **Created:** ${new Date(note.createdAt).toLocaleString()}`,
    `> **Modified:** ${new Date(note.updatedAt).toLocaleString()}`,
    "",
    "---",
    "",
    textContent,
  ].filter((l, i, arr) => !(l === "" && arr[i - 1] === ""));

  return lines.join("\n");
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, "_").slice(0, 50);
}

export function SettingsPage({
  isOpen,
  onClose,
  settings,
  notes,
  notebooks,
  tags,
  onUpdateSettings,
  onImportData,
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("appearance");
  const jsonFileRef = useRef<HTMLInputElement>(null);
  const txtFileRef = useRef<HTMLInputElement>(null);

  const activeNotes = notes.filter((n) => !n.isDeleted);

  const handleExportJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      version: "1.0",
      notes,
      notebooks,
      tags,
    };
    downloadFile(JSON.stringify(data, null, 2), "noteflow-backup.json", "application/json");
    toast.success("Exported as JSON");
  };

  const handleExportMarkdown = () => {
    // Build a single concatenated markdown file
    const parts = activeNotes.map((note) => buildMarkdownContent(note, tags, notebooks));
    const content = parts.join("\n\n---\n\n");
    downloadFile(content, "noteflow-notes.md", "text/markdown");
    toast.success(`Exported ${activeNotes.length} notes as Markdown`);
  };

  const handleExportText = () => {
    const parts = activeNotes.map((note) => {
      const text = note.content.replace(/<[^>]+>/g, "");
      return `=== ${note.title} ===\n\n${text}`;
    });
    downloadFile(parts.join("\n\n" + "=".repeat(40) + "\n\n"), "noteflow-notes.txt", "text/plain");
    toast.success(`Exported ${activeNotes.length} notes as text`);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (!data.notes || !Array.isArray(data.notes)) {
          toast.error("Invalid file format");
          return;
        }
        onImportData({
          notes: data.notes ?? [],
          notebooks: data.notebooks ?? [],
          tags: data.tags ?? [],
        });
        toast.success(`Imported ${data.notes.length} notes`);
      } catch {
        toast.error("Failed to parse JSON file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleImportTxt = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    const newNotes: Note[] = [];
    let loaded = 0;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target?.result as string;
        const htmlContent = `<p>${content.replace(/\n/g, "</p><p>")}</p>`;
        const note: Note = {
          id: crypto.randomUUID(),
          title: file.name.replace(/\.(txt|md)$/, ""),
          content: htmlContent,
          notebookId: settings.defaultNotebookId || "",
          tags: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          isFavorite: false,
          isPinned: false,
          color: "#667eea",
          isDeleted: false,
        };
        newNotes.push(note);
        loaded++;
        if (loaded === files.length) {
          onImportData({ notes: newNotes, notebooks: [], tags: [] });
          toast.success(`Imported ${newNotes.length} file${newNotes.length > 1 ? "s" : ""}`);
        }
      };
      reader.readAsText(file);
    });
    e.target.value = "";
  };

  const TABS: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: "appearance", label: "Appearance", icon: <Sun size={14} /> },
    { id: "import", label: "Import", icon: <Upload size={14} /> },
    { id: "export", label: "Export", icon: <Download size={14} /> },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full max-w-lg rounded-2xl overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgba(15,15,26,0.98), rgba(26,26,46,0.98))",
              border: "1px solid rgba(102,126,234,0.25)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(102,126,234,0.1)",
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-6 py-4"
              style={{ borderBottom: "1px solid rgba(102,126,234,0.15)" }}
            >
              <h2 id="settings-title" className="font-display font-semibold text-base text-foreground">
                Settings
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
                aria-label="Close settings"
              >
                <X size={16} />
              </button>
            </div>

            {/* Tabs */}
            <div
              className="flex gap-1 px-4 pt-3 pb-0"
              style={{ borderBottom: "1px solid rgba(102,126,234,0.1)" }}
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition-all relative"
                  style={
                    activeTab === tab.id
                      ? {
                          color: "#667eea",
                          background: "rgba(102,126,234,0.1)",
                        }
                      : {
                          color: "oklch(var(--muted-foreground))",
                        }
                  }
                >
                  {tab.icon}
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="settings-tab-indicator"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-t-full"
                      style={{ background: "linear-gradient(90deg, #667eea, #f093fb)" }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="p-6 min-h-64">
              <AnimatePresence mode="wait">
                {activeTab === "appearance" && (
                  <motion.div
                    key="appearance"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-5"
                  >
                    {/* Theme */}
                    <div>
                      <p className="block text-sm font-medium text-foreground mb-2">
                        Theme
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { value: "dark", icon: <Moon size={16} />, label: "Dark" },
                          { value: "light", icon: <Sun size={16} />, label: "Light" },
                        ].map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onUpdateSettings({ theme: opt.value as "dark" | "light" })}
                            className="flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all"
                            style={
                              settings.theme === opt.value
                                ? {
                                    background: "linear-gradient(135deg, rgba(102,126,234,0.2), rgba(240,147,251,0.1))",
                                    border: "1px solid rgba(102,126,234,0.4)",
                                    color: "#667eea",
                                  }
                                : {
                                    background: "rgba(255,255,255,0.03)",
                                    border: "1px solid rgba(255,255,255,0.08)",
                                    color: "oklch(var(--muted-foreground))",
                                  }
                            }
                          >
                            {opt.icon}
                            {opt.label}
                            {settings.theme === opt.value && <Check size={14} className="ml-auto" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Font size */}
                    <div>
                      <p className="block text-sm font-medium text-foreground mb-2">
                        Editor Font Size
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: 14, label: "Small" },
                          { value: 16, label: "Medium" },
                          { value: 18, label: "Large" },
                        ].map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onUpdateSettings({ fontSize: opt.value })}
                            className="flex flex-col items-center gap-1 px-3 py-3 rounded-xl border text-sm font-medium transition-all"
                            style={
                              settings.fontSize === opt.value
                                ? {
                                    background: "linear-gradient(135deg, rgba(102,126,234,0.2), rgba(240,147,251,0.1))",
                                    border: "1px solid rgba(102,126,234,0.4)",
                                    color: "#667eea",
                                  }
                                : {
                                    background: "rgba(255,255,255,0.03)",
                                    border: "1px solid rgba(255,255,255,0.08)",
                                    color: "oklch(var(--muted-foreground))",
                                  }
                            }
                          >
                            <Type size={opt.value === 14 ? 12 : opt.value === 16 ? 16 : 20} />
                            <span className="text-xs">{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Default notebook */}
                    <div>
                      <p className="block text-sm font-medium text-foreground mb-2">
                        Default Notebook
                      </p>
                      <Select
                        value={settings.defaultNotebookId || "none"}
                        onValueChange={(v) => onUpdateSettings({ defaultNotebookId: v === "none" ? "" : v })}
                      >
                        <SelectTrigger
                          className="w-full"
                          style={{
                            background: "rgba(255,255,255,0.03)",
                            border: "1px solid rgba(102,126,234,0.2)",
                          }}
                        >
                          <SelectValue placeholder="None" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          {/* Notebooks list - will be populated by real notebooks */}
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>
                )}

                {activeTab === "import" && (
                  <motion.div
                    key="import"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4"
                  >
                    <p className="text-xs text-muted-foreground">
                      Import notes from a backup file or individual text/markdown files.
                    </p>

                    {/* JSON import */}
                    <ImportCard
                      icon={<FileJson size={20} />}
                      title="JSON Backup"
                      description="Import a full NoteFlow backup (.json)"
                      buttonLabel="Choose JSON file"
                      gradient="linear-gradient(135deg, #667eea, #764ba2)"
                      onClick={() => jsonFileRef.current?.click()}
                    />
                    <input
                      ref={jsonFileRef}
                      type="file"
                      accept=".json"
                      onChange={handleImportJSON}
                      className="hidden"
                      aria-label="Import JSON backup"
                    />

                    {/* TXT/MD import */}
                    <ImportCard
                      icon={<FileText size={20} />}
                      title="Text / Markdown Files"
                      description="Import .txt or .md files as individual notes"
                      buttonLabel="Choose files"
                      gradient="linear-gradient(135deg, #4facfe, #00f2fe)"
                      onClick={() => txtFileRef.current?.click()}
                    />
                    <input
                      ref={txtFileRef}
                      type="file"
                      accept=".txt,.md"
                      multiple
                      onChange={handleImportTxt}
                      className="hidden"
                      aria-label="Import text or markdown files"
                    />

                    <div
                      className="flex items-start gap-2 p-3 rounded-lg text-xs text-muted-foreground"
                      style={{ background: "rgba(255,200,0,0.06)", border: "1px solid rgba(255,200,0,0.15)" }}
                    >
                      <AlertCircle size={13} className="text-yellow-400 shrink-0 mt-0.5" />
                      <span>Importing will add notes to your existing collection — nothing will be overwritten.</span>
                    </div>
                  </motion.div>
                )}

                {activeTab === "export" && (
                  <motion.div
                    key="export"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4"
                  >
                    <p className="text-xs text-muted-foreground">
                      Export your {activeNotes.length} notes in various formats.
                    </p>

                    <ExportCard
                      icon={<FileJson size={20} />}
                      title="JSON Backup"
                      description="Full backup including notebooks, tags, and settings"
                      buttonLabel="Export JSON"
                      gradient="linear-gradient(135deg, #667eea, #764ba2)"
                      onClick={handleExportJSON}
                    />
                    <ExportCard
                      icon={<BookOpen size={20} />}
                      title="Markdown"
                      description="All notes as a single .md file"
                      buttonLabel="Export Markdown"
                      gradient="linear-gradient(135deg, #4facfe, #00f2fe)"
                      onClick={handleExportMarkdown}
                    />
                    <ExportCard
                      icon={<FileText size={20} />}
                      title="Plain Text"
                      description="All notes as a plain .txt file"
                      buttonLabel="Export Text"
                      gradient="linear-gradient(135deg, #43e97b, #38f9d7)"
                      onClick={handleExportText}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ImportCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonLabel: string;
  gradient: string;
  onClick: () => void;
}

function ImportCard({ icon, title, description, buttonLabel, gradient, onClick }: ImportCardProps) {
  return (
    <div
      className="flex items-center gap-4 p-4 rounded-xl"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
        style={{ background: gradient }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-foreground">{title}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{description}</div>
      </div>
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all hover:opacity-90 active:scale-95 shrink-0"
        style={{ background: gradient }}
      >
        <Upload size={12} />
        {buttonLabel}
      </button>
    </div>
  );
}

interface ExportCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonLabel: string;
  gradient: string;
  onClick: () => void;
}

function ExportCard({ icon, title, description, buttonLabel, gradient, onClick }: ExportCardProps) {
  return (
    <div
      className="flex items-center gap-4 p-4 rounded-xl"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
        style={{ background: gradient }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-foreground">{title}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{description}</div>
      </div>
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all hover:opacity-90 active:scale-95 shrink-0"
        style={{ background: gradient }}
      >
        <Download size={12} />
        {buttonLabel}
      </button>
    </div>
  );
}
