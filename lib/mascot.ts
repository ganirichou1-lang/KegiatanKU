export type Mood =
  | "idle"
  | "happy"
  | "wave"
  | "cheer"
  | "celebrate"
  | "excited"
  | "sad"
  | "sleepy"
  | "thinking"
  | "worried"
  | "surprised";

export const MASCOT_NAME = "Piko";

export const LINES: Record<Mood, string[]> = {
  idle: ["Halo! Aku Piko 😺", "Ada yang bisa kubantu?", "Aku siap mencatat!"],
  wave: ["Halo! Mau catat kegiatan apa hari ini?", "Yuk isi jadwalmu! ✍️", "Aku siap bantu mencatat 😺", "Tekan tombol + di pojok ya!"],
  cheer: ["Ayo semangat! 📣", "Satu per satu, pasti beres!", "Kamu pasti bisa!", "Fokus! Kamu hebat!"],
  happy: ["Keren, lanjutkan! 😸", "Sedikit lagi!", "Progresmu mantap!", "Aku bangga padamu!"],
  celebrate: ["Hore! Semua beres! 🎉", "Kamu luar biasa!", "Waktunya istirahat 😸", "Juara hari ini! 🏆"],
  excited: ["Wah, kegiatan baru! ✨", "Asyik!"],
  sad: ["Yah… 😿"],
  sleepy: ["Zzz… eh, aku bangun! 😳"],
  thinking: ["Hmm… tidak ketemu 🤔", "Coba kata kunci lain?"],
  worried: ["Ada kegiatan yang terlambat nih… 😥", "Yuk kejar yang tertinggal!", "Jangan menyerah, ayo!"],
  surprised: ["Eh?! 😳"],
};

export const DONE_LINES = [
  "Mantap! Satu kegiatan beres ✅",
  "Kerja bagus! 🎉",
  "Yes! Lanjut yang berikutnya 💪",
  "Satu lagi selesai, keren!",
];

export function pick(list: string[], not?: string): string {
  const pool = list.length > 1 ? list.filter((x) => x !== not) : list;
  return pool[Math.floor(Math.random() * pool.length)];
}
