"use client";

import { memo, useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { MASCOT_NAME, type Mood } from "@/lib/mascot";

/* ------------------------------------------------------------------
   Pelacak pointer bersama: satu listener untuk semua maskot,
   dibatasi 1x per frame lewat requestAnimationFrame.
   ------------------------------------------------------------------ */
type Listener = (x: number, y: number) => void;
const listeners = new Set<Listener>();
let frame = 0;
let px = 0;
let py = 0;

function onPointer(e: PointerEvent) {
  px = e.clientX;
  py = e.clientY;
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    listeners.forEach((l) => l(px, py));
  });
}

function subscribe(l: Listener) {
  if (!listeners.size) {
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
  }
  listeners.add(l);
  return () => {
    listeners.delete(l);
    if (!listeners.size) {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    }
  };
}

/* ------------------------------------------------------------------
   Bentuk "berbulu": lingkaran dengan tonjolan kecil yang tidak seragam.
   Dihitung sekali saat modul dimuat (deterministik).
   ------------------------------------------------------------------ */
const f = (n: number) => n.toFixed(1);
function fuzzy(cx: number, cy: number, rx: number, ry: number, bumps: number, depth: number) {
  let d = "";
  for (let i = 0; i <= bumps; i++) {
    const a = (i / bumps) * Math.PI * 2 - Math.PI / 2;
    const x = cx + rx * Math.cos(a);
    const y = cy + ry * Math.sin(a);
    if (i === 0) {
      d = `M${f(x)} ${f(y)}`;
      continue;
    }
    const am = ((i - 0.5) / bumps) * Math.PI * 2 - Math.PI / 2;
    const k = depth * (0.65 + 0.7 * (((i * 53) % 11) / 10));
    d += `Q${f(cx + (rx + k) * Math.cos(am))} ${f(cy + (ry + k) * Math.sin(am))} ${f(x)} ${f(y)}`;
  }
  return d + "Z";
}

const BODY = fuzzy(100, 112, 68, 66, 38, 7);
const FACE = fuzzy(100, 117, 50, 43, 30, 4);
const TUFTS = [
  [40, 104],
  [34, 140],
  [160, 104],
  [166, 140],
  [66, 170],
  [134, 170],
];
const STAR = "M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10Z";
const SPARKS = [
  { x: -6, y: 46, s: 1.1, d: 0 },
  { x: 204, y: 34, s: 0.9, d: 0.45 },
  { x: -12, y: 150, s: 0.7, d: 0.8 },
  { x: 214, y: 150, s: 1, d: 0.25 },
  { x: 100, y: -4, s: 0.65, d: 0.6 },
];
const NAVY = "#030E50";

type MouthKind = "cat" | "smile" | "open" | "frown" | "o" | "O" | "sleep" | "squiggle";
const MOUTH: Record<Mood, MouthKind> = {
  idle: "cat",
  wave: "smile",
  happy: "smile",
  cheer: "open",
  celebrate: "open",
  excited: "open",
  sad: "frown",
  sleepy: "sleep",
  thinking: "squiggle",
  worried: "o",
  surprised: "O",
};
const BLUSH = new Set<Mood>(["happy", "wave", "cheer", "celebrate", "excited"]);

export interface MascotProps {
  mood?: Mood;
  size?: number;
  /** mata mengikuti kursor / sentuhan */
  track?: boolean;
  /** tertidur jika tidak ada aktivitas selama 30 detik */
  sleepWhenIdle?: boolean;
  /** dipanggil saat maskot diklik (maskot juga memantul) */
  onPoke?: () => void;
  /** tanpa interaksi klik */
  still?: boolean;
  className?: string;
}

