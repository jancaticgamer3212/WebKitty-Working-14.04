# WebKitty — PS4 14.04 Jailbreak · PS4 Pro supported

A browser-based jailbreak for the Sony **PlayStation 4** on firmware **14.04**,
built on the WebKitty framework and carrying the **PS4 Pro memory fix** and a
**multi-payload HEN loader**.

**Status: working and hardware-verified.** On a real PS4 Pro (FW 14.04,
device-confirmed): the full kernel chain runs to root, all 7 stages pass, and
**GoldHEN**, **nexHEN** and **HEN** payloads all launch. Fat and Slim consoles
use the standard import-gate plan (no memory release needed); the Pro uses the
DMEM fix explained below.

> **Open it on your PS4 right now — no PC needed:**
> ### https://jancaticgamer3212.github.io/WebKitty-Working-14.04/

---

## Table of contents

- [Changelog](#changelog)
1. [What is this?](#1-what-is-this)
2. [Requirements](#2-requirements)
3. [Quick start](#3-quick-start)
4. [Choosing your options](#4-choosing-your-options)
5. [The jailbreak in 7 stages](#5-the-jailbreak-in-7-stages)
6. [The PS4 Pro fix, explained](#6-the-ps4-pro-fix-explained)
7. [Payloads](#7-payloads)
8. [How it works (technical tour)](#8-how-it-works-technical-tour)
9. [Reading the log](#9-reading-the-log)
10. [Troubleshooting](#10-troubleshooting)
11. [Glossary](#11-glossary)
12. [Repository layout](#12-repository-layout)
13. [Updating this repository](#13-updating-this-repository)
14. [Credits and license](#14-credits-and-license)
15. [Disclaimer](#15-disclaimer)

---

## Changelog

### 2026-12-19 (third) — jailbreak result popups

- **Added — on-console popups for the JB result (chain v16):** a failed run
  now raises an alert naming the failed step plus **cold-boot instructions**
  (hold power → off, not rest → unplug ~30 s → power on → run once), because
  a run consumes kernel memory that only a full power cycle frees — retrying
  on the same boot dies the same way. A successful run raises **"JAILBREAK
  SUCCESS"** with the launched payload's name and a "do not re-jailbreak this
  boot" note. The PS4 `alert()` is the only reliable modal in this browser.
  Both popups are try/catch-wrapped so they can never break the run.

### 2026-12-19 (second) — PS4HEN payload safety reroute

- **Fixed — PS4HEN no longer launches the unverified Scene-Collective blob:**
  a `hen_sc.bin` test run ended in system-level dialogs ("this page is not
  responding", "there is not enough system memory"). That blob is a generic
  upstream `ps4-hen-plugins` CI build whose firmware target was never
  verified on 14.04 — launching unknown kernel patches is exactly what those
  dialogs indicate. The PS4HEN flavor now routes to **`hen_1404_v2.bin`, the
  proven 14.04 HEN** the chain was developed with (strict gates, entry
  0x5990). The Scene-Collective blob stays in the tree as the experimental
  `hensc` profile, reachable only via `&pl=hensc` until it is proven on
  hardware. Chain build marker: **v15**.

### 2026-12-19 — HTTPS prompt fix + documentation

- **Fixed — the HTTPS prompt stays on YOUR site:** on a PS4 over HTTPS the
  page asked "switch to HTTP?" and answering YES redirected to the official
  upstream host (`webkitty.arabpixel.net`), dragging users off forks and
  mirrors onto a site that does not carry these fixes. YES now re-requests
  **the site you actually opened** over HTTP: the target is derived from the
  current URL (same host, path and query — only the scheme changes), so it
  works identically on GitHub Pages, a LAN `host.py`, or any mirror. If the
  host enforces HTTPS (Pages does), it simply redirects back to this same
  site. Answering NO still remembers the choice and never asks again.
  (`index.html`)
- **Fixed — the prompt could repeat forever:** on an HTTPS-forcing host the
  YES answer bounced straight back to the same page and asked again — a loop,
  because nothing recorded the attempt. The switch is now tagged
  `?httpSwitch=1` (the tag survives the redirect): when the page returns
  wearing it, the prompt is skipped silently, the choice is remembered, and
  the tag is cleaned from the address bar. Every storage access is
  exception-safe, so even a console with blocked localStorage gets exactly
  one prompt per visit — never a loop. Verified with a 15-scenario harness
  against the real `index.html` and GitHub's live 301 behavior.
- **Fixed — the jailbreak was blocked on GitHub Pages:** when the console's
  AppCache for an origin is empty, WebKitty detours EVERY visit through
  `cache.html` (a ~21 MB offline-cache build) before anything else happens.
  The LAN origin's cache was pre-built from earlier sessions — which is why
  LAN hosting worked while Pages never reached the chain. The detour is now
  limited to local-server origins; public hosts load the page directly. The
  14.04 chain itself is https-clean (same-origin fetches only — verified:
  zero absolute `http://` references in `src/slopkit-1404/`), so Pages now
  runs it end to end. Also hardened the prompt's YES branch: the choice is
  remembered before navigating, and upstream's `abortLoading` flag — which
  could skip `loadSettings()`/`CheckFW()` and leave the JB button without a
  valid exploit chain if a navigation ever failed — is gone. Verified with
  7 new cache-gate scenarios + the 15 prompt scenarios. (`cache.js`,
  `index.html`)
- **Fixed — stale files on GitHub Pages ("the fix never applies"):** Pages
  sends `Cache-Control: max-age=600`, and an AppCache built during the old
  cache detour could hold copies even longer, so the PS4 kept running old
  `includes/js/*` code after fixes shipped. Every page include now carries a
  version stamp (`?v=20261219`): all script tags, the jailbreak loader, and
  the dynamic stylesheet hrefs in `index.html`, `exploit.html` and
  `design.js`. A versioned URL is a cache miss in BOTH layers (HTTP and
  AppCache), so fixes apply on the next load. The manifest comment was
  bumped to `# v11` so any stale AppCache refreshes itself at its next
  check. **When you change anything under `includes/`, bump `20261219`**
  (search & replace across the three files) — see section 13.
- **Removed — upstream `CNAME` file:** it pointed GitHub Pages at the
  original author's custom domain — a hijack risk for any fork. This repo's
  Pages configuration already ignored it (`cname: null`), so removing it
  changes nothing except eliminating the risk.
- **Docs:** README rewritten into a full guide (quick start, stage-by-stage
  explanation, the Pro fix with its risks, payload table with SHA-256s, log
  reference, troubleshooting, glossary, credits) and this changelog added.

### 2026-12-18 — first public release (chain build v14)

- **PS4 Pro fix (`PRO_DMEM_MANUAL`):** releases up to 12 owner-less 64 KiB
  DMEM blocks — after an on-console warning dialog — so the import gate can
  plan on a Pro cold boot; auto-skips when the window is already free. The
  dead 655-descriptor gate was removed (hardware-proven impossible on Pro).
- **Console model selector:** Fat / Slim / Pro radios (start page + exploit
  section), persisted as `ps4Model`, gating the Pro fix; `?model=` override.
- **Multi-payload H4 loader:** GoldHEN (stable build, default), GoldHEN b33
  fallback, nexHEN v1.10, Scene-Collective HEN, proven 14.04 HEN — every
  profile gate-verified against its exact bytes; whole-image byte compare
  before launch.
- **Real flavor routing:** PS4HEN → hen_sc, nexHEN → nexHEN-ps4, GoldHEN →
  stable build; selection read from four sources (checked radio / session
  key / memory / localStorage) with `JB-PL` diagnostics; `&pl=` per-boot
  override; `FORCE_GOLDHEN` kill switch.
- **host.py hardening:** the `/t` log endpoint survives a broken stdout;
  AppCache manifests are re-stamped from file mtimes so they self-update.
- **Manifest:** `140x.manifest` carries the new payload blobs.
- **Hosting:** published to GitHub + GitHub Pages (markers: chain
  `JB-BUILD v14`, stage `fire AP v10`).

---

## 1. What is this?

Your PS4's web browser contains a bug that can be triggered by a normal web
page. This repository **is** that web page. When you open it on the PS4 and
press the jailbreak button, the page's JavaScript:

1. breaks out of the browser's sandbox using a WebKit engine bug,
2. uses that to gain **read/write access to the console's kernel memory**,
3. finds your browser process's credentials and rewrites them, making it
   **root** (full privileges),
4. patches a few kernel safety checks so the process can **exit cleanly**
   afterwards without crashing the console,
5. copies the payload you chose (**GoldHEN**, **nexHEN** or **HEN**) into
   executable memory and **starts it**.

The result is a **HEN** (Homebrew Enabler): the console accepts unsigned
homebrew, the payload's features (plugin loader, file managers, backups, etc.)
become available, and GoldHEN adds its menu and extras on top.

Everything happens **in the browser** — no USB stick, no console disassembly,
no PC software required (a PC is optional, see Quick start).

---

## 2. Requirements

| What | Requirement |
|---|---|
| Console | PS4 (Fat, Slim or **Pro**) |
| Firmware | **exactly 14.04** — the chain is measured for this build only |
| Browser | the PS4's built-in web browser (WebKit 11 / "Version/11.0") |
| Hosting | GitHub Pages (online, no PC) **or** `host.py` on a PC in the same LAN |
| Internet | needed for the Pages method; the local method works fully offline once loaded |

> ⚠ **Firmware note:** every kernel offset in this chain was measured against
> the 14.04 kernel image (`release_14.04 r231040`, and the device build was
> confirmed to match byte-for-byte). On any other firmware the 14.04 chain
> will fail — WebKitty's other chains (`src/` folders for older firmware) are
> untouched and still available for their own firmware ranges.

---

## 3. Quick start

### Method A — GitHub Pages (easiest, no PC)

1. Power the PS4 **fully off and back on** (cold boot — one clean attempt per
   boot is the habit that keeps retries safe).
2. Open the **browser** and go to:
   `https://jancaticgamer3212.github.io/WebKitty-Working-14.04/`
3. Wait for the page to finish loading (first visit downloads everything;
   later visits are fast).
4. Pick your **HEN flavor** — *Choose your HEN flavor* (see §4.1).
5. Pick your **console model** — *Console model*: Fat / Slim / **Pro** (see §4.2).
6. Scroll down and press the **jailbreak button** (or click the PS logo).
7. **On a PS4 Pro** a confirmation dialog appears before any memory is
   released — read it, press **OK** (see §6).
8. Watch the on-page console. It walks through 7 gated stages (~30–90 s).
   When it ends with **`JB-DONE — all 7 gates passed`**, you are jailbroken
   and your chosen HEN is running.

> The PC-side `[PS4]` log feed does not exist on Pages (there is no server
> behind it). The chain logs to the **in-page console** instead, which shows
> everything you need. For the full PC-side feed, use Method B.

### Method B — Local hosting (PC + PS4 on the same network)

1. On the PC, open a terminal in this folder and run:
   ```
   python host.py
   ```
2. It prints two URLs. Note the **PS4** one, e.g.
   `http://192.168.0.109:1992/` (your IP will differ). Allow Python through
   the Windows firewall if prompted.
3. Open that URL in the PS4 browser and follow steps 4–8 above.
4. Your PC console now shows every checkpoint as `[PS4] ...` lines — the
   complete transcript of the run, ideal for debugging (see §9).

---

## 4. Choosing your options

### 4.1 HEN flavor

| Flavor | What it loads | What you get |
|---|---|---|
| **GoldHEN** *(default)* | `goldhen_proport.bin` — the stable build | The full GoldHEN experience: menu, plugin support, the usual extras. Best first choice. |
| **PS4HEN** | `hen_1404_v2.bin` — the proven 14.04 HEN | The classic Homebrew Enabler this chain was developed and verified with. |
| **nexHEN** | `nexHEN-ps4.bin` — ItsJokerZz nexHEN v1.10 | A different HEN lineage with its own feature set. |

Your choice is remembered (browser localStorage) and re-applied automatically.
If you ever want to force a specific payload for one boot regardless of the
radios, append `&pl=goldhen`, `&pl=hen`, `&pl=nexhen` or `&pl=hen1404` to the
page URL (§7.3).

### 4.2 Console model

| Model | What the selector does |
|---|---|
| **Pro** | Arms the **DMEM release fix** (§6). On a Pro cold boot the kernel's memory layout leaves no room for the exploit's import gate to plan — the fix releases up to 12 memory blocks first, **after asking you on screen**. |
| **Fat / Slim** | Disables the release path entirely — their memory layout lets the gate plan normally, so nothing extra is touched. |
| *(unset)* | Defaults to **armed** (Pro behavior). So even if you never touch the radios, a Pro still gets the fix — and a Fat/Slim still works, because the release path only fires when it is actually needed and you confirm it. |

The choice is stored as `ps4Model` and also readable per-boot via
`?model=fat|slim|pro` in the URL.

---

## 5. The jailbreak in 7 stages

After you press the button, the chain runs seven **gated** stages. Each stage
must prove success before the next one is allowed to touch anything — that is
why a failure stops cleanly instead of cascading:

| # | Stage | In plain words |
|---|---|---|
| 1 | **Kernel chain + .text patches** | The whole exploit: browser bug → kernel memory access → find your process → make it root → patch kernel safety checks. The longest stage (most of the wait time happens here). |
| 2 | **Safe-exit gate** | Verifies the kernel was patched so that when the browser process later exits, the console **cannot panic**. Launching a payload without this would crash the PS4 at cleanup — so stage 7 refuses to run unless this says `SAFE-TO-DIE`. |
| 3 | **Loader** | Loads the H4 payload-loader script for your chosen flavor. |
| 4 | **Payload allowlist** | Fetches your chosen payload binary and verifies it byte-for-byte against expected size, entry point, checksum and content markers (10 gates for GoldHEN). A wrong or corrupted blob is rejected here, before anything is executed. |
| 5 | **Map RWX + copy** | Allocates executable memory, pre-faults every page from userland first, and copies the payload in. |
| 6 | **Byte read-back** | Re-reads the entire mapped image from memory and compares it against the source — zero mismatches required. |
| 7 | **Launch** | Starts the payload in a new kernel thread. `STARTED=true` means the HEN is running. |

On success the page shows the HEN as launched; the chain then cleans up
(closes its memory pools, restores the browser worker thread it had borrowed)
and steps out of the way.

---

## 6. The PS4 Pro fix, explained

This is the part that makes the chain work on a **Pro** — the headline fix of
this repository.

### The problem

The exploit's final step (the "import gate") needs a very specific gift from
the kernel's memory manager: a run of **12 consecutive free 64 KiB memory
blocks** (the "prime window", blocks `0x1040`–`0x12FF`) that it can claim,
plus a free "gate block" elsewhere to plant one control bit.

A **cold-booted Pro** hands out a different memory map than a Fat/Slim:
measurements on real hardware showed the prime window is almost entirely
occupied at boot, so the gate **cannot find a plan** and the chain stops at
stage 1 with `GATE=false`. An earlier alternative (the 655-descriptor gate)
was tested on hardware and **proved impossible on Pro** — its required memory
alias simply never gets created — so it was removed rather than left to fail
confusingly.

### The fix (PRO_DMEM_MANUAL)

Borrowed in concept from b33's working Pro host and re-implemented here:

1. After mapping the free memory, the chain **scans the prime window** and
   identifies blocks that are occupied **but have no owner record** — memory
   the browser itself never allocated (possibly video-decoder or other
   system leftovers).
2. If fewer than 12 consecutive blocks are free, it looks for a 12-block span
   consisting **only** of such owner-less blocks.
3. **It stops and asks you.** An on-console dialog explains exactly what will
   be released (block range, size, the risks) and waits for **OK/Cancel**.
   *Cancel frees nothing* and the run stops cleanly.
4. On **OK**, each block is re-checked (still owner-less? still occupied?),
   then released with the kernel's free ioctl and **verified free** before the
   next one is touched. Up to 12 × 64 KiB = 768 KiB total.
5. The free-memory map is re-enumerated, and the **proven import-gate plan**
   (the same one Fat/Slim always used) takes over from there.

If the window already has ≥12 free blocks — typical on Fat/Slim, or a Pro
that happens to look that way — everything is **skipped automatically** and
no foreign memory is touched.

### Is the release safe?

The blocks have no browser owner record, but they *may* belong to something
else (the dialog says exactly this). In practice, on the verified runs the
release succeeded, the gate passed on all 8 lanes, and the console stayed
stable through payload launch. The documented residual risks, honestly:

- video may freeze, the browser or dashboard may hang,
- if something else was using a released block, that component misbehaves,
- **worst case: the console needs a reboot.** (A power-cycle, not a repair.)

That is why the dialog exists, why every release is verified, and why the
whole path is disabled for Fat/Slim and for `pro_dmem_manual=0`/`?model=fat`
URLs.

### Related: the exit-safety patch

Stage 1 also patches one kernel routine so that when the browser process
exits *after* a successful run, the memory-pool destructor cannot walk back
into the released blocks (which would panic the kernel). The trade-off,
stated plainly in the code: **the freed blocks leak until you reboot.** That
is intentional and harmless — it is the price of a clean exit.

---

## 7. Payloads

### 7.1 The files

| Flavor | File | Size (B) | SHA-256 | Origin |
|---|---|---|---|---|
| GoldHEN *(default)* | `includes/payloads/HEN/goldhen_proport.bin` | 298,776 | `7f5737adfd35df79167d9e52389db26bc33ff6ce12674fa4b6cd6a4ecf54cadd` | stable GoldHEN build from the XeMoNet-proport host |
| GoldHEN (fallback) | `includes/payloads/HEN/goldhen_b19.bin` | 324,984 | `7d5985ae6ffd22d66f2a25dd56d0ce3212f87fdd4e67bd7d309401bba2991870` | b33's 14.04 GoldHEN build |
| nexHEN | `includes/payloads/HEN/nexHEN-ps4.bin` | 1,730,928 | `0fc404c5ab432fc5260c738617875e86af4d4d92f60071185484504fe0eee9aa` | ItsJokerZz nexHEN v1.10 |
| PS4HEN | `src/slopkit-1404/patches/hen_1404_v2.bin` | 574,464 | `15bcd0bb546e2164e2640bcded2fa8835d4f769b5043288c9636bc7ec37210fe` | **the proven 14.04 HEN** the chain was developed with (strict gates) |
| (experimental) | `includes/payloads/HEN/hen_sc.bin` | 502,656 | `32f97d7ae665975a082a683dc97a9ed2aeb95241d1a18a90eaca19953cb6bceb` | Scene-Collective ps4-hen CI build — **not routed by default** (firmware target unverified; `&pl=hensc` only) |

All five are gate-verified against these exact bytes (size, entry point,
checksum, content markers). The loader **refuses to map anything that does
not match**, and `H.check()` byte-compares the whole mapped image anyway.

Notes:

- **nexHEN** is not a standard `e9`-jmp image — its entry is the function
  prologue at offset 0 (`55 48 89 e5`), and it gets a **4 MiB** memory map
  (the image plus its BSS needs more than the default 2 MiB).
- **PS4HEN** (`hen_1404_v2.bin`) enters at `0x5990`; the experimental **hensc** blob enters at `0x4c48` — both via standard `e9` jumps.
- The older `goldhen_v2.4b18.x.bin` files from upstream WebKitty are still in
  the tree for other firmware flows; the 14.04 chain routes every GoldHEN
  selection to the stable `goldhen_proport.bin` instead.

### 7.2 How routing works (and why it reads four places)

The page's flavor radio writes your choice to several places at once
(session key `payload_path`, in-memory `user.currentJbFlavor`, localStorage
`jailbreakFlavor`). On real hardware we learned the hard way that **any one of
these can be empty** on the PS4 browser (an AppCache-triggered page reload can
reset the in-memory value, and storage writes can silently fail). So the
chain reads **all four sources**, in this order of trust:

1. the **checked radio** on the page (what you physically clicked),
2. `payload_path` (session storage),
3. `user.currentJbFlavor` (memory),
4. localStorage `jailbreakFlavor`.

Whatever it decides, it logs the raw value of every source as a `JB-PL` line,
so a wrong guess is always diagnosable from the transcript.

### 7.3 Overrides

| Override | Effect |
|---|---|
| `?pl=nexhen` / `&pl=nexhen` in the URL | load nexHEN this boot, regardless of radios |
| `?pl=hen` or `?pl=hen1404` | load the proven 14.04 HEN this boot |
| `?pl=hensc` | **experimental** — Scene-Collective build, firmware target unverified |
| `?pl=goldhen` | load the stable GoldHEN this boot |
| `?pl=hen1404` | load the proven 14.04 HEN this boot |
| `FORCE_GOLDHEN = true` (one line in `chain_afunix.js`) | kill switch: every flavor loads stable GoldHEN (the old safety hold) |
| `H4.load('goldhen_b33')` (browser console) | load the b33 GoldHEN fallback manually |

---

## 8. How it works (technical tour)

A high-level map of the run — the code comments in
`src/slopkit-1404/stages/01_fire_bh.js` record every measurement behind each
step (the "Fire" experiment lineage), and the log markers in §9 mirror these
phases one-to-one:

**Phase 1 — userland (WebKit).** The page grooms the JavaScript heap
(`ADDROF-*`, `PAIR-*`, `PRIMITIVE-OK` markers) until it owns an
arbitrary-read/write primitive inside the browser process: a corrupted vector
pointer (`m_vector`) gives read and write at chosen addresses, proven by
identity canaries on both the main and worker threads.

**Phase 2 — kernel memory access.** From inside the browser process, the
chain talks to the kernel's **DMEM block pool** driver via ioctls: query the
largest free run (`0xC0208016`), query block ownership (`0xC0208004`),
release blocks (`0x80108015`), and map physical memory through the blockpool
objects (the `654`/`655` mapping ioctls). The **import gate** plants one
control bit via an out-of-bounds descriptor write so a adjacent slab (`V`)
lands exactly where the mapping expects (`GATE-VERDICT ... GATE=true`, all 8
lanes) — that yields a **physical-memory read/write window**
(`AA36-WPRE` … `AA42`), which is then swept to find the kernel image and the
process list.

**Phase 3 — root.** The `allproc` list is walked (KASLR slide derived from
`&allproc`), the browser's own `struct proc` → `ucred` is located, eight
credential gates are verified, and uid/gid/authid fields are rewritten to 0 /
full capabilities. `getuid()` returning 0 and `setpriority` succeeding is the
proof (`AA111-DX-REWRITE ... ROOT=true`). A file-descriptor slot copy from
init's process opens the **full filesystem** to the payload (`ES-*` markers:
`/data`, `/system`, `/mnt/usb0` … all listable).

**Phase 4 — safety.** 25 kernel `.text` sites plus one syscall entry are
patched (all read back byte-exact, `KXW*` markers), including making the
blockpool destructor's release walk unreachable so process exit can never
panic (`SR-TEXT`, verdict **SAFE-TO-DIE** — stage 2 of the JB flow checks
this before any launch).

**Phase 5 — payload.** The H4 loader (`stages/02_hen_def.js`) fetches the
chosen blob, runs its allowlist, maps anonymous RWX memory, pre-faults every
page from userland, copies, byte-verifies, and starts it via
`pthread_create` at the blob's entry — but only after the SAFE-TO-DIE check.

**Phase 6 — cleanup.** Borrowed worker threads are restored (verified by
re-running the borrowed math function), neighbourhood pools are closed, and
the run ends with `JB-DONE`.

---

## 9. Reading the log

With `host.py` (Method B) every checkpoint arrives on your PC as a `[PS4]`
line; on Pages the same lines appear in the in-page console. The ones worth
knowing:

| Marker | Meaning |
|---|---|
| `JB-BUILD WebKitty-1404 v14` | **The chain version that is running.** Check this first when anything looks wrong — an old version number means the browser served a cached chain. |
| `JB-PL flavor sources radio=[...] path=[...] flavor=[...] ls=[...] -> nexhen via radio` | How your flavor choice was detected, and which source won. |
| `PRO-MODEL console model [pro] -> PRO_DMEM_MANUAL=true` | What the model selector decided for this boot. |
| `PRO-DMEM-READY candidate 0x...; release pages=12/12` | The Pro fix found a safe 12-block span; the dialog is about to appear. |
| `PRO-DMEM-RELEASED block 0x1040 ...; verified free` | One block released and confirmed free (×12). |
| `PRO-DMEM-SKIP ...` | No release was needed (or no safe span existed) — nothing was touched. |
| `MAP-OK / MAP-REBUILT` | Free-memory enumeration (before / after a release). |
| `PLAN-OK q=0x41 Z=0x1040 ... gates 1/1` | The import gate found its plan. |
| `GATE-VERDICT pair 1 lanes 0/1/2/3/4/5/6/7 GATE=true` | **The kernel gate passed on all lanes** — physical memory access is live. |
| `ROOT=true` / `getuid() ... 0` | Credential rewrite succeeded. |
| `KERNEL PATCHED: 25 text sites + sysent[11]` | All kernel patches verified in place. |
| `SAFE-TO-DIE` | Exit cannot panic the console; launching is allowed. |
| `H4-LOAD kind=... gates 10/10 ALL PASS` | Payload blob verified against its allowlist. |
| `H4-MAP ... spot-check bad 0` / `H4-CHECK ... READY=true` | Payload mapped and byte-identical in memory. |
| `H4-GO ... STARTED=true` | **The payload is running.** |
| `JB 1/7 ... JB 7/7 gate OK` | Each of the seven stages passed. |
| `JB-DONE all 7 gates passed` | Complete success. |

A healthy Pro run looks like:
`JB-BUILD v14` → `JB-PL` → `fire AP v10` → `PRO-MODEL [pro]` → `MAP-OK` →
`PRO-DMEM-READY` → (dialog) → `PRO-DMEM-RELEASED ×12` → `MAP-REBUILT` →
`PLAN-OK` → `GATE-VERDICT GATE=true` → `ROOT=true` → `SAFE-TO-DIE` →
`JB 1/7…7/7` → `JB-DONE`.

---

## 10. Troubleshooting

| Symptom | First check | What to do |
|---|---|---|
| Chain behaves like an old version | `JB-BUILD` line | If it is not `v14`, the PS4 ran a cached copy: clear the browser cache (or wait out the ~10-minute HTTP cache on Pages) and reload. |
| Stops at stage 1, `GATE=false` | `PRO-DMEM-*` lines and `PRO-MODEL` | Model set to Fat/Slim by mistake? Dialog cancelled? A `PRO-DMEM-SKIP` with no safe span means this boot's memory layout differs — cold-boot and retry. Still failing: capture the full `[PS4]` log. |
| No confirmation dialog on the Pro | `PRO-MODEL` line | The dialog only appears when a release is actually needed and a safe span exists. `PRO-DMEM-SKIP` = nothing to release (normal on some boots). |
| Stage 4 fails (`payload allowlist`) | the `gates` object in the answer | Names the exact failed gate (bytes/entry/sum/markers). The blob on the server does not match its profile — re-pull the repo or check the file hash (§7.1). |
| nexHEN or HEN fails at map/check/launch | `H4-*` lines | Those two profiles are the newest on hardware. Fall back for this boot with `&pl=goldhen` or `&pl=hen1404`, then report the log lines — the gate names pinpoint the cause. |
| Console freezes/hangs after a Pro release | — | Expected residual risk of the DMEM release (§6). Power-cycle (hold power → restart). The run itself had already succeeded or halted safely by design. |
| No `[PS4]` lines on the PC while using Pages | — | Normal — Pages has no `/t` endpoint. Use the in-page console, or Method B for the PC feed. |
| Page won't load from Pages | internet on the PS4 | Typo-check the URL; or use Method B (local `host.py`) which needs no internet. |
| `JB-PL` shows the wrong flavor | the four bracketed values | It shows exactly which source said what. If radios say the right thing but `path`/`ls` are stale, the radio source wins by design — that is the fix working. |

**Golden rules:** cold boot before each attempt; one run per boot; if a run
fails, don't mash retry — reboot, then retry with the log captured.

---

## 11. Glossary

| Term | Plain meaning |
|---|---|
| **HEN** | Homebrew Enabler — a payload that lets the console run unsigned homebrew code. |
| **Payload** | A program (the `.bin` files here) that runs after the exploit succeeds. |
| **Kernel** | The console's core OS, with full privileges. Browser apps run far below it. |
| **Userland** | The ordinary app sandbox — where the browser and this page live. |
| **Exploit** | A bug turned into a tool; here, first against the browser engine, then against the kernel. |
| **Root / uid 0** | The all-powerful user account. The exploit rewrites the browser's credentials to become it. |
| **DMEM** | Device memory — a pool of 64 KiB blocks the kernel's GPU/blockpool driver hands out; the exploit's raw material. |
| **Gate** | A checkpoint that must observe a specific memory state before the next exploit step may run. |
| **KASLR / slide** | Randomized memory addresses per boot; the chain derives the current offset ("slide") every run. |
| **ucred / allproc** | Kernel structures: process credentials (who you are) and the list of all processes. |
| **RWX map** | A memory region that is simultaneously Readable, Writable and Executable — where the payload is placed. |
| **AppCache** | An old browser offline-caching feature WebKitty uses; its update events can reload the page mid-flow (why flavor detection reads four sources). |
| **Cache-bust** | Adding `?v=12345` to a URL so the browser fetches fresh instead of reusing a cached copy. |
| **Cold boot** | Full power-off and restart — resets all volatile memory to a known state. |
| **LAN** | Your local network (the Wi-Fi/router shared by PC and PS4). |

---

## 12. Repository layout

```
.
├── index.html                  main page: flavor + model selectors, JB button
├── exploit.html                barebone exploit-only page
├── host.py                     local LAN server: static files + /t log feed
│                               + auto-rebuilt AppCache manifests
├── cache.html / CacheMaker.py  offline-cache tooling (upstream)
├── includes/
│   ├── js/                     page logic
│   │   ├── HENs.js             flavor + model selection (save/loadPs4Model)
│   │   ├── jailbreak.js        JB runner (loads the 14.04 chain)
│   │   ├── storage.js          typed localStorage/sessionStorage wrapper
│   │   ├── cache.js            AppCache update handling
│   │   └── ...                 language, UI, payload lists
│   ├── caches/                 AppCache pages + manifest/ (14.04 = 140x.manifest)
│   ├── css/                    styling
│   ├── assets/                 icons
│   └── payloads/
│       ├── HEN/                ★ the HEN payloads (§7.1)
│       ├── Bins/               utility payloads (FTP, backup, dumper, ...)
│       └── Linux/              Linux-boot ELFs
└── src/
    ├── slopkit-1404/           ★ THE 14.04 CHAIN (this repo's focus)
    │   ├── chain_afunix.js     chain runner: 7-stage flow, flavor routing,
    │   │                       model handling, JB-BUILD marker
    │   ├── stages/01_fire_bh.js    kernel exploit + PS4 Pro DMEM fix
    │   │                       (extensively commented with every measurement)
    │   ├── stages/02_hen_def.js    H4 payload loader (5 profiles, gates)
    │   ├── core.js int64.js mem.js ps4_offsets.js rpc_worker.js
    │   └── patches/hen_1404_v2.bin  proven 14.04 HEN
    ├── wobkot/                 other-FW chain (MIT, ufm42)
    ├── slopkit-afterglow/      other-FW chain
    ├── psfree-lapse/           PSFree Lapse chain (Al-Azif / Feyzee61)
    ├── relapse/ badhoist/ ...  further chains for older firmware
    └── kpatches/               kernel patch blobs
```

Key files if you want to understand or modify the 14.04 behavior:
`src/slopkit-1404/chain_afunix.js` (flow + routing),
`stages/01_fire_bh.js` (exploit + Pro fix), `stages/02_hen_def.js` (payloads).

---

## 13. Updating this repository

```bash
git add -A
git commit -m "what changed"
git push
```

GitHub Pages rebuilds automatically within about a minute.

Caching behavior to know when you push changes:

- **Chain, stages, payloads** are fetched with cache-busting query strings
  (`?v=` / `?cb=`) — they update **instantly** on the next page load.
- **Page includes (`includes/js/*.js`, CSS, the loaders)** now carry a
  version stamp (`?v=20261219`). Changing a file under `includes/` without
  bumping the stamp means the PS4 can keep the old copy — so **bump the
  stamp** (search & replace `20261219` in `index.html`, `exploit.html`,
  `design.js`) with every change to them.
- **`index.html` itself** is still fetched plain; Pages sends `max-age=600`,
  so after a push it may take ~10 minutes to refresh. To force it instantly,
  open the URL once with any extra query (e.g. `?x=1`) — a different URL is
  a cache miss.
- **AppCache manifests** (`includes/caches/manifest/*.manifest`) are static
  files on Pages. If you change something they cache and use the offline-cache
  flow, edit the `# vNN` comment line in the manifest so browsers treat it as
  changed. (Locally, `host.py` re-stamps manifests from file mtimes
  automatically — no action needed there.)
- When you change chain behavior, **bump the `JB-BUILD` marker** in
  `chain_afunix.js` (and the `fire AP vNN` marker in `01_fire_bh.js`) so the
  console transcript always tells you which build ran.

---

## 14. Credits and license

The jailbreak itself is not this repository's invention — it stands on a lot
of people's work, and this repo's contribution is the **PS4 Pro fix, the
payload loader/routing, and the hard-won measurements** integrated here.

- **WebKitty** — the base project and framework (this repository is derived
  from it; **AGPL-3.0**, see `LICENSE`).
- **slopkit-1404 chain & PS4 Pro kernel R/W port** — ItsSploited / b33, as
  distributed through their 14.04 host pages; the `PRO_DMEM_MANUAL` concept
  was ported from b33's working Pro host.
- **GoldHEN** — the GoldHEN team (SiEcho et al.): the default payload.
- **nexHEN v1.10** — ItsJokerZz.
- **ps4-hen (HEN)** — Scene-Collective (pre-release build).
- **PSFree Lapse** — Al-Azif / Feyzee61 (other-firmware chain in `src/`).
- **wobkot** — ufm42 (MIT, `src/wobkot/LICENSE.txt`).
- **The measurement lineage** — every offset, geometry and gate in
  `01_fire_bh.js` was verified on real hardware across the long "Fire"
  experiment series recorded in the file's comments.
- Hardware testing and iteration on a physical PS4 Pro (FW 14.04), with
  AI-assisted development and debugging.

Bundled payload binaries (`*.bin`) belong to their respective authors and
remain under their own terms; the surrounding code is AGPL-3.0 like upstream
WebKitty.

---

## 15. Disclaimer

This software is provided **for educational and research purposes only**, for
consoles **you own**, at **your own risk**.

- Modifying or jailbreaking a console can, in edge cases, render it
  unstable. The Pro DMEM release (§6) explicitly may freeze the browser or
  require a reboot.
- A successful run hands the system to the HEN — **do not re-run the chain**
  on top of a running HEN.
- No warranty of any kind; see the AGPL-3.0 license text.
- Keep your console's firmware update behavior in mind: this build targets
  14.04 specifically.

## TESTERS

- The exploit was tested by me and multaple people on discord. i will keep the anoymonus. On my ps4 pro it worked. on Someone else s ps4 slim the exploit loaded, and on another tester s ps4 pro it worked. so we can confirm the exploit works. Only tester on a fat ps4 is left and were good.
