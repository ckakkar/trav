# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Settings › Appearance, with a picture of every theme in its family; a click puts one on, blooming out from the card, and the arrow keys move between them. With Match the Mac on, choose whether you're picking the Light-mode or the Dark-mode theme. Open it from the palette button in the sidebar or **Themes…** in the command palette. Notifications and Confirm before removing moved to App.
- Three themes. **Blueprint** (Retro), a technical drawing: progress as dimension lines, a red-pencil bracket round the chosen row, a revision cloud round an error, dialogs on tracing paper and a title block for a status bar (built by Codex). **Circuit** (Future), a circuit board: copper traces with current running along them, gold when done, an SMD LED for each status, DIP switches and an edge connector. **E-ink** (Found objects), an e-reader screen: greys only, states told by shape and pattern, nothing glides, and things flash inverted where a real screen would refresh.
- A torrent stopped by an error says so above its stats, with Try again, Check data and Show in Finder.
- "No matches" offers Clear search and Show all; the empty library offers Create torrent too.
- The row menu opens from the keyboard (⇧F10 or the menu key).

### Changed
- Dependencies: Tauri 2.13, Next 16.5, and fixes for the security advisories against `url`, `cookie` and others in the lock file (cargo-deny is clean, `npm audit` finds nothing). Building Trav needs Rust 1.95 or later.
- CI runs on two macOS machines instead of five.

### Fixed
- Remove, Pause and their keys could act on a selected torrent the filter was hiding, or on the focused row after Escape had let go of the selection. They now act only on what's on screen.
- Speed limits for several torrents at once set every one to the first one's values, so changing only the download limit wiped another torrent's upload limit. A field whose values differ shows "mixed" and, left alone, keeps each torrent's own.
- Escape in the command palette, opened over Settings, closed Settings too and lost its changes.
- An add that finished after its dialog had moved on to another magnet closed the new dialog and lost what was typed in it.
- A save folder typed into a cancelled Add no longer sticks for the next one. Jumping to a torrent from the palette clears the search that hid it.
- The row menu fits the window in every theme, and keeps keyboard focus.
- Faint text reaches 4.5:1 contrast in Ink, Paper, Phosphor and Instrument; the keyboard ring shows on the current filter and Settings section in every theme.
- Reduce Motion: the detail pane fades instead of sliding in, and looping animations stop.
- The status bar fits a narrow window (Textmode cut off the upload speed), and its speeds open Bandwidth limits. A magnet link without an info-hash isn't offered as one.

### Added
- Four themes that turn the window into something else. **Swarm** fills it with particles that follow the transfers: pieces stream in from the edges of the window into each download's leading edge (as many as its speed), uploads leave as sparks, a finished download bursts in gold, dialogs gather out of a ring of light, a halo runs round the selected torrent and the speed readout pulls a vortex. **Departures** is a split-flap station board: names, figures and statuses are set one character to a flap, and they flip into place. **Receipt** is a till roll on a steel counter: dot-matrix headings, dot leaders, rubber-stamped statuses, the selected line circled in red pen, a torn edge between the list and the details, a barcode, and the till's display as the status bar; a finished download is stamped. **Comic** is a pop-art page: ink outlines, halftone dots, caption boxes, speech-bubble notifications and a starburst Add button.

### Removed
- The Hi-Fi, Glass, Quantum and Meadow themes, replaced by the four above. If one of them was chosen, Trav switches to Ink.

### Added
- Seven more themes. Retro: **Textmode**, a DOS text screen (blue panels in double-line frames, a cyan selection bar, grey dialogs with hard shadows, shaded block progress, a blinking cursor, a function-key line); **Teletext**, a broadcast page (eight colours, a page number, double-height titles, block-graphic progress, the four coloured keys, pages drawn a row at a time, errors that flash); **Hi-Fi**, a '70s stereo receiver (brushed aluminium between walnut cheeks, the list as an amber-lit tuning dial with a scale and a red needle, LED level meters, chrome lever switches); and **Meadow**, the blue-and-green early-2000s desktop. Future: **Glass** (frosted sheets over a slowly moving field of colour), **Instrument** (warm grey hardware, one signal orange, dot-matrix numerals behind a black display, rubber keys and slide switches) and **Quantum** (light in deep space: drifting particles, wide light type, a spectrum on whatever is active, progress as a thread of light with a particle at its head). Each moves in its own way.
- Match the Mac's appearance (Settings › Interface): pick a theme for Light mode and one for Dark mode, and Trav switches with the Mac. Themes are grouped in Settings as Originals, Retro and Future.
- The speed graphs can draw as LED columns (Textmode, Teletext, Hi-Fi) or a dot-matrix display (Instrument).

