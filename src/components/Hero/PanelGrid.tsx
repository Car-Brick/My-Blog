"use client";

import type { PointerEvent, ReactNode } from "react";

export default function PanelGrid({ children }: { children: ReactNode }) {
  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const panel = (event.target as HTMLElement).closest<HTMLElement>(".home-panel");
    if (!panel) return;
    const bounds = panel.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    panel.style.setProperty("--cursor-x", x + "px");
    panel.style.setProperty("--cursor-y", y + "px");
    if (panel.classList.contains("landscape")) {
      panel.style.setProperty("--shift-x", (x / bounds.width - 0.5) * 8 + "px");
      panel.style.setProperty("--shift-y", (y / bounds.height - 0.5) * 8 + "px");
    }
  }

  return (
    <div
      className="home-grid"
      onPointerMove={move}
    >
      {children}
    </div>
  );
}
