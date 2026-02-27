import { useState, useCallback } from "react";
import { Note } from "../types/noteflow";

const STORAGE_KEY = "noteflow_notes";

function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultNotes();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return getDefaultNotes();
  } catch {
    return getDefaultNotes();
  }
}

function getDefaultNotes(): Note[] {
  const now = Date.now();
  return [
    {
      id: crypto.randomUUID(),
      title: "Welcome to NoteFlow ✨",
      content: `<h1>Welcome to NoteFlow</h1><p>Your beautiful, distraction-free notebook app. Here's what you can do:</p><ul><li><strong>Rich text editing</strong> — bold, italic, headings, code blocks, and more</li><li><strong>Organize</strong> — group notes into notebooks and add colorful tags</li><li><strong>Search</strong> — find any note instantly across all your content</li><li><strong>Auto-save</strong> — your work is saved automatically as you type</li></ul><h2>Keyboard Shortcuts</h2><ul><li><code>Ctrl+N</code> — New note</li><li><code>Ctrl+F</code> — Focus search</li><li><code>Ctrl+S</code> — Save manually</li></ul><p>Start writing your first note — or explore the sidebar to get organized!</p>`,
      notebookId: "default",
      tags: ["welcome"],
      createdAt: now,
      updatedAt: now,
      isFavorite: true,
      isPinned: true,
      color: "#667eea",
      isDeleted: false,
      wordCountGoal: 500,
    },
    {
      id: crypto.randomUUID(),
      title: "Project Brainstorm — Q2 Ideas",
      content: `<h2>Product Roadmap Ideas</h2><p>Thinking through the next quarter's priorities. Need to balance user requests with technical debt.</p><h3>High Impact</h3><ul><li>Real-time collaboration features</li><li>Mobile app (React Native)</li><li>AI-powered writing suggestions</li></ul><h3>Quick Wins</h3><ul><li>Keyboard shortcut cheatsheet</li><li>Better onboarding flow</li><li>Export to PDF</li></ul><blockquote>The best ideas come from listening to users, not guessing what they want.</blockquote>`,
      notebookId: "default",
      tags: ["work", "ideas"],
      createdAt: now - 86400000,
      updatedAt: now - 3600000,
      isFavorite: false,
      isPinned: false,
      color: "#f093fb",
      isDeleted: false,
    },
    {
      id: crypto.randomUUID(),
      title: "Book Notes — Atomic Habits",
      content: `<h1>Atomic Habits — James Clear</h1><h2>Core Concepts</h2><p>Every behavior has a cue, craving, response, and reward. Change the environment to change behavior.</p><h3>The 1% Rule</h3><p>Getting 1% better every day compounds to being <strong>37x better</strong> in a year. Small habits make a big difference.</p><h3>Identity-Based Habits</h3><ul><li>Focus on who you want to become, not what you want to achieve</li><li>"I am a writer" vs "I want to write a book"</li><li>Every action is a vote for the identity you believe in</li></ul><blockquote>"You do not rise to the level of your goals. You fall to the level of your systems."</blockquote>`,
      notebookId: "personal",
      tags: ["books", "learning"],
      createdAt: now - 172800000,
      updatedAt: now - 86400000,
      isFavorite: true,
      isPinned: false,
      color: "#4facfe",
      isDeleted: false,
    },
    {
      id: crypto.randomUUID(),
      title: "Recipe: Sourdough Bread",
      content: `<h2>Classic Sourdough</h2><p>My grandmother's recipe, adapted for modern ovens. Makes 1 loaf.</p><h3>Ingredients</h3><ul><li>450g bread flour</li><li>325g water (room temperature)</li><li>100g active starter</li><li>9g fine sea salt</li></ul><h3>Method</h3><ol><li>Mix flour and water, autolyse 1 hour</li><li>Add starter and salt, mix thoroughly</li><li>Stretch and fold every 30 min × 4</li><li>Bulk ferment 6–8 hours at 75°F</li><li>Shape and cold proof 12–16 hours</li><li>Bake in dutch oven 450°F: 20 min covered, 25 min uncovered</li></ol><p><strong>Score deeply!</strong> The ear is the best part.</p>`,
      notebookId: "personal",
      tags: ["recipes", "cooking"],
      createdAt: now - 259200000,
      updatedAt: now - 172800000,
      isFavorite: false,
      isPinned: false,
      color: "#43e97b",
      isDeleted: false,
    },
    {
      id: crypto.randomUUID(),
      title: "Meeting Notes — Design Review",
      content: `<h2>Design Review — March Session</h2><p><strong>Attendees:</strong> Maya, Jordan, Sam, Chris</p><h3>Decisions Made</h3><ul><li>Switching to glassmorphism for the dashboard cards</li><li>Purple-blue gradient for primary actions</li><li>Font pairing: Bricolage Grotesque + Outfit</li></ul><h3>Action Items</h3><ul><li>[ ] Maya: Finalize color tokens by Friday</li><li>[ ] Jordan: Create component variants in Figma</li><li>[ ] Sam: Update the design system docs</li></ul><h3>Next Steps</h3><p>Schedule prototype review for next Tuesday. Focus on mobile breakpoints and accessibility.</p>`,
      notebookId: "work",
      tags: ["work", "meetings"],
      createdAt: now - 345600000,
      updatedAt: now - 259200000,
      isFavorite: false,
      isPinned: false,
      color: "#a18cd1",
      isDeleted: false,
    },
  ];
}

