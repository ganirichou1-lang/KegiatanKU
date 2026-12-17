"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { CategoryId, Priority, Task } from "@/lib/types";
import { CATEGORIES } from "@/lib/categories";
import { formatLong, relativeLabel, todayKey } from "@/lib/date";
import { IconSearch, IconSliders, IconX } from "../Icons";
import { TaskItem } from "../TaskItem";
import { EmptyState } from "../EmptyState";
import { sortTasks } from "./HomeView";

type Status = "all" | "active" | "done";

interface Props {
  tasks: Task[];
  category: CategoryId | "all";
  setCategory: (c: CategoryId | "all") => void;
  query: string;
  setQuery: (q: string) => void;
  focusSignal: number;
  onToggle: (id: string) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
  onAdd: () => void;
}

const STATUSES: { id: Status; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "active", label: "Aktif" },
  { id: "done", label: "Selesai" },
];
const PRIOS: { id: Priority | "all"; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "tinggi", label: "Tinggi" },
  { id: "sedang", label: "Sedang" },
  { id: "rendah", label: "Rendah" },
];

export function TasksView(p: Props) {
  const { tasks, category, setCategory, query, setQuery, focusSignal } = p;
  const [showFilter, setShowFilter] = useState(false);
  const [status, setStatus] = useState<Status>("all");
  const [prio, setPrio] = useState<Priority | "all">("all");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusSignal) searchRef.current?.focus();
  }, [focusSignal]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const today = todayKey();
    const filtered = tasks
      .filter((t) => category === "all" || t.category === category)
      .filter((t) => (status === "all" ? true : status === "done" ? t.done : !t.done))
      .filter((t) => prio === "all" || t.priority === prio)
      .filter((t) => !q || t.title.toLowerCase().includes(q) || t.note?.toLowerCase().includes(q))
      .sort((a, b) => a.date.localeCompare(b.date) || sortTasks(a, b));

    const map = new Map<string, { label: string; sub?: string; items: Task[] }>();
    for (const t of filtered) {
      const overdue = !t.done && t.date < today;
      const key = overdue ? "0-overdue" : t.date;
      if (!map.has(key))
        map.set(key, overdue ? { label: "Terlambat", items: [] } : { label: relativeLabel(t.date), sub: formatLong(t.date), items: [] });
      map.get(key)!.items.push(t);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, g]) => ({ key, ...g, items: g.items.sort(sortTasks) }));
  }, [tasks, category, status, prio, query]);

  const activeFilters = Number(status !== "all") + Number(prio !== "all");
  let idx = 0;

  return (
    <div className="stack">
      <div className="search-row reveal" style={{ "--i": 0 } as CSSProperties}>
        <label className="search">
          <IconSearch width={19} height={19} />
          <input
            ref={searchRef}
            type="search"
            placeholder="Cari kegiatan…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari kegiatan"
          />
          {query && (
            <button type="button" className="search__clear" onClick={() => setQuery("")} aria-label="Hapus pencarian">
              <IconX width={16} height={16} />
            </button>
          )}
        </label>
        <button
          type="button"
          className={`filter-btn${showFilter ? " is-open" : ""}`}
          onClick={() => setShowFilter((s) => !s)}
          aria-expanded={showFilter}
          aria-label="Filter"
        >
          <IconSliders />
          {activeFilters > 0 && <span className="icon-btn__badge">{activeFilters}</span>}
        </button>
      </div>

      <div className={`collapse${showFilter ? " is-open" : ""}`}>
        <div className="collapse__inner">
          <div className="filter-panel">
            <div>
              <span className="field__label">Status</span>
              <div className="chips">
                {STATUSES.map((s) => (
                  <button key={s.id} type="button" className={`chip${status === s.id ? " is-active" : ""}`} onClick={() => setStatus(s.id)}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="field__label">Prioritas</span>
              <div className="chips">
                {PRIOS.map((s) => (
                  <button key={s.id} type="button" className={`chip${prio === s.id ? " is-active" : ""}`} onClick={() => setPrio(s.id)}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="chips chips--scroll reveal" style={{ "--i": 1 } as CSSProperties}>
        <button type="button" className={`chip${category === "all" ? " is-active" : ""}`} onClick={() => setCategory("all")}>
          Semua
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip chip--cat${category === c.id ? " is-active" : ""}`}
            style={{ "--c": c.color } as CSSProperties}
            onClick={() => setCategory(c.id)}
          >
            <span className="chip__dot" />
            {c.label}
          </button>
        ))}
      </div>

      {groups.length ? (
        <div className="groups" key={`${category}-${status}-${prio}`}>
          {groups.map((g) => (
            <section key={g.key} className="group">
              <h3 className={`group__title${g.key === "0-overdue" ? " text-danger" : ""}`}>
                {g.label}
                {g.sub && g.label !== g.sub && <span>{g.sub}</span>}
                <em>{g.items.length}</em>
              </h3>
              <ul className="task-list">
                {g.items.map((t) => (
                  <TaskItem key={t.id} task={t} index={idx++} showDate={false} onToggle={p.onToggle} onEdit={p.onEdit} onDelete={p.onDelete} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          mood={query ? "thinking" : "sleepy"}
          title={query ? `Tidak ada hasil untuk “${query}”` : "Belum ada kegiatan"}
          text={query ? "Coba kata kunci lain atau ubah filter." : "Catat kegiatan pertamamu sekarang."}
          action="Tambah kegiatan"
          onAction={p.onAdd}
        />
      )}
    </div>
  );
}
