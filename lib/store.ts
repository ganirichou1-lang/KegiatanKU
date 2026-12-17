"use client";

import { useCallback, useEffect, useState } from "react";
import type { Settings, Task, TaskDraft } from "./types";
const OLD_TASKS_KEY = "kegiatanku.tasks.v1";
const TASKS_KEY = "kegiatanku.tasks.v2";
const SETTINGS_KEY = "kegiatanku.settings.v1";

/** crypto.randomUUID hanya ada di konteks aman (HTTPS/localhost); ini aman juga saat dibuka via IP LAN */
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Mulai kosong: kegiatan hanya berasal dari yang diisi pengguna sendiri
    let loaded: Task[] = [];
    try {
      localStorage.removeItem(OLD_TASKS_KEY); // buang data contoh dari versi lama
      const raw = localStorage.getItem(TASKS_KEY);
      if (raw) loaded = JSON.parse(raw) as Task[];
    } catch {
      loaded = [];
    }
    setTasks(loaded);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    } catch {
      /* penyimpanan penuh / diblokir: abaikan */
    }
  }, [tasks, ready]);

  const add = useCallback((d: TaskDraft) => {
    setTasks((p) => [{ ...d, id: uid(), createdAt: Date.now(), done: false }, ...p]);
  }, []);

  const update = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const toggle = useCallback((id: string) => {
    setTasks((p) =>
      p.map((t) => (t.id === id ? { ...t, done: !t.done, completedAt: !t.done ? Date.now() : undefined } : t)),
    );
  }, []);

  const remove = useCallback((id: string) => setTasks((p) => p.filter((t) => t.id !== id)), []);
  const restore = useCallback((task: Task) => setTasks((p) => [task, ...p]), []);
  const clearDone = useCallback(() => setTasks((p) => p.filter((t) => !t.done)), []);

  return { tasks, ready, add, update, toggle, remove, restore, clearDone };
}

const DEFAULT_SETTINGS: Settings = { name: "Kamu", theme: "light" };

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches)
        setSettings((s) => ({ ...s, theme: "dark" }));
    } catch {
      /* abaikan */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = settings.theme;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* abaikan */
    }
  }, [settings, ready]);

  const patch = useCallback((p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p })), []);
  return { settings, patch };
}
