"use client";

import type { GlobalStats } from "@/lib/types";
import type { Link } from "@/lib/engine";
import { Turtle } from "lucide-react";
import { bytes, rate } from "@/lib/format";
import { Tween } from "@/lib/tween";

export function StatusBar({
  stats,
  link,
  onLimits,
  onAltSpeed,
}: {
  stats: GlobalStats | null;
  link: Link;
  onLimits: () => void;
  /** Switch the alternative limits on or off. */
  onAltSpeed: (on: boolean) => void;
}) {
  const linkLabel = { connecting: "connecting", online: "engine", offline: "offline" }[link];
  return (
    <footer className="statusbar mono">
      <span className="sb-item" data-link={link}>
        <span className="sdot" />
        {linkLabel}
      </span>
      {stats && (
        <>
          <span className="sb-item" title={stats.connectable ? "Peers can reach you" : "No inbound connections seen yet — forward the port or enable UPnP"}>
            port {stats.listenPort}
            <span className={stats.connectable ? "ok-text" : "faint"}>{stats.connectable ? " ● open" : " ○"}</span>
          </span>
          <span className="sb-item sb-minor">dht {stats.dhtNodes}</span>
          <span className="sb-item sb-minor">peers {stats.connectedPeers}</span>
          {stats.freeSpace != null && <span className="sb-item">free {bytes(stats.freeSpace)}</span>}
          <span className="sb-spacer" />
          <button
            className="sb-item sb-btn sb-turtle"
            data-on={stats.altSpeed || undefined}
            aria-pressed={stats.altSpeed}
            onClick={() => onAltSpeed(!stats.altSpeed)}
            title={stats.altSpeed ? "Alternative speed limits are on (click to turn off)" : "Turn on the alternative speed limits"}
            aria-label="Alternative speed limits"
          >
            <Turtle size={13} />
          </button>
          <button className="sb-item sb-btn" onClick={onLimits} title="Bandwidth limits" aria-label="Download speed: bandwidth limits">
            <span className="accent-text">↓</span> <Tween value={stats.downloadRate} format={rate} />
            {stats.downloadLimit > 0 && <span className="faint"> / {rate(stats.downloadLimit)}</span>}
          </button>
          <button className="sb-item sb-btn" onClick={onLimits} title="Bandwidth limits" aria-label="Upload speed: bandwidth limits">
            <span className="up-text">↑</span> <Tween value={stats.uploadRate} format={rate} />
            {stats.uploadLimit > 0 && (
              <span className="faint" title={stats.uploadAuto ? "Automatic limit: keeps uploads from slowing downloads" : undefined}>
                {" "}/ {stats.uploadAuto ? "auto " : ""}
                {rate(stats.uploadLimit)}
              </span>
            )}
          </button>
        </>
      )}
    </footer>
  );
}
