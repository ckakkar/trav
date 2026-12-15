"use client";

import { useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Dices, FolderOpen, Shuffle } from "lucide-react";
import type { GlobalStats, Settings } from "@/lib/types";
import { bytes } from "@/lib/format";
import { call, getAutostart, pickFolder, setAutostart } from "@/lib/rpc";
import { Modal } from "./Modal";
import { LabelledBy, Toggle } from "./AddDialog";
import { applyTheme, chooseTheme, effectiveTheme, matchTheMac, THEME_GROUPS, THEMES, useDarkAppearance, type Theme, type ThemeChoice } from "./theme";

export interface UiPrefs extends ThemeChoice {
  theme: Theme;
  notify: boolean;
  confirmRemove: boolean;
  scanlines: boolean;
  /** Mac app: look for new releases on launch and every few hours. */
  autoUpdate: boolean;
  /** Mac app: no idle sleep while transfers are running. */
  keepAwake: boolean;
  /** Download speed beside the menu bar icon. */
  menuBarSpeed: boolean;
}

export const SECTIONS = ["Downloads", "Bandwidth", "Network", "Appearance", "App"] as const;

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** Minutes after midnight ↔ "HH:MM" for time inputs. */
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
function minutes(value: string, fallback: number) {
  const [h, m] = value.split(":").map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? (h * 60 + m) % 1440 : fallback;
}
export type Section = (typeof SECTIONS)[number];

/** The themes in gallery order, for arrow keys and Shuffle. */
const GALLERY: Theme[] = THEME_GROUPS.flatMap((g) => g.ids);

/**
 * The theme gallery: a picture of each theme, in its family. A click puts it on
 * at once, blooming out from the card; arrow keys move between cards.
 */
