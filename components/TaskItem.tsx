"use client";

import { memo, useState, type CSSProperties } from "react";
import type { Task } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/categories";
import { relativeLabel, todayKey } from "@/lib/date";
import { CategoryIcon, IconCheck, IconClock, IconTrash } from "./Icons";

interface Props {
  task: Task;
  index?: number;
  showDate?: boolean;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function TaskItemBase({ task, index = 0, showDate = true, onToggle, onEdit, onDelete }: Props) {
  const cat = CATEGORY_MAP[task.category];
  const [burst, setBurst] = useState(0);
  const overdue = !task.done && task.date < todayKey();

  const handleToggle = () => {
    if (!task.done) setBurst((b) => b + 1);
    onToggle(task.id);
  };

  return (
    <li
      className={`task${task.done ? " is-done" : ""}${overdue ? " is-overdue" : ""}`}
      style={{ "--i": Math.min(index, 10), "--c": cat.color } as CSSProperties}
    >
      <button type="button" className="task__icon" onClick={() => onEdit(task)} aria-label={`Ubah ${task.title}`}>
        <CategoryIcon id={task.category} width={20} height={20} />
      </button>

      <button type="button" className="task__body" onClick={() => onEdit(task)}>
        <span className="task__title">
          <span className="task__title-text">{task.title}</span>
        </span>
        <span className="task__meta">
          <span className={`prio-dot prio-dot--${task.priority}`} aria-label={`Prioritas ${task.priority}`} />
          {cat.label}
          {showDate && (
            <>
              <span className="sep">•</span>
              <span className={overdue ? "text-danger" : undefined}>{overdue ? "Terlambat · " : ""}{relativeLabel(task.date)}</span>
            </>
          )}
          {task.time && (
            <>
              <span className="sep">•</span>
              <IconClock width={13} height={13} />
              {task.time}
            </>
          )}
        </span>
      </button>

      <button type="button" className="task__del" onClick={() => onDelete(task)} aria-label="Hapus kegiatan">
        <IconTrash width={18} height={18} />
      </button>

      <button
        type="button"
        className="check"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.done ? "Tandai belum selesai" : "Tandai selesai"}
        onClick={handleToggle}
      >
        <IconCheck className="check__mark" width={16} height={16} strokeWidth={3} />
        {burst > 0 && (
          <span key={burst} className="burst" aria-hidden>
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ "--a": `${i * 45}deg` } as CSSProperties} />
            ))}
          </span>
        )}
      </button>
    </li>
  );
}

export const TaskItem = memo(TaskItemBase);
