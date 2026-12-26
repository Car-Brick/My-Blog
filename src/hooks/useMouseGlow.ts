"use client";

import { useState, useEffect } from "react";
import { useReducedMotion } from "framer-motion";

const OFFSCREEN = { x: -1000, y: -1000 };

export default function useMouseGlow() {
  const reduced = useReducedMotion();
  const [position, setPosition] = useState(OFFSCREEN);

  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    let target = OFFSCREEN;
    let current = OFFSCREEN;

    function tick() {
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      if (Math.abs(dx) + Math.abs(dy) < 0.5) {
        frame = 0;
        return;
      }
      current = { x: current.x + dx * 0.1, y: current.y + dy * 0.1 };
      setPosition(current);
      frame = requestAnimationFrame(tick);
    }

    function onMove(event: MouseEvent) {
      target = { x: event.clientX, y: event.clientY };
      if (current === OFFSCREEN) {
        current = target;
        setPosition(current);
      }
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function onLeave() {
      cancelAnimationFrame(frame);
      frame = 0;
      current = OFFSCREEN;
      setPosition(OFFSCREEN);
    }

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reduced]);

  return reduced ? OFFSCREEN : position;
}