function ThemeGallery({ prefs, onPrefs, dark }: { prefs: UiPrefs; onPrefs: (p: UiPrefs) => void; dark: boolean }) {
  const current = effectiveTheme(prefs, dark);
  const label = (id?: Theme) => THEMES.find((t) => t.id === id)?.label ?? "—";
  // With Match the Mac, which appearance a click chooses for: the one the Mac
  // is in, to begin with; the other can be set without switching the Mac.
  const [slot, setSlot] = useState<"light" | "dark">(dark ? "dark" : "light");
  const forDark = prefs.autoTheme ? slot === "dark" : dark;
  const chosen = prefs.autoTheme ? effectiveTheme(prefs, forDark) : current;
  const [focusId, setFocusId] = useState<Theme>(chosen);
  const grid = useRef<HTMLDivElement>(null);

  const pick = (id: Theme, from?: HTMLElement | null) => {
    // Put it on now if it's for the appearance on screen.
    if (forDark === dark) {
      const r = from?.getBoundingClientRect();
      applyTheme(id, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
    }
    onPrefs(chooseTheme(prefs, id, forDark));
    setFocusId(id);
  };
  const card = (id: Theme) => grid.current?.querySelector<HTMLElement>(`[data-pick="${id}"]`) ?? null;
  // Opening on a theme far down the list shows it.
  useEffect(() => {
    card(chosen)?.scrollIntoView?.({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Arrows move along the gallery (wrapping); Home and End jump to the ends.
  // Space and Enter pick, as on any button.
  const onKeyDown = (e: KeyboardEvent) => {
    const i = GALLERY.indexOf(focusId);
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? GALLERY[(i + 1) % GALLERY.length]
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? GALLERY[(i - 1 + GALLERY.length) % GALLERY.length]
          : e.key === "Home"
            ? GALLERY[0]
            : e.key === "End"
              ? GALLERY[GALLERY.length - 1]
              : null;
    if (!next) return;
    e.preventDefault();
    setFocusId(next);
    card(next)?.focus();
  };

  return (
    <div className="set-row set-row-wide">
      <div className="set-label theme-head">
        <div>
          <div id="theme-label">Theme</div>
          <div className="mono faint set-hint">
            {prefs.autoTheme
              ? `Light mode: ${label(prefs.lightTheme)} · Dark mode: ${label(prefs.darkTheme)}`
              : "a click puts it on · ⌘⇧L steps through them"}
          </div>
          {prefs.autoTheme && (
            <div className="seg theme-slots" role="radiogroup" aria-label="Choose the theme for">
              {(["light", "dark"] as const).map((x) => (
                <button key={x} type="button" className="chip" role="radio" aria-checked={slot === x} onClick={() => setSlot(x)}>
                  {x === "light" ? "Light mode" : "Dark mode"}
                  {(x === "dark") === dark && <span className="faint"> · now</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          className="btn ghost"
          onClick={(e) => {
            const others = GALLERY.filter((id) => id !== chosen);
            pick(others[Math.floor(Math.random() * others.length)], e.currentTarget);
          }}
        >
          <Shuffle size={13} /> Shuffle
        </button>
      </div>
      <div className="theme-groups" role="group" aria-labelledby="theme-label" ref={grid} onKeyDown={onKeyDown}>
        {THEME_GROUPS.map((g) => (
          <div key={g.label} className="theme-group">
            <div className="theme-group-title">{g.label}</div>
            <div className="theme-picks">
              {g.ids.map((id) => {
                const t = THEMES.find((x) => x.id === id)!;
                const badge = prefs.autoTheme ? (prefs.lightTheme === id ? "light" : prefs.darkTheme === id ? "dark" : null) : null;
                return (
                  <button
                    key={t.id}
                    className="theme-pick"
                    data-pick={t.id}
                    aria-pressed={chosen === t.id}
                    tabIndex={(GALLERY.includes(focusId) ? focusId : chosen) === t.id ? 0 : -1}
                    onFocus={() => setFocusId(t.id)}
                    onClick={(e) => pick(t.id, e.currentTarget)}
                  >
                    <span className="theme-shot" style={{ background: t.bg, borderColor: t.line }}>
                      {/* A picture of the theme; without one, its colours stand in. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/themes/${t.id}.jpg`} alt="" loading="lazy" decoding="async" draggable={false} onError={(e) => (e.currentTarget.hidden = true)} />
                      <i style={{ background: t.accent }} />
                    </span>
                    <span className="theme-name">
                      {t.label}
                      {badge && <span className="theme-slot mono">{badge}</span>}
                    </span>
                    <span className="theme-note faint">{t.note}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  // The visible label names the row's switches and number fields for VoiceOver.
  const id = useId();
  return (
    <div className="set-row">
      <div className="set-label">
        <div id={id}>{label}</div>
        {hint && <div className="mono faint set-hint">{hint}</div>}
      </div>
      <div className="set-control">
        <LabelledBy.Provider value={id}>{children}</LabelledBy.Provider>
      </div>
    </div>
  );
}

function Num({ value, onChange, suffix, min = 0, max, step = 1 }: { value: number; onChange: (n: number) => void; suffix?: string; min?: number; max?: number; step?: number }) {
  const named = useContext(LabelledBy);
  return (
    <div className="num-input">
      <input
        aria-labelledby={named}
        className="input mono"
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))}
      />
      {suffix && <span className="mono faint">{suffix}</span>}
    </div>
  );
}

export function SettingsDialog({
  open,
  onClose,
  prefs,
  onPrefs,
  stats,
  onSaved,
  onError,
  version,
  onCheckUpdates,
  section,
  onSection,
}: {
  open: boolean;
  onClose: () => void;
  prefs: UiPrefs;
  onPrefs: (p: UiPrefs) => void;
  stats: GlobalStats | null;
  onSaved: () => void;
  onError: (m: string) => void;
  version: string;
  onCheckUpdates: () => Promise<void>;
  /** The section on show. App keeps it, so Settings reopens where it was left, or where a shortcut points. */
  section: Section;
  onSection: (s: Section) => void;
}) {
  const dark = useDarkAppearance();
  const [s, setS] = useState<Settings | null>(null);
  const [orig, setOrig] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [login, setLogin] = useState(false);
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    if (open) getAutostart().then(setLogin).catch(() => {});
  }, [open]);

  // Load once per opening. Depending on `onError` re-fetched on every parent
  // render (each 500 ms poll) and silently discarded unsaved edits.
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  });
  useEffect(() => {
    if (!open) return;
    let live = true;
    call<Settings>("getSettings")
      .then((v) => {
        if (!live) return;
        setS(v);
        setOrig(JSON.stringify(v));
      })
      .catch((e) => live && onErrorRef.current(String(e?.message ?? e)));
    return () => {
      live = false;
    };
  }, [open]);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((x) => (x ? { ...x, [k]: v } : x));
  const dirty = s && JSON.stringify(s) !== orig;

  const save = async () => {
    if (!s) return;
    if (!s.downloadDir.trim().startsWith("/")) {
      onErrorRef.current("Choose a save folder: the default save folder needs a full path, such as /Users/you/Downloads.");
      return;
    }
    setSaving(true);
    try {
      const v = await call<Settings>("setSettings", s);
      setS(v);
      setOrig(JSON.stringify(v));
      onSaved();
    } catch (e) {
      onError(String((e as Error)?.message ?? e));
    } finally {
      setSaving(false);
    }
  };

  const kb = (b: number) => Math.round(b / 1024);

  return (
    <Modal open={open} onClose={onClose} label="Settings" eyebrow="Preferences" title="Settings" width={800}>
      <div className="settings">
        <nav className="set-nav">
          {SECTIONS.map((x) => (
            <button key={x} className="set-nav-item" aria-current={section === x} onClick={() => onSection(x)}>
              {x}
            </button>
          ))}
          <div className="set-nav-foot mono faint">
            {stats && (
              <>
                <div>port {stats.listenPort}</div>
                <div>{stats.connectable ? "reachable ●" : "not yet reachable ○"}</div>
                <div>dht {stats.dhtNodes} nodes</div>
                {stats.upnp && <div className="ellipsis" title={stats.upnp}>router {stats.upnp}</div>}
              </>
            )}
          </div>
        </nav>
        <div className="set-body" key={section}>
          {!s ? (
            <div className="mono faint">Loading…</div>
          ) : section === "Downloads" ? (
            <>
              <Row label="Default save folder" hint="new torrents land here unless you pick another">
                <div className="field-row">
                  <input className="input mono" value={s.downloadDir} onChange={(e) => set("downloadDir", e.target.value)} spellCheck={false} aria-label="Default save folder" aria-invalid={!s.downloadDir.trim().startsWith("/") || undefined} />
                  <button
                    className="btn"
                    aria-label="Choose save folder"
                    onClick={async () => {
                      const p = await pickFolder(s.downloadDir);
                      if (p) set("downloadDir", p);
                    }}
                  >
                    <FolderOpen size={14} />
                  </button>
                </div>
              </Row>
              <Row label="Watch folder" hint="a .torrent saved here is added by itself, then renamed to .torrent.added">
                <div className="field-row">
                  <input className="input mono" value={s.watchDir ?? ""} placeholder="off" readOnly aria-label="Watch folder" />
                  <button
                    className="btn"
                    aria-label="Choose watch folder"
                    onClick={async () => {
                      const p = await pickFolder(s.watchDir ?? s.downloadDir);
                      if (p) set("watchDir", p);
                    }}
                  >
                    <FolderOpen size={14} />
                  </button>
                  {s.watchDir && (
                    <button className="btn ghost" onClick={() => set("watchDir", null)}>
                      Turn off
                    </button>
                  )}
                </div>
              </Row>
              <Row label="Active downloads" hint="the rest wait in the queue · 0 = no limit">
                <Num value={s.maxActiveDownloads} onChange={(v) => set("maxActiveDownloads", v)} max={500} />
              </Row>
              <Row label="Stop seeding at ratio" hint="0 = seed forever">
                <Num value={s.seedRatioLimit} onChange={(v) => set("seedRatioLimit", v)} step={0.1} suffix="×" />
              </Row>
            </>
          ) : section === "Bandwidth" ? (
            <>
              <Row label="Download limit" hint="0 = unlimited">
                <Num value={kb(s.downloadLimit)} onChange={(v) => set("downloadLimit", v * 1024)} suffix="KB/s" />
              </Row>
              <Row label="Upload limit" hint="0 = no fixed limit">
                <Num value={kb(s.uploadLimit)} onChange={(v) => set("uploadLimit", v * 1024)} suffix="KB/s" />
              </Row>
              <Row label="Keep uploads from slowing downloads" hint="without a fixed limit, ease uploads off when they start queueing on your connection">
                <Toggle checked={s.autoUploadLimit} onChange={(v) => set("autoUploadLimit", v)} label="" />
              </Row>
              <Row label="Upload slots per torrent" hint="peers unchoked at once">
                <Num value={s.uploadSlots} onChange={(v) => set("uploadSlots", v)} min={1} max={200} />
              </Row>
              <Row label="Alternative download limit" hint="in force while the turtle in the status bar is on · 0 = unlimited">
                <Num value={kb(s.altDownloadLimit)} onChange={(v) => set("altDownloadLimit", v * 1024)} suffix="KB/s" />
              </Row>
              <Row label="Alternative upload limit" hint="0 = no fixed limit">
                <Num value={kb(s.altUploadLimit)} onChange={(v) => set("altUploadLimit", v * 1024)} suffix="KB/s" />
              </Row>
              <Row label="Use them on a schedule" hint="switch the alternative limits on and off by themselves">
                <Toggle checked={s.altSchedule} onChange={(v) => set("altSchedule", v)} label="" />
              </Row>
              {s.altSchedule && (
                <Row label="When" hint={s.altFrom > s.altTo ? "runs past midnight into the next day" : s.altFrom === s.altTo ? "all day" : undefined}>
                  <div className="schedule">
                    <div className="field-row">
                      <input className="input mono" type="time" aria-label="From" value={hhmm(s.altFrom)} onChange={(e) => set("altFrom", minutes(e.target.value, s.altFrom))} />
                      <span className="faint">to</span>
                      <input className="input mono" type="time" aria-label="To" value={hhmm(s.altTo)} onChange={(e) => set("altTo", minutes(e.target.value, s.altTo))} />
                    </div>
                    <div className="seg days" role="group" aria-label="Days">
                      {DAYS.map((d, i) => (
                        <button
                          key={i}
                          type="button"
                          className="chip"
                          role="checkbox"
                          aria-checked={(s.altDays & (1 << i)) !== 0}
                          aria-label={DAY_NAMES[i]}
                          onClick={() => set("altDays", s.altDays ^ (1 << i))}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </Row>
              )}
              <div className="presets">
                {[0, 512, 1024, 5 * 1024, 20 * 1024].map((v) => (
                  <button key={v} className="chip" onClick={() => set("downloadLimit", v * 1024)}>
                    ↓ {v === 0 ? "∞" : `${bytes(v * 1024, 0)}/s`}
                  </button>
                ))}
              </div>
            </>
          ) : section === "Network" ? (
            <>
              <Row label="Listen port" hint="TCP and UDP (µTP, DHT)">
                <div className="field-row">
                  <Num value={s.listenPort} onChange={(v) => set("listenPort", Math.min(65535, v))} max={65535} />
                  <button className="btn" title="Random port" aria-label="Random port" onClick={() => set("listenPort", 20000 + Math.floor(Math.random() * 40000))}>
                    <Dices size={14} />
                  </button>
                </div>
              </Row>
              <Row label="Port forwarding" hint="ask the router to open the listen port (UPnP or NAT-PMP)">
                <Toggle checked={s.enableUpnp} onChange={(v) => set("enableUpnp", v)} label="" />
              </Row>
              <Row label="µTP & hole punching" hint="reach peers over UDP too, including ones behind routers that block incoming connections">
                <Toggle checked={s.enableUtp} onChange={(v) => set("enableUtp", v)} label="" />
              </Row>
              <Row label="DHT" hint="trackerless peer discovery (needed for most magnets)">
                <Toggle checked={s.enableDht} onChange={(v) => set("enableDht", v)} label="" />
              </Row>
              <Row label="Peer exchange" hint="learn peers from peers">
                <Toggle checked={s.enablePex} onChange={(v) => set("enablePex", v)} label="" />
              </Row>
              <Row label="Local peer discovery" hint="find peers on your own network and swap at LAN speed">
                <Toggle checked={s.enableLsd} onChange={(v) => set("enableLsd", v)} label="" />
              </Row>
              <Row label="Public trackers" hint="also ask well-known open trackers for peers (never for private torrents)">
                <Toggle checked={s.publicTrackers} onChange={(v) => set("publicTrackers", v)} label="" />
              </Row>
              <Row label="Encryption" hint="reaches peers that insist on it and gets past BitTorrent throttling">
                <div className="seg" role="radiogroup" aria-label="Encryption">
                  {(
                    [
                      ["prefer", "Prefer"],
                      ["require", "Require"],
                      ["off", "Off"],
                    ] as const
                  ).map(([v, label]) => (
                    <button key={v} className="chip" role="radio" aria-checked={s.encryption === v} onClick={() => set("encryption", v)}>
                      {label}
                    </button>
                  ))}
                </div>
              </Row>
              <Row label="Peers per torrent">
                <Num value={s.maxPeersPerTorrent} onChange={(v) => set("maxPeersPerTorrent", v)} min={1} max={2000} />
              </Row>
              <Row label="Peers overall">
                <Num value={s.maxPeersGlobal} onChange={(v) => set("maxPeersGlobal", v)} min={10} max={20000} />
              </Row>
            </>
          ) : section === "App" ? (
            <>
              <Row label="Check for updates automatically" hint="new releases come from GitHub, signed">
                <Toggle checked={prefs.autoUpdate} onChange={(v) => onPrefs({ ...prefs, autoUpdate: v })} label="" />
              </Row>
              <Row label={`Version ${version}`} hint="installs and relaunches in place">
                <button
                  className="btn"
                  disabled={checking}
                  onClick={async () => {
                    setChecking(true);
                    await onCheckUpdates();
                    setChecking(false);
                  }}
                >
                  {checking ? "Checking…" : "Check now"}
                </button>
              </Row>
              <Row label="Open at login" hint="starts in the background, in the Dock and menu bar">
                <Toggle
                  checked={login}
                  onChange={(v) =>
                    setAutostart(v)
                      .then(setLogin)
                      .catch((e) => onError(String(e?.message ?? e)))
                  }
                  label=""
                />
              </Row>
              <Row label="Keep the Mac awake while transferring" hint="the display can still sleep">
                <Toggle checked={prefs.keepAwake} onChange={(v) => onPrefs({ ...prefs, keepAwake: v })} label="" />
              </Row>
              <Row label="Show speed in the menu bar" hint="next to Trav's icon while downloading">
                <Toggle checked={prefs.menuBarSpeed} onChange={(v) => onPrefs({ ...prefs, menuBarSpeed: v })} label="" />
              </Row>
              <Row label="Notify when a download completes">
                <Toggle checked={prefs.notify} onChange={(v) => onPrefs({ ...prefs, notify: v })} label="" />
              </Row>
              <Row label="Confirm before removing">
                <Toggle checked={prefs.confirmRemove} onChange={(v) => onPrefs({ ...prefs, confirmRemove: v })} label="" />
              </Row>
            </>
          ) : (
            <>
              <Row label="Match the Mac's appearance" hint="one theme in Light mode, another in Dark mode">
                <Toggle checked={!!prefs.autoTheme} onChange={(v) => onPrefs(matchTheMac(prefs, v, dark))} label="" />
              </Row>
              <ThemeGallery prefs={prefs} onPrefs={onPrefs} dark={dark} />
              <Row label="CRT scanlines" hint="Phosphor only">
                <Toggle checked={prefs.scanlines} onChange={(v) => onPrefs({ ...prefs, scanlines: v })} label="" />
              </Row>
            </>
          )}
        </div>
      </div>
      <footer className="modal-foot">
        <span className="mono faint">{section === "Appearance" || section === "App" ? "these apply instantly" : dirty ? "unsaved changes" : "engine settings"}</span>
        <div className="foot-actions">
          <button className="btn ghost" onClick={onClose}>
            Close
          </button>
          <button className="btn primary" disabled={!dirty || saving} onClick={save}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </footer>
    </Modal>
  );
}
