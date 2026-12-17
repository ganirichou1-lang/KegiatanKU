"use client";

import { useMemo, useState, type CSSProperties } from "react";
import type { Settings, Task } from "@/lib/types";
import { CATEGORIES } from "@/lib/categories";
import { addDays, fromKey, todayKey, toKey, WEEKDAYS_SHORT } from "@/lib/date";
import { IconMoon, IconSun, IconTrash } from "../Icons";
import { useCountUp } from "../ProgressRing";
import { Mascot, useBubble } from "../Mascot";
import { LINES, MASCOT_NAME, pick, type Mood } from "@/lib/mascot";

interface Props {
  tasks: Task[];
  settings: Settings;
  patch: (p: Partial<Settings>) => void;
  clearDone: () => void;
}

function Stat({ label, value, tone, i }: { label: string; value: number; tone: string; i: number }) {
  const n = useCountUp(value);
  return (
    <div className="stat reveal" style={{ "--c": tone, "--i": i } as CSSProperties}>
      <b>{n}</b>
      <span>{label}</span>
    </div>
  );
}

export function ProfileView({ tasks, settings, patch, clearDone }: Props) {
  const [name, setName] = useState(settings.name);
  const done = tasks.filter((t) => t.done).length;
  const active = tasks.length - done;

  const week = useMemo(() => {
    const t = todayKey();
    const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
    const counts = days.map((k) => tasks.filter((x) => x.completedAt && toKey(new Date(x.completedAt)) === k).length);
    const max = Math.max(1, ...counts);
    return days.map((k, i) => ({
      k,
      label: WEEKDAYS_SHORT[(fromKey(k).getDay() + 6) % 7],
      n: counts[i],
      h: counts[i] / max,
    }));
  }, [tasks]);

  const rate = tasks.length ? done / tasks.length : 0;
  const mood: Mood = tasks.length === 0 ? "wave" : rate >= 0.5 ? "happy" : "cheer";
  const { bubble, say } = useBubble();

  const saveName = () => {
    const v = name.trim() || "Kamu";
    setName(v);
    patch({ name: v });
  };

  return (
    <div className="profile-grid">
      <section className="card profile reveal" style={{ "--i": 0 } as CSSProperties}>
        <div className="profile__mascot">
          {bubble && (
            <span key={bubble.id} className="bubble bubble--center" role="status">
              {bubble.text}
            </span>
          )}
          <Mascot mood={mood} size={160} track onPoke={() => say(pick(LINES[mood], bubble?.text))} />
        </div>
        <p className="profile__hint">
          Halo, aku <b>{MASCOT_NAME}</b>! Ketuk aku ya 😺
        </p>
        <label className="field">
          <span className="field__label">Nama panggilan</span>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={saveName}
            onKeyDown={(e) => e.key === "Enter" && (e.currentTarget.blur())}
            maxLength={24}
          />
        </label>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => patch({ theme: settings.theme === "dark" ? "light" : "dark" })}
          aria-pressed={settings.theme === "dark"}
        >
          <span className="theme-toggle__track">
            <span className="theme-toggle__thumb">
              {settings.theme === "dark" ? <IconMoon width={14} height={14} /> : <IconSun width={14} height={14} />}
            </span>
          </span>
          Mode {settings.theme === "dark" ? "gelap" : "terang"}
        </button>
      </section>

      <div className="stats">
        <Stat label="Total" value={tasks.length} tone="var(--primary)" i={1} />
        <Stat label="Selesai" value={done} tone="#3FBF6E" i={2} />
        <Stat label="Aktif" value={active} tone="#FF6A5C" i={3} />
      </div>

      <section className="card reveal" style={{ "--i": 4 } as CSSProperties}>
        <div className="section-head">
          <h2>Selesai 7 hari terakhir</h2>
        </div>
        <div className="bars">
          {week.map((d, i) => (
            <div key={d.k} className={`bars__col${d.k === todayKey() ? " is-today" : ""}`}>
              <span className="bars__n">{d.n}</span>
              <span className="bars__track">
                <i style={{ "--h": d.h, "--i": i } as CSSProperties} />
              </span>
              <span className="bars__label">{d.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card reveal" style={{ "--i": 5 } as CSSProperties}>
        <div className="section-head">
          <h2>Progres per kategori</h2>
        </div>
        <ul className="cat-progress">
          {CATEGORIES.map((c, i) => {
            const list = tasks.filter((t) => t.category === c.id);
            const d = list.filter((t) => t.done).length;
            const pct = list.length ? d / list.length : 0;
            return (
              <li key={c.id} style={{ "--c": c.color, "--p": pct, "--i": i } as CSSProperties}>
                <span className="cat-progress__label">
                  {c.label}
                  <em>
                    {d}/{list.length}
                  </em>
                </span>
                <span className="cat-progress__track">
                  <i />
                </span>
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn btn--ghost-danger btn--full" onClick={clearDone} disabled={!done}>
          <IconTrash width={18} height={18} /> Hapus semua yang selesai ({done})
        </button>
      </section>
    </div>
  );
}
