"use client";

import { motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { MENU, useChoreo } from "@/lib/motion";

export interface MenuItem {
  label: string;
  icon?: ReactNode;
  hint?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}
export type MenuEntry = MenuItem | "sep";

export function ContextMenu({
  x,
  y,
  items,
  onClose,
  keyboard = false,
}: {
  x: number;
  y: number;
  items: MenuEntry[];
  onClose: () => void;
  /** Opened from the keyboard (Shift-F10, the menu key): start on the first item. */
  keyboard?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const choreo = useChoreo(MENU);
  const [pos, setPos] = useState({ x, y });
  const actionable = items.map((it, i) => (it !== "sep" && !it.disabled ? i : -1)).filter((i) => i >= 0);
  const [active, setActive] = useState(() => (keyboard ? (actionable[0] ?? -1) : -1));

  // Fit the window. Measure the laid-out size, not the on-screen box: menus
  // arrive scaled down (most registers' MENU choreography), so the box would
  // be measured small and the settled menu would hang off the edge.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const m = 10;
    setPos({
      x: Math.max(m, Math.min(x, window.innerWidth - w - m)),
      y: y + h > window.innerHeight - m ? Math.max(m, Math.min(y - h, window.innerHeight - h - m)) : y,
    });
  }, [x, y]);

  // The menu takes focus (VoiceOver follows its active item), and gives it back.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    return () => {
      const at = document.activeElement;
      if (prev?.isConnected && (!at || at === document.body || ref.current?.contains(at))) prev.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && onClose();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const idx = actionable.indexOf(active);
        const next = e.key === "ArrowDown" ? actionable[(idx + 1) % actionable.length] : actionable[(idx - 1 + actionable.length) % actionable.length];
        setActive(next);
      } else if (e.key === "Enter" && active >= 0) {
        const it = items[active];
        if (it !== "sep") {
          it.onSelect();
          onClose();
        }
      } else return;
      e.stopPropagation();
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", key, true);
    window.addEventListener("blur", onClose);
    window.addEventListener("resize", onClose);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("blur", onClose);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose, active, actionable, items]);

  return (
    <motion.div
      ref={ref}
      className="ctx-menu"
      role="menu"
      tabIndex={-1}
      aria-activedescendant={active >= 0 ? `ctx-item-${active}` : undefined}
      style={{ left: pos.x, top: pos.y }}
      initial={choreo.initial}
      animate={choreo.animate}
      transition={choreo.transition}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((it, i) =>
        it === "sep" ? (
          <div key={i} className="ctx-sep" />
        ) : (
          <button
            key={i}
            id={`ctx-item-${i}`}
            tabIndex={-1}
            role="menuitem"
            className={`ctx-item${it.danger ? " danger" : ""}${active === i ? " active" : ""}`}
            disabled={it.disabled}
            onMouseEnter={() => setActive(i)}
            onClick={() => {
              it.onSelect();
              onClose();
            }}
          >
            <span className="ctx-icon">{it.icon}</span>
            <span className="ctx-label">{it.label}</span>
            {it.hint && <span className="ctx-hint">{it.hint}</span>}
          </button>
        ),
      )}
    </motion.div>
  );
}
