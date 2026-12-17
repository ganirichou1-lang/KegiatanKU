export type CategoryId = "kerja" | "belajar" | "olahraga" | "pribadi" | "belanja" | "lainnya";
export type Priority = "rendah" | "sedang" | "tinggi";
export type Tab = "home" | "tasks" | "calendar" | "profile";

export interface Task {
  id: string;
  title: string;
  note?: string;
  category: CategoryId;
  /** Format YYYY-MM-DD (waktu lokal) */
  date: string;
  /** Format HH:MM, opsional */
  time?: string;
  priority: Priority;
  done: boolean;
  createdAt: number;
  completedAt?: number;
}

export type TaskDraft = Omit<Task, "id" | "createdAt" | "done" | "completedAt">;

export interface Settings {
  name: string;
  theme: "light" | "dark";
}