function MascotBase({ mood = "idle", size = 120, track = false, sleepWhenIdle = false, onPoke, still = false, className = "" }: MascotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [asleep, setAsleep] = useState(false);
  const [waking, setWaking] = useState(false);
  const m: Mood = asleep ? "sleepy" : waking ? "surprised" : mood;

  const poke = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove("is-poked");
    void el.offsetWidth; // mulai ulang animasi
    el.classList.add("is-poked");
  }, []);

  // berkedip & telinga bergerak secara acak (animasi pendek, bukan loop terus-menerus)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t1 = 0;
    let t2 = 0;
    const loop = () => {
      t1 = window.setTimeout(() => {
        el.classList.add("is-blinking");
        if (Math.random() < 0.35) el.classList.add("is-twitching");
        t2 = window.setTimeout(() => el.classList.remove("is-blinking", "is-twitching"), 600);
        loop();
      }, 2200 + Math.random() * 3800);
    };
    loop();
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // hentikan semua animasi saat maskot tidak terlihat di layar
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-paused", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // mata mengikuti pointer
  useEffect(() => {
    const el = ref.current;
    if (!track || !el) return;
    return subscribe((x, y) => {
      const r = el.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height * 0.5);
      const dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, dist / 220);
      el.style.setProperty("--lx", ((dx / dist) * 4.5 * k).toFixed(2));
      el.style.setProperty("--ly", ((dy / dist) * 4 * k).toFixed(2));
    });
  }, [track]);

  // tertidur saat menganggur, kaget saat dibangunkan
  useEffect(() => {
    if (!sleepWhenIdle) return;
    let last = Date.now();
    let sleeping = false;
    let wakeT = 0;
    const wake = () => {
      last = Date.now();
      if (!sleeping) return;
      sleeping = false;
      setAsleep(false);
      setWaking(true);
      clearTimeout(wakeT);
      wakeT = window.setTimeout(() => setWaking(false), 1300);
    };
    const evs = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"] as const;
    evs.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    const iv = window.setInterval(() => {
      if (!sleeping && Date.now() - last > 30_000) {
        sleeping = true;
        setAsleep(true);
      }
    }, 5000);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, wake));
      clearInterval(iv);
      clearTimeout(wakeT);
    };
  }, [sleepWhenIdle]);

  // memantul kecil setiap kali ekspresi berubah
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    poke();
  }, [m, poke]);

  const handleClick = () => {
    if (still) return;
    poke();
    onPoke?.();
  };
  const handleKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  const eyes = m === "celebrate" ? "arc" : m === "sleepy" ? "closed" : "open";
  const mouth = MOUTH[m];
  const brows = m === "sad" || m === "worried" ? "sad" : m === "thinking" ? "think" : m === "surprised" ? "up" : null;
  const u = (s: string) => `url(#${id}${s})`;

  return (
    <div
      ref={ref}
      className={`mascot mascot--${m}${still ? "" : " mascot--interactive"} ${className}`}
      style={{ "--ms": `${size}px` } as CSSProperties}
      role={still ? "img" : "button"}
      tabIndex={still ? undefined : 0}
      aria-label={still ? MASCOT_NAME : `${MASCOT_NAME}, ketuk untuk menyapa`}
      onClick={handleClick}
      onKeyDown={still ? undefined : handleKey}
    >
      <span className="mascot__shadow" aria-hidden />
      <div className="mascot__poke">
        <div className="mascot__jump">
          <div className="mascot__bob">
            <svg viewBox="-25 -15 250 230" aria-hidden focusable="false">
              <defs>
                <radialGradient id={`${id}b`} cx=".38" cy=".3" r=".8">
                  <stop offset="0" stopColor="#74A9FF" />
                  <stop offset=".5" stopColor="#2F7BFB" />
                  <stop offset="1" stopColor="#1C48C2" />
                </radialGradient>
                <radialGradient id={`${id}f`} cx=".5" cy=".3" r=".75">
                  <stop offset="0" stopColor="#CFE0FF" />
                  <stop offset=".65" stopColor="#8DB7FF" />
                  <stop offset="1" stopColor="#5E97FB" />
                </radialGradient>
                <linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#5E98FF" />
                  <stop offset="1" stopColor="#2766EC" />
                </linearGradient>
                <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#4F90FF" />
                  <stop offset="1" stopColor="#1E56D8" />
                </linearGradient>
                <radialGradient id={`${id}i`} cx=".45" cy=".4" r=".65">
                  <stop offset="0" stopColor="#4F70F2" />
                  <stop offset=".55" stopColor="#1E3FB2" />
                  <stop offset="1" stopColor="#081664" />
                </radialGradient>
                <clipPath id={`${id}c`}>
                  <ellipse cx="78" cy="108" rx="20.5" ry="22.5" />
                  <ellipse cx="122" cy="108" rx="20.5" ry="22.5" />
                </clipPath>
              </defs>

              {/* telinga */}
              <g className="m-ear-l">
                <path d="M44 80 Q34 40 52 16 Q72 26 92 52 Z" fill={u("e")} />
                <path d="M53 62 Q47 40 56 28 Q68 36 78 52 Z" fill="#C3D7FC" opacity=".6" />
              </g>
              <g className="m-ear-r">
                <path d="M156 80 Q166 40 148 16 Q128 26 108 52 Z" fill={u("e")} />
                <path d="M147 62 Q153 40 144 28 Q132 36 122 52 Z" fill="#C3D7FC" opacity=".6" />
              </g>

              {/* kaki */}
              <ellipse cx="78" cy="182" rx="16" ry="11" fill="#1E4FD0" />
              <ellipse cx="122" cy="182" rx="16" ry="11" fill="#1E4FD0" />

              {/* badan berbulu */}
              <path d={BODY} fill={u("b")} />
              <ellipse cx="66" cy="72" rx="20" ry="9" transform="rotate(-35 66 72)" fill="#fff" opacity=".2" />
              <g stroke="#B5D0FF" strokeOpacity=".28" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
                {TUFTS.map(([x, y]) => (
                  <path key={`${x}-${y}`} d={`M${x - 5} ${y + 2} q5 -8 10 0`} />
                ))}
              </g>

              {/* wajah */}
              <path d={FACE} fill={u("f")} />
              {BLUSH.has(m) && (
                <g fill="#FF8FB1" opacity=".55">
                  <ellipse cx="57" cy="135" rx="9" ry="5" />
                  <ellipse cx="143" cy="135" rx="9" ry="5" />
                </g>
              )}

              {/* mata */}
              {eyes === "open" && (
                <g className="m-eyes">
                  <ellipse cx="78" cy="108" rx="20.5" ry="22.5" fill="#fff" />
                  <ellipse cx="122" cy="108" rx="20.5" ry="22.5" fill="#fff" />
                  <g clipPath={u("c")}>
                    <g className="m-pupils">
                      <circle cx="79" cy="111" r="16.5" fill={u("i")} />
                      <circle cx="79" cy="112" r="9" fill={NAVY} />
                      <circle cx="72.5" cy="103" r="6" fill="#fff" />
                      <circle cx="85" cy="118" r="2.4" fill="#fff" opacity=".9" />
                      <circle cx="121" cy="111" r="16.5" fill={u("i")} />
                      <circle cx="121" cy="112" r="9" fill={NAVY} />
                      <circle cx="114.5" cy="103" r="6" fill="#fff" />
                      <circle cx="127" cy="118" r="2.4" fill="#fff" opacity=".9" />
                    </g>
                  </g>
                  <ellipse cx="78" cy="108" rx="20.5" ry="22.5" fill="none" stroke="#1E3FB2" strokeOpacity=".25" strokeWidth="1.5" />
                  <ellipse cx="122" cy="108" rx="20.5" ry="22.5" fill="none" stroke="#1E3FB2" strokeOpacity=".25" strokeWidth="1.5" />
                </g>
              )}
              {eyes === "arc" && (
                <g stroke={NAVY} strokeWidth="5" strokeLinecap="round" fill="none">
                  <path d="M62 112 Q78 94 94 112" />
                  <path d="M106 112 Q122 94 138 112" />
                </g>
              )}
              {eyes === "closed" && (
                <g stroke={NAVY} strokeWidth="4.5" strokeLinecap="round" fill="none">
                  <path d="M62 108 Q78 120 94 108" />
                  <path d="M106 108 Q122 120 138 108" />
                </g>
              )}

              {/* alis */}
              {brows && (
                <g stroke={NAVY} strokeWidth="3.5" strokeLinecap="round" fill="none" className="m-brows">
                  {brows === "sad" && (
                    <>
                      <path d="M62 84 L86 77" />
                      <path d="M138 84 L114 77" />
                    </>
                  )}
                  {brows === "think" && (
                    <>
                      <path d="M62 80 Q74 71 88 77" />
                      <path d="M112 81 L136 81" />
                    </>
                  )}
                  {brows === "up" && (
                    <>
                      <path d="M62 78 Q74 70 88 76" />
                      <path d="M112 76 Q126 70 138 78" />
                    </>
                  )}
                </g>
              )}

              {/* hidung & mulut */}
              <path d="M96.5 130 h7 l-3.5 4 z" fill={NAVY} stroke={NAVY} strokeWidth="1.5" strokeLinejoin="round" />
              <g className="m-mouth">
                {mouth === "cat" && <path d="M92 137 q4 4.5 8 0 q4 4.5 8 0" stroke={NAVY} strokeWidth="2.6" fill="none" strokeLinecap="round" />}
                {mouth === "smile" && (
                  <>
                    <path d="M90 136 Q100 154 110 136 Z" fill={NAVY} strokeLinejoin="round" />
                    <ellipse cx="100" cy="141.5" rx="5" ry="2.8" fill="#FF7E9D" />
                  </>
                )}
                {mouth === "open" && (
                  <>
                    <path d="M87 135 Q100 162 113 135 Z" fill={NAVY} strokeLinejoin="round" />
                    <ellipse cx="100" cy="143.5" rx="6.5" ry="3.6" fill="#FF7E9D" />
                  </>
                )}
                {mouth === "frown" && <path d="M92 144 Q100 135 108 144" stroke={NAVY} strokeWidth="3" fill="none" strokeLinecap="round" />}
                {mouth === "o" && <ellipse cx="100" cy="141" rx="4" ry="5" fill={NAVY} />}
                {mouth === "O" && <ellipse cx="100" cy="142" rx="6.5" ry="8" fill={NAVY} />}
                {mouth === "sleep" && <path d="M95 140 Q100 144 105 140" stroke={NAVY} strokeWidth="2.6" fill="none" strokeLinecap="round" />}
                {mouth === "squiggle" && <path d="M92 141 q4 -4 8 0 t8 0" stroke={NAVY} strokeWidth="2.6" fill="none" strokeLinecap="round" />}
              </g>

              {/* tangan */}
              <g className="m-arm-l">
                <ellipse cx="34" cy="130" rx="12" ry="20" transform="rotate(30 34 130)" fill={u("a")} />
              </g>
              <g className="m-arm-r">
                <ellipse cx="166" cy="130" rx="12" ry="20" transform="rotate(-30 166 130)" fill={u("a")} />
              </g>

              {/* aksesori per ekspresi */}
              {m === "cheer" && (
                <>
                  <g className="m-mega">
                    <g transform="rotate(-14 110 140)">
                      <rect x="104" y="134" width="11" height="12" rx="3" fill="#1E3FB2" />
                      <path d="M114 133 L156 116 Q164 140 156 164 L114 147 Z" fill="#F2F6FF" stroke="#1E3FB2" strokeWidth="2.5" strokeLinejoin="round" />
                      <path d="M130 127 L130 153" stroke="#2875FB" strokeWidth="5" />
                      <ellipse cx="157" cy="140" rx="6" ry="24" fill="#C3D7FC" stroke="#1E3FB2" strokeWidth="2.5" />
                      <rect x="127" y="150" width="8" height="15" rx="3" fill="#1E3FB2" />
                    </g>
                  </g>
                  <g stroke={NAVY} strokeWidth="3.5" strokeLinecap="round">
                    <path className="m-sound" d="M176 100 l13 -9" />
                    <path className="m-sound" d="M180 122 l16 -2" style={{ animationDelay: ".15s" }} />
                    <path className="m-sound" d="M178 144 l14 6" style={{ animationDelay: ".3s" }} />
                  </g>
                </>
              )}
              {(m === "celebrate" || m === "excited") &&
                SPARKS.slice(0, m === "excited" ? 2 : SPARKS.length).map((s, i) => (
                  <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.s})`}>
                    <path className="m-spark" d={STAR} fill={i % 2 ? "#8DB7FF" : "#FFC23C"} style={{ animationDelay: `${s.d}s` }} />
                  </g>
                ))}
              {m === "sleepy" && (
                <g fill="#1E3FB2" stroke="#fff" strokeWidth="4" paintOrder="stroke" fontWeight="800" fontFamily="inherit">
                  <text className="m-z" x="150" y="44" fontSize="22">z</text>
                  <text className="m-z" x="166" y="26" fontSize="28" style={{ animationDelay: "1s" }}>z</text>
                  <text className="m-z" x="184" y="8" fontSize="34" style={{ animationDelay: "2s" }}>Z</text>
                </g>
              )}
              {m === "thinking" && (
                <text className="m-q" x="168" y="54" fontSize="42" fontWeight="800" fill="#2875FB" stroke="#fff" strokeWidth="4" paintOrder="stroke" fontFamily="inherit">
                  ?
                </text>
              )}
              {m === "surprised" && (
                <text className="m-q" x="170" y="48" fontSize="44" fontWeight="800" fill="#FF6A5C" stroke="#fff" strokeWidth="4" paintOrder="stroke" fontFamily="inherit">
                  !
                </text>
              )}
              {m === "sad" && <path className="m-tear" d="M60 128 q-5 8 0 11.5 q5 -3.5 0 -11.5z" fill="#8CC4FF" />}
              {m === "worried" && <path className="m-sweat" d="M160 44 q-10 15 0 21 q10 -6 0 -21z" fill="#D6EBFF" stroke="#2875FB" strokeWidth="1.5" />}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export const Mascot = memo(MascotBase);

/* ------------------------------------------------------------------
   Hook kecil untuk gelembung ucapan
   ------------------------------------------------------------------ */
export function useBubble(duration = 3200) {
  const [bubble, setBubble] = useState<{ id: number; text: string } | null>(null);
  const timer = useRef<number>(undefined);
  const say = useCallback(
    (text: string) => {
      clearTimeout(timer.current);
      setBubble({ id: Date.now(), text });
      timer.current = window.setTimeout(() => setBubble(null), duration);
    },
    [duration],
  );
  useEffect(() => () => clearTimeout(timer.current), []);
  return { bubble, say };
}
