"use client";

import { animate } from "framer-motion";
import { Files, FolderOpen, MessagesSquare, PenLine } from "lucide-react";
import { useEffect, useRef } from "react";
import type { HomeData } from "@/lib/home";

const metrics = [
  { key: "projects", label: "项目专栏", icon: FolderOpen },
  { key: "articles", label: "项目文章", icon: Files },
  { key: "interviews", label: "面试记录", icon: MessagesSquare },
  { key: "wordCount", label: "累计字数", icon: PenLine },
] as const;

const formatter = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 });

function Count({ value }: { value: number }) {
  const number = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = number.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = animate(0, value, {
      duration: 0.75,
      ease: "easeOut",
      onUpdate(current) { element.textContent = formatter.format(current); },
    });
    return () => animation.stop();
  }, [value]);

  return <span ref={number} className="tabular-nums" aria-hidden>{formatter.format(value)}</span>;
}

export default function WritingStats({ stats }: { stats: HomeData["stats"] }) {
  return (
    <dl aria-label="写作统计" className="home-panel writing-stats">
      {metrics.map(({ key, label, icon: Icon }) => (
        <div key={key}>
          <dt><Icon size={20} strokeWidth={1.6} aria-hidden />{label}</dt>
          <dd><span className="sr-only">{stats[key]}</span><Count value={stats[key]} /></dd>
        </div>
      ))}
    </dl>
  );
}
