import { useState, useCallback } from "react";
import { AppSettings, DEFAULT_SETTINGS } from "../types/noteflow";

const STORAGE_KEY = "noteflow_settings";

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: AppSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  const updateSettings = useCallback((changes: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...changes };
      saveSettings(updated);
      return updated;
    });
  }, []);

  return { settings, updateSettings };
}
