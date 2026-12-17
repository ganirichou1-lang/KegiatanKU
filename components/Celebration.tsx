"use client";

import { useEffect, type CSSProperties } from "react";
import { Mascot } from "./Mascot";

const COLORS = ["#6A4DF4", "#FF6A5C", "#FFC23C", "#3FBF6E", "#2875FB", "#FF5FA2"];

// 36 potong confetti, nilai tetap (deterministik) supaya ringan dihitung
const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  "--x": `${(i * 37) % 100}%`,
  "--dx": `${((i * 29) % 30) - 15}vw`,
  "--d": `${2 + ((i * 7) % 10) / 10}s`,
  "--delay": `${((i * 13) % 10) / 15}s`,
  "--r": `${(i * 47) % 360}deg`,
  "--c": COLORS[i % COLORS.length],
  borderRadius: i % 3 === 0 ? "50%" : undefined,
}));

export function Celebration({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 3600);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onDone();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [onDone]);

  return (
    <div className="celebrate" onClick={onDone} role="status" aria-live="polite">
      <div className="confetti" aria-hidden>
        {CONFETTI.map((style, i) => (
          <i key={i} style={style as CSSProperties} />
        ))}
      </div>
      <div className="celebrate__card">
        <Mascot mood="celebrate" size={200} still />
        <p className="celebrate__title">Hore! 🎉</p>
        <p className="celebrate__text">Semua kegiatan hari ini sudah selesai. Kamu hebat!</p>
        <span className="celebrate__hint">ketuk untuk menutup</span>
      </div>
    </div>
  );
}
