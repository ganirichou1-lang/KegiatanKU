"use client";

import type { CSSProperties } from "react";
import type { Category } from "@/lib/categories";
import { CategoryIcon, IconArrowUpRight } from "./Icons";

interface Props {
  category: Category;
  total: number;
  done: number;
  index: number;
  onClick: () => void;
}

export function CategoryCard({ category, total, done, index, onClick }: Props) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <button
      type="button"
      className="cat-card"
      onClick={onClick}
      style={{ "--c": category.color, "--i": index, "--p": pct / 100 } as CSSProperties}
      aria-label={`${category.label}: ${total} kegiatan, ${pct}% selesai`}
    >
      <span className="cat-card__body">
        <span className="cat-card__deco" aria-hidden />
        <span className="cat-card__icon">
          <CategoryIcon id={category.id} width={22} height={22} />
        </span>
        <span className="cat-card__title">{category.label}</span>
        <span className="cat-card__sub">
          {total} kegiatan · {pct}%
        </span>
        <span className="cat-card__bar" aria-hidden>
          <i />
        </span>
      </span>
      <span className="cat-card__arrow" aria-hidden>
        <IconArrowUpRight width={14} height={14} strokeWidth={2.5} />
      </span>
    </button>
  );
}
