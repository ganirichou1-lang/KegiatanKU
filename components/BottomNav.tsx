"use client";

import type { CSSProperties } from "react";
import type { Tab } from "@/lib/types";
import { IconCalendar, IconHome, IconTasks, IconUser } from "./Icons";

const ITEMS: { id: Tab; label: string; Icon: typeof IconHome }[] = [
  { id: "home", label: "Beranda", Icon: IconHome },
  { id: "tasks", label: "Kegiatan", Icon: IconTasks },
  { id: "calendar", label: "Kalender", Icon: IconCalendar },
  { id: "profile", label: "Profil", Icon: IconUser },
];

export function BottomNav({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const idx = ITEMS.findIndex((i) => i.id === tab);
  return (
    <nav className="nav" aria-label="Navigasi utama" style={{ "--idx": idx } as CSSProperties}>
      <div className="nav__inner">
        <span className="nav__indicator" aria-hidden />
        {ITEMS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`nav__item${tab === id ? " is-active" : ""}`}
            onClick={() => onChange(id)}
            aria-current={tab === id ? "page" : undefined}
            aria-label={label}
          >
            <Icon width={23} height={23} />
            <span className="nav__label">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
