"use client";

import { useMemo, useState, type CSSProperties } from "react";
import type { Task } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/categories";
import { formatLong, fromKey, MONTHS, toKey, todayKey, WEEKDAYS_SHORT, monthMatrix } from "@/lib/date";
import { IconChevronLeft, IconChevronRight, IconPlus } from "../Icons";
import { TaskItem } from "../TaskItem";
import { EmptyState } from "../EmptyState";
import { sortTasks } from "./HomeView";

interface Props {
  tasks: Task[];
  selected: string;
  setSelected: (k: string) => void;
  onAdd: (date: string) => void;
  onToggle: (id: string) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
}

export function CalendarView({ tasks, selected, setSelected, onAdd, onToggle, onEdit, onDelete }: Props) {
  const sel = fromKey(selected);
  const [view, setView] = useState({ y: sel.getFullYear(), m: sel.getMonth() });
  const [dir, setDir] = useState<"next" | "prev" | "">("");
  const today = todayKey();

  const byDay = useMemo(() => {
    const m = new Map<string, Task[]>();
    for (const t of tasks) {
      if (!m.has(t.date)) m.set(t.date, []);
      m.get(t.date)!.push(t);
    }
    return m;
  }, [tasks]);

  const cells = useMemo(() => monthMatrix(view.y, view.m), [view]);
  const dayTasks = useMemo(() => [...(byDay.get(selected) ?? [])].sort(sortTasks), [byDay, selected]);

  const shift = (n: number) => {
    setDir(n > 0 ? "next" : "prev");
    setView(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  };

  const goToday = () => {
    const d = new Date();
    setDir("");
    setView({ y: d.getFullYear(), m: d.getMonth() });
    setSelected(today);
  };

  return (
    <div className="cal-layout">
      <section className="card cal reveal" style={{ "--i": 0 } as CSSProperties}>
        <div className="cal__head">
          <button type="button" className="icon-btn icon-btn--sm" onClick={() => shift(-1)} aria-label="Bulan sebelumnya">
            <IconChevronLeft width={18} height={18} />
          </button>
          <div className="cal__title" key={`${view.y}-${view.m}`}>
            <b>{MONTHS[view.m]}</b> <span>{view.y}</span>
          </div>
          <button type="button" className="icon-btn icon-btn--sm" onClick={() => shift(1)} aria-label="Bulan berikutnya">
            <IconChevronRight width={18} height={18} />
          </button>
        </div>
        <button type="button" className="link cal__today" onClick={goToday}>
          Ke hari ini
        </button>

        <div className="cal__week">
          {WEEKDAYS_SHORT.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className={`cal__grid cal__grid--${dir || "none"}`} key={`${view.y}-${view.m}`}>
          {cells.map((d, i) => {
            const k = toKey(d);
            const list = byDay.get(k);
            const pending = list?.filter((t) => !t.done).length ?? 0;
            const count = list?.length ?? 0;
            const outside = d.getMonth() !== view.m;
            const cls = [
              "day",
              outside && "is-out",
              k === today && "is-today",
              count > 0 && k !== today && (pending ? "has-tasks" : "has-done"),
              k === selected && "is-selected",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={k}
                type="button"
                className={cls}
                style={{ "--i": i } as CSSProperties}
                onClick={() => setSelected(k)}
                aria-label={`${formatLong(k)}${count ? `, ${count} kegiatan` : ""}`}
                aria-pressed={k === selected}
              >
                <span className="day__num">{d.getDate()}</span>
                {count > 1 && <span className="day__badge">+{count - 1}</span>}
                {count > 0 && (
                  <span className="day__dots" aria-hidden>
                    {list!.slice(0, 3).map((t) => (
                      <i key={t.id} style={{ background: CATEGORY_MAP[t.category].color }} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="reveal" style={{ "--i": 1 } as CSSProperties}>
        <div className="section-head">
          <h2 key={selected} className="swap-in">
            {selected === today ? "Hari ini" : formatLong(selected)}
          </h2>
          <button type="button" className="btn btn--soft btn--sm" onClick={() => onAdd(selected)}>
            <IconPlus width={16} height={16} /> Tambah
          </button>
        </div>
        {dayTasks.length ? (
          <ul className="task-list" key={selected}>
            {dayTasks.map((t, i) => (
              <TaskItem key={t.id} task={t} index={i} showDate={false} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </ul>
        ) : (
          <EmptyState mood="wave" title="Tidak ada kegiatan" text="Hari ini masih lapang. Mau isi sesuatu?" action="Tambah di tanggal ini" onAction={() => onAdd(selected)} />
        )}
      </section>
    </div>
  );
}
