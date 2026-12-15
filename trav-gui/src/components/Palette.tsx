"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DIALOG, useChoreo } from "@/lib/motion";
import { anyOverlay, pushOverlay } from "@/lib/overlays";
import { Magnet, Search } from "lucide-react";
import type { TorrentSummary } from "@/lib/types";
import { looksLikeMagnet, pct } from "@/lib/format";

export interface Command {
  id: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
  run: () => void;
}

function score(q: string, s: string): number {
  if (!q) return 1;
  const a = s.toLowerCase();
  const b = q.toLowerCase();
  const i = a.indexOf(b);
  if (i >= 0) return 100 - i;
  // Subsequence fallback.
  let j = 0;
  for (const ch of a) if (ch === b[j]) j++;
  return j === b.length ? 10 : 0;
}

export function Palette({
  open,
  onClose,
  commands,
  torrents,
  onJump,
  onMagnet,
}: {
  open: boolean;
  onClose: () => void;
  commands: Command[];
  torrents: TorrentSummary[];
  onJump: (hash: string) => void;
  onMagnet: (uri: string) => void;
}) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useChoreo(DIALOG);

  // Each opening is a fresh element: re-opening during the exit animation must
  // not resurrect the previous (frozen) input and its stale query.
  const session = useRef(0);
  const wasOpen = useRef(open);
  // Focus goes back where it came from when the palette closes. Note the
  // opener while rendering the opening: by the time effects run, the input's
  // autoFocus has already taken focus.
  const opener = useRef<HTMLElement | null>(null);
  if (!wasOpen.current && open && typeof document !== "undefined") {
    const a = document.activeElement;
    opener.current = a instanceof HTMLElement && a !== document.body ? a : null;
  }
  if (wasOpen.current && !open) session.current += 1;
  wasOpen.current = open;
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) {
      setQ("");
      setIdx(0);
      requestAnimationFrame(() => input.current?.focus());
      return pushOverlay(input);
    } else if (opener.current) {
      const back = opener.current;
      opener.current = null;
      // Not when a command opened a dialog of its own (Create torrent…): that
      // dialog has focus now, and Enter must not reopen the palette behind it.
      // (Back into a dialog the palette was opened over is fine.)
      requestAnimationFrame(() => {
        if (back.isConnected && (!anyOverlay() || back.closest('[aria-modal="true"]'))) back.focus();
      });
    }
  }, [open]);
  // Arrow keys move a choice that stays in view.
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-idx="${idx}"]`)?.scrollIntoView({ block: "nearest" });
  }, [idx]);

  const results = useMemo(() => {
    const out: Command[] = [];
    if (looksLikeMagnet(q)) out.push({ id: "magnet", label: "Add this magnet link", icon: <Magnet size={14} />, run: () => onMagnet(q.trim()) });
    const cmds = commands
      .map((c) => ({ c, s: score(q, c.label) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.c);
    const ts = q
      ? torrents
          .map((t) => ({ t, s: score(q, t.name) }))
          .filter((x) => x.s > 0)
          .sort((a, b) => b.s - a.s)
          .slice(0, 8)
          .map(({ t }): Command => ({ id: `t:${t.infoHash}`, label: t.name, hint: `${t.status} · ${pct(t.progress, 0)}`, run: () => onJump(t.infoHash) }))
      : [];
    return [...out, ...cmds, ...ts];
  }, [q, commands, torrents, onJump, onMagnet]);

  useEffect(() => setIdx(0), [q]);

  const run = (c?: Command) => {
    if (!c) return;
    onClose();
    c.run();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key={session.current}
          className="modal-scrim palette-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div
            className="palette"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onKeyDown={(e) => {
              // Esc closes from anywhere in the palette; Tab stays inside it.
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              } else if (e.key === "Tab") {
                e.preventDefault();
                input.current?.focus();
              }
            }}
            initial={dialog.initial}
            animate={dialog.animate}
            exit={dialog.exit}
            transition={dialog.transition}
          >
            <div className="palette-input">
              <Search size={15} />
              <input
                ref={input}
                autoFocus
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={results[idx] ? `palette-opt-${idx}` : undefined}
                aria-label="Command"
                value={q}
                placeholder="Type a command, a torrent name, or paste a magnet…"
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setIdx((i) => Math.min(results.length - 1, i + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setIdx((i) => Math.max(0, i - 1));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    run(results[idx]);
                  }
                }}
              />
              <kbd>esc</kbd>
            </div>
            <div className="palette-list" role="listbox" id="palette-list" ref={list}>
              {results.length === 0 && <div className="palette-empty mono faint">no matches</div>}
              {results.map((c, i) => (
                <button key={c.id} id={`palette-opt-${i}`} data-idx={i} tabIndex={-1} role="option" aria-selected={i === idx} className="palette-item" onMouseEnter={() => setIdx(i)} onClick={() => run(c)}>
                  <span className="palette-icon">{c.icon}</span>
                  <span className="palette-label">{c.label}</span>
                  {c.hint && <span className="palette-hint mono">{c.hint}</span>}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
