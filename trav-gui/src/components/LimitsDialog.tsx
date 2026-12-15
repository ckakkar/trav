"use client";

import { useEffect, useState } from "react";
import { Modal } from "./Modal";

/** Bytes per second ↔ the KB/s the fields show (0 = no limit). */
const kb = (b: number) => Math.round(b / 1024);

/** One `setLimits` call: these torrents get these limits (bytes per second, 0 = none). */
export interface LimitsChange {
  hashes: string[];
  download: number;
  upload: number;
}

export interface LimitsTarget {
  hashes: string[];
  name: string;
  /** Each torrent's own limits now, in the order of `hashes`. */
  limits: { download: number; upload: number }[];
}

/**
 * Speed limits for one or more torrents, on top of the overall ones. With
 * several torrents whose limits differ, a field shows "mixed" and, left alone,
 * keeps each torrent's own: editing the download limit never resets uploads.
 */
export function LimitsDialog({
  target,
  onClose,
  onSave,
}: {
  target: LimitsTarget | null;
  onClose: () => void;
  onSave: (changes: LimitsChange[]) => void;
}) {
  // KB/s, or null: "mixed", each keeps its own.
  const [down, setDown] = useState<number | null>(0);
  const [up, setUp] = useState<number | null>(0);
  useEffect(() => {
    if (!target) return;
    const same = (k: "download" | "upload") => new Set(target.limits.map((l) => l[k])).size === 1;
    setDown(same("download") ? kb(target.limits[0].download) : null);
    setUp(same("upload") ? kb(target.limits[0].upload) : null);
  }, [target]);
  const many = (target?.hashes.length ?? 0) > 1;

  /** The calls to make: torrents grouped by the limits they end up with. */
  const changes = (t: LimitsTarget, d: number | null, u: number | null): LimitsChange[] => {
    const groups = new Map<string, LimitsChange>();
    t.hashes.forEach((hash, i) => {
      const download = d === null ? t.limits[i].download : d * 1024;
      const upload = u === null ? t.limits[i].upload : u * 1024;
      const key = `${download}:${upload}`;
      const g = groups.get(key);
      if (g) g.hashes.push(hash);
      else groups.set(key, { hashes: [hash], download, upload });
    });
    return [...groups.values()];
  };

  const field = (label: string, value: number | null, set: (n: number | null) => void) => (
    <label className="field">
      <span className="label">{label}</span>
      <span className="num-input">
        <input
          className="input mono"
          type="number"
          min={0}
          value={value ?? ""}
          placeholder={value === null ? "mixed" : undefined}
          data-autofocus={label.startsWith("Download") || undefined}
          onChange={(e) => set(e.target.value === "" && value === null ? null : Math.max(0, Math.round(Number(e.target.value) || 0)))}
        />
        <span className="mono faint">KB/s</span>
      </span>
    </label>
  );
  return (
    <Modal
      open={!!target}
      onClose={onClose}
      label="Speed limits"
      width={460}
      eyebrow={many ? `${target!.hashes.length} torrents` : "Speed limits"}
      title={many ? "Limit these torrents" : target?.name}
    >
      {target && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(changes(target, down, up));
          }}
        >
          <div className="modal-body">
            <div className="limits-fields">
              {field("Download", down, setDown)}
              {field("Upload", up, setUp)}
            </div>
            <p className="mono faint hint">
              0 = no limit of its own. The overall limits in Settings still apply.
              {(down === null || up === null) && " A field left at “mixed” keeps each torrent’s own limit."}
            </p>
          </div>
          <footer className="modal-foot">
            <button type="button" className="btn ghost" onClick={() => onSave([{ hashes: target.hashes, download: 0, upload: 0 }])}>
              Remove limits
            </button>
            <div className="foot-actions">
              <button type="button" className="btn ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn primary">
                Set limits
              </button>
            </div>
          </footer>
        </form>
      )}
    </Modal>
  );
}
