"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ListTree, Maximize, Minimize, X } from "lucide-react";
import { usePathname } from "next/navigation";

interface Section {
  id: string;
  text: string;
  level: number;
}

export default function ReadingLayout({ children, singleColumn }: { children: ReactNode; singleColumn?: boolean }) {
  const pathname = usePathname();
  const [focused, setFocused] = useState(false);
  const [resumed, setResumed] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const article = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const toc = useRef<HTMLElement>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    function exitFocus(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) setFocused(false);
    }
    window.addEventListener("keydown", exitFocus);
    return () => window.removeEventListener("keydown", exitFocus);
  }, []);

  useEffect(() => {
    const key = "reading:" + pathname;
    let timer: ReturnType<typeof setTimeout>;
    let pending = 0;
    let last = 0;
    function save() {
      clearTimeout(pending);
      try {
        if (last < 0.04 || last >= 0.98) localStorage.removeItem(key);
        else localStorage.setItem(key, String(last));
      } catch { /* Storage may be disabled. */ }
    }
    function remember() {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      if (distance < window.innerHeight) return;
      last = window.scrollY / distance;
      clearTimeout(pending);
      pending = window.setTimeout(save, 250);
    }
    const frame = requestAnimationFrame(() => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      if (!location.hash && window.scrollY < 5 && distance > window.innerHeight) {
        try {
          const fraction = Number(localStorage.getItem(key));
          if (fraction >= 0.04 && fraction < 0.98) {
            window.scrollTo(0, fraction * distance);
            setResumed(true);
            timer = setTimeout(() => setResumed(false), 6000);
          }
        } catch { /* A private window can still read articles. */ }
      }
      window.addEventListener("scroll", remember, { passive: true });
    });
    function flush() {
      if (pending) save();
    }
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("scroll", remember);
      window.removeEventListener("pagehide", flush);
    };
  }, [pathname]);

  useEffect(() => {
    const root = article.current;
    if (!root) return;
    const headings = Array.from(root.querySelectorAll<HTMLElement>(".prose-custom > :is(h2,h3,h4)[id]"))
      .filter((heading) => heading.textContent?.trim());
    setSections(headings.map((heading) => ({
      id: heading.id,
      text: heading.textContent!.trim(),
      level: Number(heading.tagName[1]),
    })));

    let frame = 0;
    let offsets: number[] = [];
    let end = 0;
    function update() {
      frame = 0;
      const top = window.scrollY;
      const fraction = end > 0 ? Math.min(1, Math.max(0, top / end)) : 0;
      if (progress.current) progress.current.style.transform = `scaleX(${fraction})`;
      let index = 0;
      while (index + 1 < offsets.length && offsets[index + 1] <= top + 120) index++;
      if (fraction === 1) index = offsets.length - 1;
      setActive(headings[index]?.id ?? "");
    }
    function measure() {
      cancelAnimationFrame(frame);
      offsets = headings.map((heading) => heading.getBoundingClientRect().top + window.scrollY);
      end = document.documentElement.scrollHeight - window.innerHeight;
      update();
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(document.body);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [children]);

  useEffect(() => {
    const list = toc.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!list || !current) return;
    const top = current.offsetTop;
    if (top < list.scrollTop || top + current.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = top - list.clientHeight / 2;
    }
  }, [active]);

  function openContents() {
    drawer.current?.showModal();
    drawer.current?.querySelector('[aria-current="location"]')?.scrollIntoView({ block: "center" });
  }

  const showContents = sections.length > 1 && !singleColumn;
  const links = sections.map(({ id, text, level }) => (
    <a
      key={id}
      href={`#${id}`}
      aria-current={active === id ? "location" : undefined}
      className="toc-link"
      style={{ paddingLeft: 14 + (level - 2) * 14 }}
      onClick={() => drawer.current?.close()}
    >
      {text}
    </a>
  ));
  return (
    <div className="reader" data-focused={focused} data-single-column={singleColumn}>
      <div className="reading-tools">
        {resumed && (
          <button type="button" onClick={() => { window.scrollTo(0, 0); setResumed(false); }}>已恢复进度 · 回到开头</button>
        )}
        {showContents && !focused && (
          <button type="button" className="xl:hidden" aria-label="打开本文目录" onClick={openContents}>
            <ListTree size={18} />
          </button>
        )}
        <button type="button" aria-label={focused ? "退出专注阅读" : "专注阅读"} title={focused ? "退出专注阅读" : "专注阅读"}
          aria-pressed={focused} onClick={() => setFocused(!focused)}>
          {focused ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>
      <dialog ref={drawer} className="toc-drawer" aria-label="章节导航">
        <div className="mb-3 flex items-center justify-between text-base font-semibold">
          本文目录
          <button type="button" className="p-2" aria-label="关闭目录" onClick={() => drawer.current?.close()}><X size={18} /></button>
        </div>
        <nav aria-label="移动目录" className="max-h-[58dvh] overflow-y-auto overscroll-contain">{links}</nav>
      </dialog>
      <div ref={progress} style={{ transform: "scaleX(0)" }} aria-hidden className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-indigo-400 to-sky-300" />
      <article ref={article} className="min-w-0 [overflow-wrap:anywhere]">{children}</article>
      {showContents && (
        <aside className="sticky top-28 hidden self-start xl:block">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-body">
            <ListTree className="size-4 text-accent" aria-hidden />本文目录
          </h2>
          <nav ref={toc} aria-label="本文目录" className="relative max-h-[calc(100dvh-11rem)] overflow-y-auto overscroll-contain">
            {links}
          </nav>
        </aside>
      )}
    </div>
  );
}
