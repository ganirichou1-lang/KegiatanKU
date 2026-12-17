"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CategoryId, Tab, Task, TaskDraft } from "@/lib/types";
import { useSettings, useTasks } from "@/lib/store";
import { todayKey } from "@/lib/date";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { TaskSheet } from "./TaskSheet";
import { IconPlus } from "./Icons";
import { HomeView } from "./views/HomeView";
import { TasksView } from "./views/TasksView";
import { CalendarView } from "./views/CalendarView";
import { ProfileView } from "./views/ProfileView";
import { Mascot } from "./Mascot";
import { Celebration } from "./Celebration";
import { DONE_LINES, pick, type Mood } from "@/lib/mascot";

interface SheetState {
  key: number;
  task?: Task;
  date?: string;
  category?: CategoryId;
}

interface Toast {
  id: number;
  msg: string;
  mood: Mood;
  undo?: () => void;
}

export default function TodoApp() {
  const { tasks, ready, add, update, toggle, remove, restore, clearDone } = useTasks();
  const { settings, patch } = useSettings();

  const [tab, setTab] = useState<Tab>("home");
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [query, setQuery] = useState("");
  const [focusSignal, setFocusSignal] = useState(0);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number>(undefined);

  const [celebrate, setCelebrate] = useState(false);
  const tasksRef = useRef(tasks);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const showToast = useCallback((msg: string, mood: Mood, undo?: () => void) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), msg, mood, undo });
    toastTimer.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  // centang kegiatan + reaksi Piko
  const handleToggle = useCallback(
    (id: string) => {
      const t = tasksRef.current.find((x) => x.id === id);
      toggle(id);
      if (t && !t.done) showToast(pick(DONE_LINES), "celebrate", () => toggle(id));
    },
    [toggle, showToast],
  );

  // rayakan saat semua kegiatan hari ini baru saja selesai
  const allDoneToday = useMemo(() => {
    const t = todayKey();
    const list = tasks.filter((x) => x.date === t);
    return list.length > 0 && list.every((x) => x.done);
  }, [tasks]);
  const prevAllDone = useRef<boolean | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (prevAllDone.current === false && allDoneToday) setCelebrate(true);
    prevAllDone.current = allDoneToday;
  }, [allDoneToday, ready]);
  const endCelebrate = useCallback(() => setCelebrate(false), []);

  const goTab = useCallback((t: Tab) => {
    setTab(t);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const openNew = useCallback(
    (date?: string) => setSheet({ key: Date.now(), date, category: category === "all" ? undefined : category }),
    [category],
  );
  const openEdit = useCallback((task: Task) => setSheet({ key: Date.now(), task }), []);

  const handleDelete = useCallback(
    (task: Task) => {
      remove(task.id);
      showToast(`“${task.title}” dihapus`, "sad", () => restore(task));
    },
    [remove, restore, showToast],
  );

  const handleSave = useCallback(
    (draft: TaskDraft, id?: string) => {
      if (id) {
        update(id, draft);
        showToast("Perubahan disimpan", "happy");
      } else {
        add(draft);
        showToast("Kegiatan ditambahkan ✨", "excited");
      }
    },
    [add, update, showToast],
  );

  const openCategory = useCallback(
    (c: CategoryId) => {
      setCategory(c);
      goTab("tasks");
    },
    [goTab],
  );

  // pintasan keyboard: "n" = kegiatan baru
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (sheet || e.metaKey || e.ctrlKey || el.closest("input, textarea, select")) return;
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        openNew(tab === "calendar" ? selectedDate : undefined);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet, openNew, tab, selectedDate]);

  const pending = useMemo(() => {
    const t = todayKey();
    return tasks.filter((x) => !x.done && x.date <= t).length;
  }, [tasks]);

  if (!ready) return <Skeleton />;

  return (
    <>
      <div className="shell">
        <Header
          name={settings.name}
          pending={pending}
          onBell={() => {
            setCategory("all");
            goTab("tasks");
          }}
          onSearch={() => {
            goTab("tasks");
            setFocusSignal((s) => s + 1);
          }}
        />

        <main className="view" key={tab}>
          {tab === "home" && (
            <HomeView
              tasks={tasks}
              onToggle={handleToggle}
              onEdit={openEdit}
              onDelete={handleDelete}
              onOpenCategory={openCategory}
              goTab={goTab}
              onAdd={() => openNew()}
            />
          )}
          {tab === "tasks" && (
            <TasksView
              tasks={tasks}
              category={category}
              setCategory={setCategory}
              query={query}
              setQuery={setQuery}
              focusSignal={focusSignal}
              onToggle={handleToggle}
              onEdit={openEdit}
              onDelete={handleDelete}
              onAdd={() => openNew()}
            />
          )}
          {tab === "calendar" && (
            <CalendarView
              tasks={tasks}
              selected={selectedDate}
              setSelected={setSelectedDate}
              onAdd={(d) => openNew(d)}
              onToggle={handleToggle}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          )}
          {tab === "profile" && (
            <ProfileView
              tasks={tasks}
              settings={settings}
              patch={patch}
              clearDone={() => {
                const removed = tasks.filter((t) => t.done);
                clearDone();
                showToast(`${removed.length} kegiatan selesai dihapus`, "wave", () => removed.forEach(restore));
              }}
            />
          )}
        </main>
      </div>

      <button
        type="button"
        className="fab"
        onClick={() => openNew(tab === "calendar" ? selectedDate : undefined)}
        aria-label="Tambah kegiatan (N)"
        title="Tambah kegiatan (N)"
      >
        <IconPlus width={26} height={26} strokeWidth={2.6} />
      </button>

      <BottomNav tab={tab} onChange={goTab} />

      {sheet && (
        <TaskSheet
          key={sheet.key}
          task={sheet.task}
          defaultDate={sheet.date}
          defaultCategory={sheet.category}
          onClose={() => setSheet(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}

      <div className="toast-wrap" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            <Mascot mood={toast.mood} size={54} still className="toast__mascot" />
            <span>{toast.msg}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
              >
                Urungkan
              </button>
            )}
          </div>
        )}
      </div>

      {celebrate && <Celebration onDone={endCelebrate} />}
    </>
  );
}

function Skeleton() {
  return (
    <div className="shell" aria-busy="true" aria-label="Memuat">
      <div className="sk sk--line" style={{ width: 140 }} />
      <div className="sk sk--title" />
      <div className="sk sk--hero" />
      <div className="sk-row">
        <div className="sk sk--card" />
        <div className="sk sk--card" />
        <div className="sk sk--card" />
      </div>
      <div className="sk sk--item" />
      <div className="sk sk--item" />
    </div>
  );
}
