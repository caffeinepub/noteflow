import { useState, useCallback } from "react";
import { Tag } from "../types/noteflow";

const STORAGE_KEY = "noteflow_tags";

function getDefaultTags(): Tag[] {
  return [
    { id: "welcome", name: "welcome", color: "#667eea" },
    { id: "work", name: "work", color: "#f093fb" },
    { id: "ideas", name: "ideas", color: "#4facfe" },
    { id: "personal", name: "personal", color: "#43e97b" },
    { id: "books", name: "books", color: "#fa709a" },
    { id: "learning", name: "learning", color: "#fee140" },
    { id: "recipes", name: "recipes", color: "#84fab0" },
    { id: "cooking", name: "cooking", color: "#fda085" },
    { id: "meetings", name: "meetings", color: "#a18cd1" },
  ];
}

function loadTags(): Tag[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultTags();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return getDefaultTags();
  } catch {
    return getDefaultTags();
  }
}

function saveTags(tags: Tag[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tags));
}

export function useTags() {
  const [tags, setTags] = useState<Tag[]>(loadTags);

  const persist = useCallback((updated: Tag[]) => {
    setTags(updated);
    saveTags(updated);
  }, []);

  const createTag = useCallback((name: string, color: string): Tag => {
    const tag: Tag = { id: crypto.randomUUID(), name, color };
    setTags((prev) => {
      const updated = [...prev, tag];
      saveTags(updated);
      return updated;
    });
    return tag;
  }, []);

  const updateTag = useCallback((id: string, changes: Partial<Tag>) => {
    setTags((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, ...changes } : t));
      saveTags(updated);
      return updated;
    });
  }, []);

  const deleteTag = useCallback((id: string) => {
    setTags((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      saveTags(updated);
      return updated;
    });
  }, []);

  const importTags = useCallback((imported: Tag[]) => {
    setTags((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const newOnes = imported.filter((t) => !existingIds.has(t.id));
      const updated = [...prev, ...newOnes];
      saveTags(updated);
      return updated;
    });
  }, []);

  return { tags, createTag, updateTag, deleteTag, importTags, persist };
}