### Fixed
- A Settings Save that can't be written (say, the library folder became read-only) no longer half-applies: nothing changes until it's saved, and a retry applies everything, the listen port included.
- A blank or relative default save folder can no longer be saved, and one left over from before falls back to ~/Downloads, instead of downloads landing wherever Trav happened to be running from.
- In a short window, Settings scrolls to its lower controls instead of running them under Close and Save.
- Space, Enter and the arrow keys act on the focused button or tab instead of pausing the selected torrents, and nothing in the list reacts to keys while Create Torrent, Speed limits or an update is open.
- The command palette keeps the keyboard inside it, closes with Esc from anywhere in it, returns focus where it came from, and keeps the highlighted command in view.
- VoiceOver names every Settings switch and number field after its row.
- When adding a torrent fails (for example, its files would collide with another torrent's), the Add dialog stays open with your choices so you can pick another folder and try again.
- A file priority the engine refuses goes back to what it really is instead of looking changed. A failed Reannounce no longer also says "Reannouncing".
- ⇧↑/⇧↓ shrink a selection again when you step back toward where it started.
- With Reduce Motion on, dialogs, menus and toasts simply fade, in every theme.
- In the narrowest window the list's speed columns stay under their headings, and "No matches" shows in a short list instead of below it.
- USAGE and the README list every theme, the File menu's Create Torrent, the watch folder and the alternative limits; limits are in KB/s; the IPv6 DHT is supported.
- In a narrow window (around 900 px wide) the torrent list's last column no longer runs off the edge, in every theme.
- Trav checks for updates itself, from the app rather than the window, and if the window doesn't respond to an update it finds (it has crashed, or never loaded), offers it in a native dialog. A broken release can always be replaced; 0.3.48's couldn't.

### Added
- Three more themes, each its own world: Bevel, a mid-90s desktop (gray faces lit from the top left, navy title bars, block progress bars, a green-on-black performance graph, yellow tooltip notifications, a teal desktop behind an empty list); Bitmap, a one-bit desktop (black, white and dither, striped title bars, inverted selection, crossed checkboxes, a heavy ring around the default button); and Hologram, a heads-up display (light on a dark grid, corner brackets, notched controls, iridescent shimmering meters, a slow scan, dialogs that materialise from a line of light). Each moves in its own way, too.
- A fourth theme, Pinstripe: light, glossy and three-dimensional, with pinstriped windows, brushed-metal panels, a breathing blue gel button, barber-pole progress bars and dialogs that come down as sheets. Pick it in Settings › Interface or cycle to it with the theme button.
- Create Torrent… (File menu, ⌘N, or the command palette): make a .torrent from a file or folder, with trackers, web seeds, private, comment, source and piece size, and start seeding it straight away. Hashing streams the data (about 1.9 GB/s from cache), can be cancelled at any moment, and never follows symlinks.
- A watch folder (Settings › Downloads): any .torrent saved there is added by itself once it has finished arriving, then renamed to .torrent.added (or .torrent.invalid), so it's added only once.
- Speed limits per torrent (right-click › Speed limits…, or Overview), on top of the overall ones, kept across restarts.
- Alternative speed limits: a second pair of overall limits, switched on with the turtle in the status bar or on a schedule (hours and days, including overnight) in Settings › Bandwidth. The automatic upload limit works with whichever limit is in force.
- Move Data…: move a torrent's files to another folder, from the right-click menu or the Save path in Overview. Files are renamed in place on the same disk and copied (then removed) across disks; nothing is ever overwritten, a failure puts back what had moved, and the torrent carries on from the new folder.

### Changed
- BitTorrent v2: hybrid (v1 + v2) torrents and magnet links download through their v1 half, and a v2-only torrent or magnet now says so plainly instead of failing with "missing pieces".
- VoiceOver and the keyboard: the torrent list is a grid VoiceOver can walk (rows with positions, cells, and progress read as percentages), it follows the selected row, detail tabs are linked to their panel and switch with the arrow keys, and Tab no longer escapes an open dialog into the window behind it.
- Dependencies updated (Next.js 16.4.6, motion 14.13, lucide 1.72, Geist 1.9 and the Tauri plugins). The updater now uses zip 9, so the cargo-deny exception for zip 4's advisories is gone.

### Fixed
- In a narrow window the toolbar's Add button no longer runs off the edge: Magnet and Add shrink to their icons. In a short window the sidebar's bottom row no longer gets cut off; the filter list scrolls and the speed graph compacts.
- Number fields in Settings no longer show native spinners, which WebKit drew outside the scrolling pane.

### Changed
- Tracker statuses read Working, Announcing, Idle and Error instead of raw lowercase codes; info-hashes in the Add dialog are set in the monospace face.
- Checkboxes show a real checkmark, and keyboard focus rings match the theme (a soft lit ring in Ink, a pink rule in Paper) without being clipped inside tabs and lists.
- The speed graphs fill their width from the first seconds after launch and zoom out as history builds, instead of starting as a sliver at the right edge.

### Changed
- Dependencies updated: Tauri 2.12.5 with its plugins (updater 2.14, notifications 2.7), tokio 1.54, num-bigint 0.5, Next.js 16.4.2, React 19.3.1, motion 14.6, lucide 1.61, Geist 1.8.

### Fixed
- A crash in the window no longer leaves the dead "This page couldn't load" screen, which also stopped Trav from fetching the update that fixed it. The window restarts itself (transfers never stop), and after three failures in a minute it says so and offers Reload. Errors from the window, with their stacks, now go to Trav's log in `~/Library/Application Support/trav/logs`.

### Changed
- Switching theme blooms out from where you clicked in every theme again (from the middle of the window with ⇧⌘L or the menu).

### Changed
- Ink and Paper are redesigned as two different materials. **Ink** is a night instrument: blue-black, panels floating on the window with rounded corners, a cyan download and violet upload palette, thin sans-serif numerals, and a soft light behind the speed readout that brightens with your actual download speed. **Paper** is a risograph print: navy ink on white with a fluorescent pink overprint, square corners, heavy rules, condensed poster type set a hair off register, screen-tone dots on hover and behind dialogs, and a highlighter stroke for selection. Phosphor is unchanged.
- Motion throughout, in each theme's own manner. Dialogs, menus and toasts come into focus (Ink), are set down with a snap (Paper) or draw themselves line by line (Phosphor). Selecting a row swells a lit capsule (Ink) or swipes a highlighter across it (Paper). A changed status slides into place, filter counts nudge when they change, detail tabs slide from the side they're on, newly verified pieces flash on the piece map, toasts show how long they have left, and a finished download is stamped "Done" in Paper. Reduced Motion still turns it all off.
- The window's buttons sit inside the sidebar.

### Fixed
- Trav 0.3.48 opened to a blank window: the Add dialog read a torrent preview that wasn't there whenever nothing was waiting to be added.
- Quitting Trav (⌘Q, the Dock, or relaunching after an update) no longer leaves every transfer paused the next time it opens.
- A tracker whose announce was out while the tracker list changed (the daily public-list refresh, which also runs at launch) could stay "announcing" for the rest of the session and never announce again, while another tracker showed its results. Replies are now matched by URL.
- A magnet could stall for good if the first peer reported the wrong metadata size or sent a bad piece. Metadata is now assembled separately for each size peers report, and a dictionary that fails its hash check starts over at once, with the peers that sent it sitting out briefly.
- A magnet whose info dictionary can't be read now stops with an error instead of sitting at "fetching metadata".
- Adding a torrent that is already in the list now also adds the new link's or file's trackers, not only its peers.
- Stopping or removing a transfer flushes or deletes its files off the engine's async threads, and NAT-PMP no longer blocks one while looking up the router.
- Two different torrents can no longer write into the same file or folder (same name and save folder, including names differing only in case). Adding the second one asks for another folder; if a magnet's metadata reveals a clash, it stops with an error naming the other torrent.
- Two files in one torrent whose names differ only in how an accent is encoded (é as one character or two) no longer overwrite each other: macOS treats them as one name, and now Trav does too.
- A removed torrent can no longer write to disk afterwards. A piece still held up by the speed limit or a hash check could recreate files that "Remove and delete data" had just moved to the Trash.
- "Remove and delete data" moves only the torrent's own files to the Trash. Anything else in its folder, from you or another torrent, stays, and the folder goes too only if nothing else is in it.
- Skipping a file partway through a piece stops downloading that piece; requests already sent for it are cancelled.
- Trackers are told how much is really missing, so a torrent with skipped files no longer reports itself as a seed.
- Raising a speed limit no longer releases transfers that were already waiting far sooner than the new limit allows.
- A `.torrent` with two `info` dictionaries is refused; before, its name and files could come from a different dictionary than its info-hash.
- Dialogs no longer pull keyboard focus back every half second while you type in Settings or the Add dialog.
- File priority changes made just before switching to another torrent no longer carry over to it.
- The Add dialog no longer shows a slow-to-load torrent's files, or applies its file choices, for the next torrent in the queue.
- If installing an update fails, Install can be tried again instead of reporting that no update is waiting.

## [0.3.43] - 2026-10-15

Every way other clients reach more peers and download faster: µTP and NAT hole punching, web seeds, the Fast extension, local peer discovery and NAT-PMP.

### Added
- µTP (BEP 29): BitTorrent over UDP with LEDBAT congestion control, selective acks, fast retransmit and slow start, on the same port as TCP (the DHT shares its socket). Checked against libtorrent, the engine inside qBittorrent and Deluge, both ways over TCP and µTP. Settings › Network › µTP & hole punching; the Peers tab marks µTP peers **P**.
- NAT hole punching (BEP 55): peers behind home routers and carrier-grade NAT, which couldn't be reached at all before, are connected through a peer connected to both; both sides dial at once over µTP. Trav introduces peers to each other the same way. Marked **h**.
- Web seeds (BEP 19): HTTP mirrors from a torrent's `url-list` or a magnet's `ws=` download alongside peers, four range requests at a time, in runs of whole pieces where the swarm is thinnest. Their data is hash-checked; a mirror that serves bad data, is gone or ignores ranges is dropped. They appear in the Peers tab (**W** while sending). An Internet Archive torrent with no peers online downloaded at about 1.7 MiB/s.
- Fast extension (BEP 6): Have All/Have None, Reject and Allowed Fast both ways, so peers that choke us still hand over a few pieces and refused requests go back to the pool at once.
- Local peer discovery (BEP 14): other clients on your network are found by multicast and dialled first (Settings › Network; marked **L**).
- NAT-PMP port mapping when the router doesn't do UPnP (Settings › Network › Port forwarding).

### Changed
- Connections go TCP first, with µTP joining a second later only if TCP hasn't connected, or at once when TCP is refused or accepted and dropped. On the same Ubuntu swarm this averaged 4.4 to 4.6 MiB/s (the full line), against 2.9 TCP-only and 1.8 µTP-first.
- PEX messages carry peer flags (encryption, seed, µTP, hole punching).
- Two connections to the same peer (as hole punching makes) are resolved the way libtorrent does, so both ends keep the same one.

## [0.3.37] - 2026-10-14

Faster starts and finishes, encryption, a menu bar icon that shows what's happening, and motion throughout.

### Added
- Protocol encryption (MSE/PE): connections are encrypted when the peer supports it, with a plain fallback, which reaches peers that refuse plain BitTorrent and hides the traffic from throttling. Settings › Network › Encryption (Prefer, Require, Off); the Peers tab marks encrypted peers **E**.
- Public trackers: non-private torrents also announce to a list of well-known open trackers, refreshed daily (Settings › Network). In a test with a bare magnet link this found twice the peers and downloaded 3× more in the first minute.
- The menu bar icon animates while downloading (the arrow dips, the line fills with progress and a glint runs along it), shows the speed beside it, and pulses when a download finishes. Its menu lists live totals and the transfers in progress, plus Open Trav, Add Torrent File…, Add Magnet from Clipboard, Pause/Resume All, Settings and Check for Updates.
- "app by cyrus" in the sidebar, linking to kkrwhofrags.xyz, and in About Trav.
- A launch sequence, progress bars whose sheen follows download speed, a sweeping bar while fetching metadata, moving stripes while verifying, a burst when a download completes, and a highlight for new transfers. Decorative motion pauses while the window is in the background.

### Changed
- End-game: up to four peers may race a block that has waited more than 1.5 s, so faster peers rescue blocks stuck on slow ones. The last 5% of a download went from 36 s to 12 s in testing.
- Magnet metadata pieces are asked of a second peer when the first is slow (and given up on after 6 s, was 15 s): magnets start in about 3 to 5 seconds instead of 18 to 24.
- Dead peers are given up on after 6 s (was 10 s), and up to 100 connection attempts run at once (was 64).
- rustls 0.23.46 (RUSTSEC-2026-0346 to 0349).

### Fixed
- Opening a `.torrent` from Finder showed the Add dialog twice.
- Quit (⌘Q) ended the app at once, without saving progress or telling trackers; Dock › Quit, logout and restart now save progress too.
- The last lines of the log were lost when quitting.
- Peers that trackers report at `127.0.0.1` and other unreachable addresses are no longer dialled.

## [0.3.34] - 2026-10-14

Trav is now only the Mac app, and every push to `main` ships to it.

### Added
- Continuous releases: each push to `main` that passes CI is published as `0.3.<commits on main>` with a universal `Trav.dmg`, the signed update and `latest.json`. The app checks hourly.
- An automatic upload limit (on by default, Settings › Bandwidth): with no fixed limit, Trav measures queueing delay from the kernel's TCP round-trip times and eases uploads off when they start flooding the uplink, which on asymmetric home connections slows downloads to a crawl. The status bar shows it as "auto".
- Peer rotation: a download at its connection limit swaps peers that have exchanged no data for a minute for untried ones, every 30 seconds.
- `make bench`: measures the engine's download speed on a real swarm (`trav-core/examples/fetch.rs`).

### Changed
- Peer discovery follows how a download is doing rather than how many peers are connected: while fewer than five peers are sending, the DHT and trackers are asked again every two minutes.
- New peers start with 16 requests in flight (was 8) and are topped up once a quarter have returned (was half), so they reach full speed sooner on high-latency connections.
- Up to 150 peers per torrent and 600 overall (was 80 and 500); settings still at the old defaults move to the new ones.
- Raising or removing a speed limit takes effect at once for transfers already being throttled.

### Removed
- The terminal UI, the `trav` command (`trav get`, the daemon and its web UI) and the Docker image.

### Fixed
- Torrent files whose names became the same after sanitising (`a:b` and `a?b`), or differed only in case, were written to one file and overwrote each other; they now get " (2)"-style names. Files can no longer take a folder's name.
- Writes no longer follow symlinks below the save folder (the save folder itself may still be one).
- DHT replies are only accepted from the node that was asked.
- Turning the DHT off (or changing the port) now really stops it and frees its port; queries in flight fail at once.
- HTTP tracker replies are capped at 2 MiB, and pieces awaiting their hash check count against the memory budget for partial pieces (at least two pieces, so huge pieces no longer allow 1 GiB of buffers).
- `setSettings` with only some fields changed reset the others to defaults.
- Choosing files when adding a torrent was ignored for torrents with padding files.
- "Open" in the Files tab used the name from the torrent rather than the file's name on disk.

## [0.3.0] — 2026-10-14

The desktop app is now **Trav for macOS**: the same UI, with the parts that make it a Mac app.

### Added
- Automatic updates from GitHub releases. Trav checks shortly after it opens and every six hours (**Trav › Check for Updates…** any time), shows what's new, verifies the update's signature, installs it, stops transfers cleanly and relaunches. Releases publish a signed update archive and `latest.json` for it.
- A full macOS menu bar: File (Open Torrent File ⌘O, Add Magnet Link ⌘U), Edit, View (lists ⌘1–⌘7, details ⌘I, palette ⌘K, theme), Transfers (pause/resume ⌘., pause/resume all, Show in Finder ⌘R, copy magnet, download in order, queue order, verify, reannounce, remove ⌘⌫ / ⌥⌘⌫), Window and Help. Items enable and relabel themselves with the selection.
- The Dock icon shows a progress bar across everything that's downloading.
- "Remove and delete data" in the app moves the files to the Trash instead of erasing them.
- Settings › App: check for updates automatically, open at login (starts in the background), keep the Mac awake while transferring.
- The window remembers its size and position.
- A new app icon and menu bar glyph (a "T" whose stem is a download arrow), rendered by `scripts/app-icon.swift` (`make icons`).
- `trav get <torrent|magnet>…`: download into the current folder (or `-o DIR`) with a live progress display, then exit. Works while the desktop app is open, leaves the library alone, resumes by verifying data already on disk; `--seed` and `--sequential` options.
- `make install` (the `trav` command) and `make install-app` (macOS `Trav.app` in /Applications); bare `make` lists every task.
- A README quick start for "I have a torrent", and [USAGE.md](USAGE.md): a complete guide to every front-end, the settings, the library layout, the JSON API and troubleshooting.

### Changed
- Announces that become due (start, completion, reannounce) go out immediately instead of on the next 1 s tick.
- Starting the terminal UI while another Trav holds the library now says so and suggests `trav get`.
- Dependencies upgraded to their latest stable releases: reqwest 0.13 (rustls + aws-lc-rs, OS trust store), rand 0.10, thiserror 2, sha1 0.11, igd-next 0.18, base64 0.23, fs4 1, dirs 7; Next 16.4, TypeScript 7, Playwright 1.64, Tauri 2.12.3. The desktop crate moves to edition 2024.
- CI, releases and the Docker image build with Node 24 LTS; the image is based on Debian 13 (trixie); GitHub Actions on their current majors.
- The app ships as one universal `.dmg` for Apple Silicon and Intel, ad-hoc signed (Developer ID signing and notarization stay optional), and releases publish themselves once every asset is uploaded.

### Removed
- The Windows and Linux builds of the desktop app. The `trav` command (terminal UI, `trav get`, the daemon and web UI) and the Docker image still run there.

### Fixed
- DHT peer searches could come back empty for minutes at a time. The routing table only ever held our own neighbourhood (15–30 nodes, so it re-bootstrapped every minute) and searches could be steered into clusters of fake nodes. Buckets are now filled by refresh lookups (typically 120–140 nodes), quiet nodes are re-checked, and the table and each search accept one node per public IP.
- The Settings dialog discarded unsaved edits: it re-fetched the settings on every app re-render (each 500 ms poll), so typed values reverted.
- Adding a magnet whose files were partly on disk already (or rechecking a torrent) dropped every peer and then backed off from them for a minute or more, stalling the download.
- CI failed on current stable clippy (`chunks_exact_to_as_chunks`), and an HTTP tracker swarm test was flaky on macOS and Windows.
- `scripts/check-versions.sh`, and with it `make check`, failed on macOS (GNU-only `sed` syntax).
- First runs printed "Error reading the log directory" because the log directory did not exist yet.

## [0.2.0] — 2026-10-04

### Added
- Complete BitTorrent engine: per-peer piece selection (rarest-first or sequential), adaptive pipelining, end-game, seeding with a choker and optimistic unchoke, inbound dual-stack listener.
- Magnet links (hex/base32, `x.pe`) with `ut_metadata`, Mainline DHT, PEX, UPnP port mapping.
- Multi-tracker HTTP/UDP announces with re-announce and `started`/`completed`/`stopped` events.
- Persistence (resume data, settings, DHT nodes), pause/resume/recheck/remove, queueing, ratio limit, global rate limits, per-file priorities.
- Shared JSON-RPC surface used by the desktop app (IPC) and `trav --daemon` (HTTP + SSE).
- Nova desktop app on Tauri 2: native dialogs, tray with live speeds, close-to-tray, notifications, single instance, `magnet:` handler, `.torrent` association.
- New UI in the kkrwhofrags.xyz design language with Ink, Paper and Phosphor themes.
- Rewritten terminal UI; `trav --create` to make torrents.
- Docker image for headless/NAS use.
- Test suites: engine unit + loopback swarm integration, parser fuzzing, HTTP security, CLI, TUI rendering, frontend unit, Playwright end-to-end; CI on Linux/macOS/Windows and tagged release builds.

### Security
- Torrent paths are sanitised and jailed under the save directory.
- Web API: loopback `Host` check (DNS rebinding), cross-origin rejection (CSRF), constant-time token comparison, security headers, refuses public binds without a token.

### Fixed
- The previous GUI failed to build (`window is not defined` during static export).
- The previous engine requested pieces peers did not have, never uploaded, and lost all progress on restart.
