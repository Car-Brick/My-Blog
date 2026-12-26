"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Minus, Plus, RotateCcw, X } from "lucide-react";

export default function ArticleImage({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function resize(value: number) {
    const scale = Math.min(6, Math.max(1, value));
    setZoom(scale);
    if (scale === 1) setOffset({ x: 0, y: 0 });
  }

  function drag(event: PointerEvent<HTMLImageElement>) {
    if (!start.current || zoom <= 1) return;
    const width = event.currentTarget.offsetWidth * zoom / 2;
    const height = event.currentTarget.offsetHeight * zoom / 2;
    setOffset({
      x: Math.max(-width, Math.min(width, event.clientX - start.current.x)),
      y: Math.max(-height, Math.min(height, event.clientY - start.current.y)),
    });
  }

  return (
    <>
      <button className="image-trigger" type="button" aria-label={`放大${alt || "图片"}`} onClick={() => setOpen(true)}>
        {/* Markdown supports arbitrary image hosts, intrinsic sizes and local diagram URLs. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading="lazy" src={src} alt={alt} />
      </button>
      {open && createPortal(<dialog
        className="lightbox"
        aria-label={alt || "图片预览"}
        ref={dialog}
        onClose={() => { resize(1); setOpen(false); }}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
        onWheel={(event) => resize(zoom + (event.deltaY < 0 ? 0.25 : -0.25))}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          loading="lazy"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            cursor: zoom === 1 ? "zoom-in" : "grab",
          }}
          onDoubleClick={() => resize(zoom > 1 ? 1 : 2)}
          onPointerDown={(event) => {
            start.current = { x: event.clientX - offset.x, y: event.clientY - offset.y };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={drag}
          onLostPointerCapture={() => { start.current = null; }}
        />
        <span className="image-tools">
          <button type="button" aria-label="缩小" disabled={zoom <= 1} onClick={() => resize(zoom - 0.5)}><Minus /></button>
          <span className="min-w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
          <button type="button" aria-label="放大" disabled={zoom >= 6} onClick={() => resize(zoom + 0.5)}><Plus /></button>
          <button type="button" aria-label="还原" onClick={() => resize(1)}><RotateCcw /></button>
          <button type="button" aria-label="关闭图片" onClick={() => dialog.current?.close()}><X /></button>
        </span>
      </dialog>, document.body)}
    </>
  );
}
