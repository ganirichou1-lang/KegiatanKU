"use client";

import { useEffect, useRef, useState } from "react";
import type { Mood } from "@/lib/mascot";
import { IconPlus } from "./Icons";
import { Mascot } from "./Mascot";

interface Props {
  title: string;
  text?: string;
  action?: string;
  onAction?: () => void;
  /** ekspresi maskot; null = pakai ilustrasi kartu biasa */
  mood?: Mood | null;
}

export function EmptyState({ title, text, action, onAction, mood = "sleepy" }: Props) {
  const [startled, setStartled] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Piko yang sedang tidur akan kaget kalau diketuk, lalu tidur lagi
  const poke = () => {
    if (mood !== "sleepy") return;
    setStartled(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStartled(false), 1800);
  };

  return (
    <div className="empty">
      {mood ? (
        <div className="empty__mascot">
          <Mascot mood={startled ? "surprised" : mood} size={136} track={mood !== "sleepy"} onPoke={poke} />
        </div>
      ) : (
        <div className="empty__art" aria-hidden>
          <span className="empty__card empty__card--1" />
          <span className="empty__card empty__card--2" />
          <span className="empty__card empty__card--3" />
        </div>
      )}
      <p className="empty__title">{title}</p>
      {text && <p className="empty__text">{text}</p>}
      {action && onAction && (
        <button type="button" className="btn btn--soft" onClick={onAction}>
          <IconPlus width={18} height={18} /> {action}
        </button>
      )}
    </div>
  );
}