function saveNotes(notes: Note[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(loadNotes);

  const persist = useCallback((updated: Note[]) => {
    setNotes(updated);
    saveNotes(updated);
  }, []);

  const createNote = useCallback((partial: Partial<Note> = {}): Note => {
    const now = Date.now();
    const note: Note = {
      id: crypto.randomUUID(),
      title: "Untitled Note",
      content: "",
      notebookId: partial.notebookId ?? "",
      tags: [],
      createdAt: now,
      updatedAt: now,
      isFavorite: false,
      isPinned: false,
      color: "#667eea",
      isDeleted: false,
      ...partial,
    };
    setNotes((prev) => {
      const updated = [note, ...prev];
      saveNotes(updated);
      return updated;
    });
    return note;
  }, []);

  const updateNote = useCallback((id: string, changes: Partial<Note>) => {
    setNotes((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, ...changes, updatedAt: Date.now() } : n
      );
      saveNotes(updated);
      return updated;
    });
  }, []);

  const deleteNote = useCallback((id: string, permanent = false) => {
    setNotes((prev) => {
      const updated = permanent
        ? prev.filter((n) => n.id !== id)
        : prev.map((n) => (n.id === id ? { ...n, isDeleted: true, updatedAt: Date.now() } : n));
      saveNotes(updated);
      return updated;
    });
  }, []);

  const restoreNote = useCallback((id: string) => {
    setNotes((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, isDeleted: false, updatedAt: Date.now() } : n
      );
      saveNotes(updated);
      return updated;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setNotes((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, isFavorite: !n.isFavorite, updatedAt: Date.now() } : n
      );
      saveNotes(updated);
      return updated;
    });
  }, []);

  const togglePin = useCallback((id: string) => {
    setNotes((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, isPinned: !n.isPinned, updatedAt: Date.now() } : n
      );
      saveNotes(updated);
      return updated;
    });
  }, []);

  const emptyTrash = useCallback(() => {
    setNotes((prev) => {
      const updated = prev.filter((n) => !n.isDeleted);
      saveNotes(updated);
      return updated;
    });
  }, []);

  const importNotes = useCallback((importedNotes: Note[]) => {
    setNotes((prev) => {
      const existingIds = new Set(prev.map((n) => n.id));
      const newOnes = importedNotes.filter((n) => !existingIds.has(n.id));
      const updated = [...prev, ...newOnes];
      saveNotes(updated);
      return updated;
    });
  }, []);

  const replaceAll = useCallback((all: { notes: Note[] }) => {
    persist(all.notes);
  }, [persist]);

  return {
    notes,
    createNote,
    updateNote,
    deleteNote,
    restoreNote,
    toggleFavorite,
    togglePin,
    emptyTrash,
    importNotes,
    replaceAll,
    persist,
  };
}
