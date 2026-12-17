"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { CategoryId, Tab, Task } from "@/lib/types";
import { LINES, pick, type Mood } from "@/lib/mascot";
import { Mascot, useBubble } from "../Mascot";
import { CATEGORIES, CATEGORY_MAP, PRIORITY_RANK } from "@/lib/categories";
import { fromKey, MONTHS_SHORT, todayKey } from "@/lib/date";
import { CategoryCard } from "../CategoryCard";
import { TaskItem } from "../TaskItem";
import { ProgressRing } from "../ProgressRing";
import { EmptyState } from "../EmptyState";

type Scope = "today" | "upcoming" | "all";
const SCOPES: { id: Scope; label: string }[] = [
  { id: "today", label: "Hari ini" },
  { id: "upcoming", label: "Mendatang" },
  { id: "all", label: "Semua" },
];

interface Props {
  tasks: Task[];
  onToggle: (id: string) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
  onOpenCategory: (c: CategoryId) => void;
  goTab: (t: Tab) => void;
  onAdd: () => void;
}

export const sortTasks = (a: Task, b: Task) =>
  Number(a.done) - Number(b.done) ||
  a.date.localeCompare(b.date) ||
  (a.time ?? "99").localeCompare(b.time ?? "99") ||
  PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];

export function HomeView({ tasks, onToggle, onEdit, onDelete, onOpenCategory, goTab, onAdd }: Props) {
  const [scope, setScope] = useState<Scope>("today");
  const today = todayKey();

  const stats = useMemo(() => {
    const todays = tasks.filter((t) => t.date === today);
    const done = todays.filter((t) => t.done).length;
    const overdue = tasks.filter((t) => !t.done && t.date < today).length;
    const byCat = Object.fromEntries(
      CATEGORIES.map((c) => {
        const list = tasks.filter((t) => t.category === c.id);
        return [c.id, { total: list.length, done: list.filter((t) => t.done).length }];
      }),
    ) as Record<CategoryId, { total: number; done: number }>;
    return { total: todays.length, done, overdue, byCat };
  }, [tasks, today]);

  const list = useMemo(() => {
    let l: Task[];
    if (scope === "today") l = tasks.filter((t) => t.date === today || (!t.done && t.date < today));
    else if (scope === "upcoming") l = tasks.filter((t) => !t.done && t.date > today);
    else l = tasks;
    return [...l].sort(sortTasks).slice(0, 8);
  }, [tasks, scope, today]);

  const upcoming = useMemo(
    () => tasks.filter((t) => !t.done && t.date > today).sort(sortTasks).slice(0, 4),
    [tasks, today],
  );

  const pct = stats.total ? stats.done / stats.total : 0;
  const message =
    stats.total === 0
      ? "Belum ada kegiatan hari ini. Yuk rencanakan!"
      : pct === 1
        ? "Luar biasa! Semua kegiatan hari ini selesai 🎉"
        : pct >= 0.5
          ? "Sedikit lagi, kamu pasti bisa! 💪"
          : "Ayo mulai satu per satu ✨";

  const scopeIdx = SCOPES.findIndex((s) => s.id === scope);

  // ekspresi Piko mengikuti progres hari ini
  const mood: Mood =
    stats.total === 0
      ? stats.overdue
        ? "worried"
        : "wave"
      : pct === 1
        ? "celebrate"
        : stats.overdue
          ? "worried"
          : pct >= 0.5
            ? "happy"
            : "cheer";

  const { bubble, say } = useBubble();
  const moodRef = useRef(mood);
  moodRef.current = mood;
  // sapaan pertama saat halaman dibuka
  useEffect(() => {
    const t = window.setTimeout(() => say(pick(LINES[moodRef.current])), 900);
    return () => clearTimeout(t);
  }, [say]);

  return (
    <div className="home-grid">
      <div className="stack">
        <section className="hero reveal" style={{ "--i": 0 } as CSSProperties}>
          <div className="hero__bg" aria-hidden>
            <span className="hero__orb hero__orb--1" />
            <span className="hero__orb hero__orb--2" />
          </div>
          <div className="hero__text">
            <span className="hero__eyebrow">Progres hari ini</span>
            <p className="hero__title">
              {stats.done} dari {stats.total} kegiatan selesai
            </p>
            <p className="hero__msg">{message}</p>
            {stats.overdue > 0 && (
              <button type="button" className="hero__chip" onClick={() => goTab("tasks")}>
                {stats.overdue} kegiatan terlambat →
              </button>
            )}
          </div>
          <div className="hero__mascot">
            <ProgressRing value={pct} size={136} stroke={8} showLabel={false} />
            <Mascot mood={mood} size={184} track sleepWhenIdle onPoke={() => say(pick(LINES[mood], bubble?.text))} />
            <span className="hero__pct">{Math.round(pct * 100)}%</span>
            {bubble && (
              <span key={bubble.id} className="bubble" role="status">
                {bubble.text}
              </span>
            )}
          </div>
        </section>

        <section className="reveal" style={{ "--i": 1 } as CSSProperties}>
          <div className="section-head">
            <h2>Kategori</h2>
            <button type="button" className="link" onClick={() => goTab("tasks")}>
              Lihat semua
            </button>
          </div>
          <div className="cat-scroller">
            {CATEGORIES.map((c, i) => (
              <CategoryCard
                key={c.id}
                category={c}
                index={i}
                total={stats.byCat[c.id].total}
                done={stats.byCat[c.id].done}
                onClick={() => onOpenCategory(c.id)}
              />
            ))}
          </div>
        </section>

        <section className="reveal" style={{ "--i": 2 } as CSSProperties}>
          <div className="section-head">
            <h2>Daftar kegiatan</h2>
          </div>
          <div className="segmented segmented--chips" style={{ "--idx": scopeIdx, "--n": SCOPES.length } as CSSProperties}>
            <span className="segmented__pill" aria-hidden />
            {SCOPES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={scope === s.id ? "is-active" : undefined}
                onClick={() => setScope(s.id)}
                aria-pressed={scope === s.id}
              >
                {s.label}
              </button>
            ))}
          </div>
          {list.length ? (
            <ul className="task-list" key={scope}>
              {list.map((t, i) => (
                <TaskItem key={t.id} task={t} index={i} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </ul>
          ) : (
            <EmptyState
              mood={null}
              title={scope === "upcoming" ? "Tidak ada kegiatan mendatang" : "Hari ini masih kosong"}
              text="Tambahkan kegiatan baru dan mulai produktif."
              action="Tambah kegiatan"
              onAction={onAdd}
            />
          )}
        </section>
      </div>

      <aside className="stack">
        <section className="reveal" style={{ "--i": 3 } as CSSProperties}>
          <div className="section-head">
            <h2>Akan datang</h2>
            <button type="button" className="link" onClick={() => goTab("calendar")}>
              Kalender
            </button>
          </div>
          {upcoming.length ? (
            <ul className="up-list">
              {upcoming.map((t, i) => (
                <UpcomingCard key={t.id} task={t} index={i} onClick={() => onEdit(t)} />
              ))}
            </ul>
          ) : (
            <p className="muted small">Belum ada kegiatan terjadwal ke depan.</p>
          )}
        </section>

        <section className="tip reveal" style={{ "--i": 4 } as CSSProperties}>
          <span className="tip__emoji" aria-hidden>💡</span>
          <p>
            <b>Tips:</b> pecah kegiatan besar menjadi langkah kecil. Centang satu per satu dan rasakan progresnya!
          </p>
        </section>
      </aside>
    </div>
  );
}

export function UpcomingCard({ task, index, onClick }: { task: Task; index: number; onClick: () => void }) {
  const cat = CATEGORY_MAP[task.category];
  const d = fromKey(task.date);
  return (
    <li className="up-card" style={{ "--c": cat.color, "--i": index } as CSSProperties}>
      <button type="button" onClick={onClick}>
        <span className="date-tile">
          <b>{d.getDate()}</b>
          <span>{MONTHS_SHORT[d.getMonth()]}</span>
        </span>
        <span className="up-card__text">
          <span className="up-card__title">{task.title}</span>
          <span className="up-card__meta">
            {cat.label}
            {task.time ? ` • ${task.time}` : ""}
          </span>
        </span>
      </button>
    </li>
  );
}
