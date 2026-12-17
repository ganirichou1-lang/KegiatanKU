"use client";

import { useEffect, useState } from "react";
import { formatLong, greeting, todayKey } from "@/lib/date";
import { IconBell, IconSearch } from "./Icons";

interface Props {
  name: string;
  pending: number;
  onBell: () => void;
  onSearch: () => void;
}

export function Header({ name, pending, onBell, onSearch }: Props) {
  const [hello, setHello] = useState(() => greeting(new Date().getHours()));
  useEffect(() => {
    const id = setInterval(() => setHello(greeting(new Date().getHours())), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="header">
      <div className="header__text">
        <p className="header__hello">
          {hello}, <span className="wave" aria-hidden>👋</span>
        </p>
        <h1 className="header__name">{name}!</h1>
        <p className="header__date">{formatLong(todayKey())}</p>
      </div>
      <div className="header__actions">
        <button type="button" className="icon-btn" onClick={onBell} aria-label={`${pending} kegiatan menunggu`}>
          <IconBell className={pending ? "bell-ring" : undefined} />
          {pending > 0 && <span className="icon-btn__badge">{pending > 9 ? "9+" : pending}</span>}
        </button>
        <button type="button" className="icon-btn" onClick={onSearch} aria-label="Cari kegiatan">
          <IconSearch />
        </button>
      </div>
    </header>
  );
}
