import { useState, useCallback } from "react";
import { Notebook } from "../types/noteflow";

const STORAGE_KEY = "noteflow_notebooks";

function getDefaultNotebooks(): Notebook[] {
  const now = Date.now();
  return [
    { id: "default", name: "Quick Notes", color: "#667eea", createdAt: now },
    { id: "personal", name: "Personal", color: "#4facfe", createdAt: now - 86400000 },
    { id: "work", name: "Work", color: "#f093fb", createdAt: now - 172800000 },
  ];
}

function loadNotebooks(): Notebook[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultNotebooks();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return getDefaultNotebooks();
  } catch {
    return getDefaultNotebooks();
  }
}

function saveNotebooks(notebooks: Notebook[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notebooks));
}

export function useNotebooks() {
  const [notebooks, setNotebooks] = useState<Notebook[]>(loadNotebooks);

  const persist = useCallback((updated: Notebook[]) => {
    setNotebooks(updated);
    saveNotebooks(updated);
  }, []);

  const createNotebook = useCallback((name: string, color: string): Notebook => {
    const nb: Notebook = {
      id: crypto.randomUUID(),
      name,
      color,
      createdAt: Date.now(),
    };
    setNotebooks((prev) => {
      const updated = [...prev, nb];
      saveNotebooks(updated);
      return updated;
    });
    return nb;
  }, []);

  const updateNotebook = useCallback((id: string, changes: Partial<Notebook>) => {
    setNotebooks((prev) => {
      const updated = prev.map((nb) => (nb.id === id ? { ...nb, ...changes } : nb));
      saveNotebooks(updated);
      return updated;
    });
  }, []);

  const deleteNotebook = useCallback((id: string) => {
    setNotebooks((prev) => {
      const updated = prev.filter((nb) => nb.id !== id);
      saveNotebooks(updated);
      return updated;
    });
  }, []);

  const importNotebooks = useCallback((imported: Notebook[]) => {
    setNotebooks((prev) => {
      const existingIds = new Set(prev.map((nb) => nb.id));
      const newOnes = imported.filter((nb) => !existingIds.has(nb.id));
      const updated = [...prev, ...newOnes];
      saveNotebooks(updated);
      return updated;
    });
  }, []);

  return { notebooks, createNotebook, updateNotebook, deleteNotebook, importNotebooks, persist };
}
