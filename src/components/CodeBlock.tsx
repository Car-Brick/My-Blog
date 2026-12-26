"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

export default function CodeBlock({ language, children, lines = 0 }: { language: string; children: ReactNode; lines?: number }) {
  const [expanded, setExpanded] = useState(false);
  const folded = lines > 18 && !expanded;
  const pre = useRef<HTMLPreElement>(null);
  const [label, setLabel] = useState("复制");

  useEffect(() => {
    if (label === "复制") return;
    const timeout = setTimeout(() => setLabel("复制"), 2200);
    return () => clearTimeout(timeout);
  }, [label]);

  async function copyCode() {
    if (!pre.current) return;
    try {
      await navigator.clipboard.writeText(pre.current.textContent ?? "");
      setLabel("已复制");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setLabel("请手动复制");
    }
  }

  const Icon = label === "已复制" ? Check : Copy;
  return (
    <div className="code-block">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.025] pl-5 text-xs text-secondary">
        <span className="font-mono uppercase tracking-wider">{language}</span>
        <button
          type="button"
          onClick={copyCode}
          className="inline-flex cursor-pointer items-center gap-1.5 px-4 py-3 hover:text-accent"
          aria-live="polite"
        >
          <Icon className="size-3.5" aria-hidden />{label}
        </button>
      </div>
      <pre ref={pre} tabIndex={0} className={folded ? "folded" : undefined}>{children}</pre>
      {lines > 18 && (
        <button
          className="block w-full cursor-pointer border-t border-white/10 py-3 text-sm text-accent hover:bg-white/5"
          type="button"
          aria-expanded={expanded}
          onClick={() => {
            if (expanded) pre.current?.parentElement?.scrollIntoView({ block: "start" });
            setExpanded(!expanded);
          }}
        >
          {folded ? `展开全部 ${lines} 行` : "收起代码"}
        </button>
      )}
    </div>
  );
}
