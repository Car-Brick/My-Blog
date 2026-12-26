"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, X, CornerDownLeft } from "lucide-react";
import { searchCatalog } from "@/lib/search";
import type { CatalogEntry } from "@/lib/catalog";

export default function SearchDialog({ onOpen }: { onOpen: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<CatalogEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(0);
  const results = searchCatalog(items ?? [], query);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else if (!document.querySelector("dialog[open]")) setOpen(true);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  useEffect(() => {
    if (!open) return;
    onOpen();
    dialog.current?.showModal();
    input.current?.focus();
    const controller = new AbortController();
    setError(false);
    fetch("/api/search", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setItems)
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [open, onOpen]);

  return (
    <>
      <button type="button" className="search-trigger" aria-label="全站搜索" aria-keyshortcuts="Control+k Meta+k" onClick={() => setOpen(true)}>
        <Search size={17} aria-hidden />
        <kbd className="hidden md:inline">Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="全站搜索"
        className="search-dialog"
        onClose={() => {
          setOpen(false);
          setQuery("");
          setItems(null);
          setSelected(0);
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3">
            <Search size={19} className="text-accent" aria-hidden />
            <input
              ref={input}
              value={query}
              aria-label="搜索文章、项目、面试经历"
              aria-controls="search-results"
              aria-expanded={open}
              role="combobox"
              autoComplete="off"
              aria-activedescendant={results.length ? "result-" + selected : undefined}
              placeholder="搜索文章、项目、面试经历…"
              className="min-w-0 flex-1 py-2 text-base focus-visible:outline-none"
              onChange={(event) => {
                setQuery(event.target.value);
                setSelected(0);
                document.getElementById("search-results")?.scrollTo(0, 0);
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || results.length === 0) return;
                if (event.key === "Enter") {
                  event.preventDefault();
                  document.getElementById("result-" + selected)?.click();
                }
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const step = event.key === "ArrowDown" ? 1 : -1;
                  const index = (selected + step + results.length) % results.length;
                  setSelected(index);
                  document.getElementById("result-" + index)?.scrollIntoView({ block: "nearest" });
                }
              }}
            />
            <button type="button" aria-label="关闭搜索" onClick={() => dialog.current?.close()} className="cursor-pointer p-2 text-muted hover:text-white">
              <X size={18} aria-hidden />
            </button>
          </div>
          <div id="search-results" role="listbox" aria-label="搜索结果" className="max-h-[52dvh] overflow-y-auto overscroll-contain p-2">
            {results.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                id={"result-" + index}
                role="option"
                aria-selected={index === selected}
                className="block scroll-m-1 rounded-xl px-4 py-3 aria-selected:bg-accent/10"
                onClick={() => dialog.current?.close()}
                onMouseMove={() => setSelected(index)}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs text-accent">{item.section}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.title}</span>
                  {index === selected && <CornerDownLeft className="size-4 text-accent" aria-hidden />}
                </div>
                <p className="mt-1 truncate text-[13px] text-muted">{item.snippet}</p>
              </Link>
            ))}
          </div>
          {!results.length && (
            <p role="status" className="px-4 pb-7 pt-3 text-center text-sm text-secondary">
              {error ? "索引加载失败，请关闭后重试" : !items ? "正在加载索引…" : "没有匹配的内容，试试其他关键词"}
            </p>
          )}
          <div className="flex justify-between border-t border-white/10 px-5 py-3 text-xs text-muted">
            <span aria-live="polite">{results.length} 条结果</span>
            <span className="hidden sm:inline">↑ ↓ 选择　 Enter 打开　 Esc 关闭</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
