"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import type { CategoryId, Priority, Task, TaskDraft } from "@/lib/types";
import { CATEGORIES, PRIORITIES } from "@/lib/categories";
import { todayKey } from "@/lib/date";
import type { Mood } from "@/lib/mascot";
import { CategoryIcon, IconTrash, IconX } from "./Icons";
import { Mascot } from "./Mascot";

interface Props {
  task?: Task;
  defaultDate?: string;
  defaultCategory?: CategoryId;
  onClose: () => void;
  onSave: (draft: TaskDraft, id?: string) => void;
  onDelete: (task: Task) => void;
}

export function TaskSheet({ task, defaultDate, defaultCategory, onClose, onSave, onDelete }: Props) {
  const [closing, setClosing] = useState(false);
  const [shake, setShake] = useState(0);
  const [draft, setDraft] = useState<TaskDraft>(() =>
    task
      ? { title: task.title, note: task.note ?? "", category: task.category, date: task.date, time: task.time ?? "", priority: task.priority }
      : { title: "", note: "", category: defaultCategory ?? "kerja", date: defaultDate ?? todayKey(), time: "", priority: "sedang" },
  );
  const titleRef = useRef<HTMLInputElement>(null);
  const [worried, setWorried] = useState(false);
  const worryTimer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(worryTimer.current), []);

  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(onClose, 220);
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => titleRef.current?.focus({ preventScroll: true }), 260);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [close]);

  const set = <K extends keyof TaskDraft>(k: K, v: TaskDraft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const title = draft.title.trim();
    if (!title) {
      setShake((s) => s + 1);
      setWorried(true);
      clearTimeout(worryTimer.current);
      worryTimer.current = window.setTimeout(() => setWorried(false), 1500);
      titleRef.current?.focus();
      return;
    }
    onSave(
      { ...draft, title, note: draft.note?.trim() || undefined, time: draft.time || undefined },
      task?.id,
    );
    close();
  };

  const prioIdx = PRIORITIES.findIndex((p) => p.id === draft.priority);

  // ekspresi Piko mengikuti isi form
  const hasTitle = draft.title.trim().length > 0;
  const mood: Mood = worried
    ? "worried"
    : hasTitle && draft.priority === "tinggi"
      ? "cheer"
      : hasTitle
        ? "happy"
        : "idle";

  return (
    <div className={`sheet-root${closing ? " is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div className="sheet-backdrop" onClick={close} />
      <div className="sheet">
        <div className="sheet__peek">
          <Mascot mood={mood} size={108} track />
        </div>
      <form className="sheet__body" onSubmit={submit} noValidate>
        <span className="sheet__grab" aria-hidden />
        <div className="sheet__head">
          <h2 id="sheet-title">{task ? "Ubah kegiatan" : "Kegiatan baru"}</h2>
          <button type="button" className="icon-btn icon-btn--sm" onClick={close} aria-label="Tutup">
            <IconX width={18} height={18} />
          </button>
        </div>

        <label className="field">
          <span className="field__label">Nama kegiatan</span>
          <input
            key={shake}
            ref={titleRef}
            className={`input input--lg${shake ? " shake" : ""}`}
            value={draft.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="Mis. Belajar Next.js 1 jam"
            maxLength={120}
            enterKeyHint="done"
          />
        </label>

        <div className="field">
          <span className="field__label">Kategori</span>
          <div className="cat-pick">
            {CATEGORIES.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={`cat-pick__item${draft.category === c.id ? " is-active" : ""}`}
                style={{ "--c": c.color, "--i": i } as CSSProperties}
                onClick={() => set("category", c.id)}
                aria-pressed={draft.category === c.id}
              >
                <CategoryIcon id={c.id} width={16} height={16} />
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-row">
          <label className="field">
            <span className="field__label">Tanggal</span>
            <input type="date" className="input" value={draft.date} onChange={(e) => e.target.value && set("date", e.target.value)} required />
          </label>
          <label className="field">
            <span className="field__label">Jam (opsional)</span>
            <input type="time" className="input" value={draft.time ?? ""} onChange={(e) => set("time", e.target.value)} />
          </label>
        </div>

        <div className="field">
          <span className="field__label">Prioritas</span>
          <div className="segmented" style={{ "--idx": prioIdx, "--n": 3 } as CSSProperties} data-prio={draft.priority}>
            <span className="segmented__pill" aria-hidden />
            {PRIORITIES.map((p) => (
              <button
                key={p.id}
                type="button"
                className={draft.priority === p.id ? "is-active" : undefined}
                onClick={() => set("priority", p.id as Priority)}
                aria-pressed={draft.priority === p.id}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span className="field__label">Catatan</span>
          <textarea
            className="input textarea"
            rows={3}
            value={draft.note ?? ""}
            onChange={(e) => set("note", e.target.value)}
            placeholder="Detail tambahan…"
            maxLength={500}
          />
        </label>

        <div className="sheet__actions">
          {task && (
            <button
              type="button"
              className="btn btn--ghost-danger"
              onClick={() => {
                onDelete(task);
                close();
              }}
            >
              <IconTrash width={18} height={18} /> Hapus
            </button>
          )}
          <button type="submit" className="btn btn--primary btn--grow">
            {task ? "Simpan perubahan" : "Tambah kegiatan"}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}
