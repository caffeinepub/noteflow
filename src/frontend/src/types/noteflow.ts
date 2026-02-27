export interface Note {
  id: string;
  title: string;
  content: string;
  notebookId: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  isFavorite: boolean;
  isPinned: boolean;
  color: string;
  isDeleted: boolean;
  wordCountGoal?: number;
}

export interface Notebook {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface AppSettings {
  theme: "dark" | "light";
  fontSize: number; // 14, 16, 18
  defaultNotebookId: string;
}

export type SortOption = "updatedAt" | "createdAt" | "title" | "favorites";
export type FilterView = "all" | "favorites" | "trash" | `notebook:${string}` | `tag:${string}`;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  fontSize: 16,
  defaultNotebookId: "",
};

export const NOTEBOOK_COLORS = [
  "#667eea",
  "#f093fb",
  "#4facfe",
  "#43e97b",
  "#fa709a",
  "#fee140",
  "#a18cd1",
  "#fda085",
  "#84fab0",
  "#a1c4fd",
];

export const TAG_COLORS = [
  "#667eea",
  "#f093fb",
  "#4facfe",
  "#43e97b",
  "#fa709a",
  "#fee140",
  "#a18cd1",
  "#fda085",
  "#30cfd0",
  "#c471f5",
];
