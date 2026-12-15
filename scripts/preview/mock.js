// A fake engine behind Tauri's IPC, so the static UI build runs in a browser
// with live-looking transfers. Scratch tooling only; not part of the app.
(function () {
  const KiB = 1024, MiB = KiB * 1024, GiB = MiB * 1024;
  const now = () => Date.now() / 1000;
  const t0 = now();
  const hex = (n) => n.toString(16).padStart(2, "0").repeat(20).slice(0, 40);

  const T = [
    { name: "ubuntu-26.04-desktop-amd64.iso", size: 6.1 * GiB, p: 0.41, status: "downloading", rate: 3.4 * MiB, up: 220 * KiB, seeds: 48, peers: 61, files: 1 },
    { name: "Big Buck Bunny (2008) 4K 60fps", size: 1.38 * GiB, p: 0.93, status: "downloading", rate: 1.6 * MiB, up: 64 * KiB, seeds: 12, peers: 19, files: 4, sequential: true },
    { name: "Prelinger Archives — Ephemeral Films", size: 0, p: 0, status: "metadata", rate: 0, up: 0, seeds: 0, peers: 3, files: 0, noMeta: true },
    { name: "Blender 5.0 splash and demo files", size: 2.2 * GiB, p: 1, status: "seeding", rate: 0, up: 410 * KiB, seeds: 0, peers: 7, files: 23, ratio: 2.31 },
    { name: "debian-13.2.0-amd64-netinst.iso", size: 754 * MiB, p: 0.47, status: "checking", rate: 0, up: 0, seeds: 0, peers: 0, files: 1 },
    { name: "Sintel (2010) Open Movie — 1080p", size: 2.9 * GiB, p: 0.62, status: "paused", rate: 0, up: 0, seeds: 0, peers: 0, files: 3 },
    { name: "enwiki-20260901-pages-articles-multistream", size: 24.6 * GiB, p: 0, status: "queued", rate: 0, up: 0, seeds: 0, peers: 0, files: 2 },
    { name: "Fedora-Workstation-Live-44", size: 2.4 * GiB, p: 0.18, status: "error", rate: 0, up: 0, seeds: 0, peers: 0, files: 1, error: "disk write failed: no space left on device" },
  ].map((t, i) => ({
    ...t,
    infoHash: hex(0x1f + i * 23),
    addedAt: t0 - (i + 1) * 5400,
    queuePosition: i,
    pieces: 640,
    have: null,
  }));

  let last = now();
  function tick() {
    const n = now();
    const dt = Math.min(2, n - last);
    last = n;
    for (const [i, t] of T.entries()) {
      const wob = 0.75 + 0.35 * Math.sin(n * 0.7 + i * 1.7) + 0.12 * Math.sin(n * 2.3 + i);
      t.curRate = t.status === "downloading" ? t.rate * wob : 0;
      t.curUp = t.up ? t.up * (0.7 + 0.4 * Math.sin(n * 0.5 + i)) : 0;
      if (t.status === "downloading" && t.size) {
        t.p = Math.min(1, t.p + (t.curRate * dt) / t.size * (i === 1 ? 6 : 1));
        if (t.p >= 1) {
          t.status = "seeding";
          t.completedAt = n;
          fire({ type: "torrentCompleted", infoHash: t.infoHash, name: t.name });
        }
      }
      if (t.status === "checking") t.p = (t.p + dt * 0.01) % 1;
    }
  }

  function summary(t) {
    const done = t.p * t.size;
    return {
      infoHash: t.infoHash, name: t.name, status: t.status, progress: t.p, size: t.size, totalSize: t.size,
      doneBytes: done, downloaded: done, uploaded: (t.ratio || 0.2) * done,
      downloadRate: Math.round(t.curRate || 0), uploadRate: Math.round(t.curUp || 0),
      eta: t.curRate ? Math.round((t.size - done) / t.curRate) : null,
      ratio: t.ratio || (t.status === "seeding" ? 1.04 : 0.12),
      peers: t.peers, seeds: t.seeds, swarmPeers: t.peers ? t.peers * 4 : null, swarmSeeds: t.seeds ? t.seeds * 6 : null,
      addedAt: t.addedAt, completedAt: t.completedAt || (t.status === "seeding" ? t0 - 3600 : null),
      savePath: "/Users/you/Downloads", error: t.error || null, queuePosition: t.queuePosition,
      hasMetadata: !t.noMeta, sequential: !!t.sequential, private: false, availability: t.seeds ? 3.62 : 0,
    };
  }

  function bitfield(t, lead) {
    const n = t.pieces;
    const bytes = new Uint8Array(Math.ceil(n / 8));
    // Rarest-first looks scattered: a deterministic hash decides which pieces are in.
    for (let i = 0; i < n; i++) {
      const r = ((Math.sin(i * 12.9898 + t.queuePosition) * 43758.5453) % 1 + 1) % 1;
      const on = lead ? r >= t.p && r < t.p + 0.015 : r < t.p;
      if (on) bytes[i >> 3] |= 0x80 >> (i & 7);
    }
    return btoa(String.fromCharCode(...bytes));
  }

  const CLIENTS = ["qBittorrent 5.1.2", "Transmission 4.1.0", "libtorrent/2.0.11", "Deluge 2.2.0", "Trav 0.3.0", "μTorrent 3.6", "BiglyBT 4.0"];
  function details(hash) {
    const t = T.find((x) => x.infoHash === hash);
    if (!t) return null;
    const s = summary(t);
    const files = Array.from({ length: Math.max(1, t.files) }, (_, i) => {
      const size = t.files > 1 ? t.size / t.files : t.size;
      const prog = Math.min(1, Math.max(0, t.p * 1.4 - i * 0.12));
      return {
        index: i,
        path: t.files > 1 ? `${["video", "extras", "subs", "audio"][i % 4]}/${t.name.split(" ")[0].toLowerCase()}-${String(i + 1).padStart(2, "0")}.${["mkv", "png", "srt", "flac"][i % 4]}` : t.name,
        diskPath: `/Users/you/Downloads/${t.name}`,
        size, done: size * prog, progress: prog, priority: i === 2 ? 0 : 1,
      };
    });
    const peers = t.status === "downloading" || t.status === "seeding"
      ? Array.from({ length: Math.min(14, t.peers) }, (_, i) => ({
          addr: `${[89, 176, 203, 45, 151, 82][i % 6]}.${(i * 37) % 255}.${(i * 91) % 255}.${(i * 13) % 255}:${51413 + i * 7}`,
          client: CLIENTS[i % CLIENTS.length],
          flags: ["DE", "dPH", "uX", "DI", "Up", "dE", "DPh"][i % 7],
          progress: (i * 0.137) % 1,
          downloadRate: Math.round((s.downloadRate / 6) * (1 + Math.sin(i + now()) * 0.6)),
          uploadRate: Math.round((s.uploadRate / 8) * (i % 3)),
          downloaded: i * 12 * MiB, uploaded: i * 2 * MiB,
          source: ["tracker", "dht", "pex", "lsd"][i % 4],
        }))
      : [];
    return {
      summary: s,
      comment: t.noMeta ? null : "Distributed for testing Trav's interface.",
      createdBy: "mktorrent 1.1", creationDate: t0 - 86400 * 40,
      pieceLength: 4 * MiB, numPieces: t.noMeta ? 0 : t.pieces,
      pieces: t.noMeta ? "" : bitfield(t, false), piecesInProgress: t.status === "downloading" ? bitfield(t, true) : "",
      files: t.noMeta ? [] : files, peers,
      trackers: [
        { url: "udp://tracker.opentrackr.org:1337/announce", tier: 0, status: "working", message: null, peers: 50, seeds: 412, leechers: 88, nextAnnounce: now() + 1460 },
        { url: "https://torrent.ubuntu.com/announce", tier: 1, status: t.status === "error" ? "error" : "announcing", message: t.status === "error" ? "connection timed out" : null, peers: 0, seeds: null, leechers: null, nextAnnounce: null },
        { url: "udp://open.stealth.si:80/announce", tier: 2, status: "idle", message: null, peers: 0, seeds: null, leechers: null, nextAnnounce: now() + 600 },
      ],
      magnet: `magnet:?xt=urn:btih:${t.infoHash}`,
      contentPath: `/Users/you/Downloads/${t.name}`, wasted: 2 * MiB, hashFails: 0, dhtEnabled: true,
    };
  }

  let settings = {
    downloadDir: "/Users/you/Downloads", listenPort: 51413, maxPeersPerTorrent: 150, maxPeersGlobal: 600,
    maxActiveDownloads: 5, downloadLimit: 0, uploadLimit: 0, uploadSlots: 8, enableDht: true, enablePex: true,
    enableLsd: true, enableUpnp: true, enableUtp: true, seedRatioLimit: 0, autoUploadLimit: true,
    encryption: "prefer", publicTrackers: true, version: 3,
  };

  let seq = 0;
  function rpc(method, p) {
    tick();
    switch (method) {
      case "snapshot": {
        const torrents = T.map(summary);
        return {
          seq: ++seq, torrents,
          stats: {
            downloadRate: torrents.reduce((a, t) => a + t.downloadRate, 0),
            uploadRate: torrents.reduce((a, t) => a + t.uploadRate, 0),
            sessionDownloaded: 3.7 * GiB + (now() - t0) * 4 * MiB, sessionUploaded: 820 * MiB,
            downloadLimit: settings.downloadLimit, uploadLimit: 1.2 * MiB, uploadAuto: true,
            connectedPeers: 97, dhtNodes: 318, listenPort: 51413, connectable: true, freeSpace: 184 * GiB, upnp: "mapped by UPnP",
          },
        };
      }
      case "details": return details(p && p.hash);
      case "getSettings": return settings;
      case "setSettings": settings = { ...settings, ...p }; return settings;
      case "pause": case "resume": {
        for (const h of p.hashes || [p.hash]) {
          const t = T.find((x) => x.infoHash === h);
          if (t) t.status = method === "pause" ? "paused" : t.p >= 1 ? "seeding" : "downloading";
          if (t && method === "resume" && !t.rate) t.rate = 900 * KiB;
        }
        return null;
      }
      case "remove": {
        for (const h of p.hashes || [p.hash]) {
          const i = T.findIndex((x) => x.infoHash === h);
          if (i >= 0) T.splice(i, 1);
        }
        return null;
      }
      case "add": {
        const t = { name: "Night of the Living Dead (1968)", size: 1.1 * GiB, p: 0, status: "downloading", rate: 2.2 * MiB, up: 30 * KiB, seeds: 30, peers: 41, files: 2, infoHash: hex(0x90 + T.length), addedAt: now(), queuePosition: T.length, pieces: 640 };
        T.push(t);
        fire({ type: "torrentAdded", infoHash: t.infoHash, name: t.name });
        return { infoHash: t.infoHash };
      }
      case "inspect":
        return { infoHash: hex(0x77), name: "Night of the Living Dead (1968)", totalSize: 1.1 * GiB, pieceLength: 2 * MiB, numPieces: 563,
          files: [{ index: 0, path: "Night of the Living Dead.mkv", size: 1.08 * GiB }, { index: 1, path: "poster.jpg", size: 420 * KiB }],
          trackers: ["udp://tracker.opentrackr.org:1337/announce"], comment: null, createdBy: "mktorrent", private: false, alreadyAdded: false };
      default: return null;
    }
  }

  const callbacks = new Map();
  const listeners = new Map();
  let nextId = 1;
  function fire(payload) {
    for (const [, l] of listeners) if (l.event === "trav://event") callbacks.get(l.handler)?.({ event: l.event, id: 0, payload });
  }
  window.__TRAV_MOCK__ = { T, fire, settings: () => settings };

  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
    transformCallback(cb, once) {
      const id = nextId++;
      callbacks.set(id, (x) => { if (once) callbacks.delete(id); cb && cb(x); });
      return id;
    },
    unregisterCallback(id) { callbacks.delete(id); },
    convertFileSrc: (p) => p,
    async invoke(cmd, args) {
      await new Promise((r) => setTimeout(r, 8));
      switch (cmd) {
        case "rpc": return rpc(args.method, args.params || {});
        case "plugin:event|listen": { const id = nextId++; listeners.set(id, { event: args.event, handler: args.handler }); return id; }
        case "plugin:event|unlisten": return null;
        case "plugin:app|version": return "0.3.0";
        case "take_pending_opens": return [];
        case "get_autostart": return false;
        case "check_update": return null;
        default: return null;
      }
    },
  };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
})();
