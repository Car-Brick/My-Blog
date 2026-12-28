"use client";

import { Maximize2, X } from "lucide-react";
import { useRef, type ReactNode } from "react";

export default function Architecture({ title, children }: { title: string; children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <section id="architecture" className="scroll-mt-24">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">系统架构</h2>
        <button type="button" onClick={() => modal.current?.showModal()}
          className="flex cursor-pointer items-center gap-2 py-2 text-sm text-body hover:text-white">
          <Maximize2 size={15} aria-hidden />放大查看
        </button>
      </div>
      {children}
      <dialog ref={modal} aria-label={`${title}系统架构`} className="architecture-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget || (event.target as Element).closest("a")) modal.current?.close();
        }}>
        <div className="p-4 sm:p-8">
          <div className="mb-5 flex items-center justify-between gap-2 text-lg font-medium">
            {title} · 系统架构
            <button type="button" onClick={() => modal.current?.close()} aria-label="关闭架构图"
              className="cursor-pointer rounded-lg p-2 hover:bg-white/10">
              <X size={20} aria-hidden />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </section>
  );
}
