# WebKitty — PS4 14.04 working build (PS4 Pro fix included)

A working PS4 **14.04** browser jailbreak host based on WebKitty, carrying the
**PS4 Pro** DMEM fix and a multi-payload HEN loader. Hardware-verified on a
real PS4 Pro (FW 14.04, device-confirmed): GoldHEN, nexHEN and HEN all launch
through the in-page 7-stage chain.

## What is fixed / added on top of upstream WebKitty

- **PRO_DMEM_MANUAL** (`src/slopkit-1404/stages/01_fire_bh.js`) — the working
  PS4 Pro path. A Pro cold boot has no 12 consecutive free blocks in the
  q=0x41 prime window, so the import gate cannot plan; this releases up to
  12×64 KiB owner-less DMEM blocks **after an on-console warning dialog**,
  then re-enumerates the free map. Gated by the console-model selection
  below (Pro or unset = armed, Fat/Slim = skipped). The dead 655-descriptor
  gate fallback was removed (proved unable to establish its alias on Pro).
- **Console model selector** — Fat / Slim / Pro radios on the start page
  (and a compact row in the exploit section), persisted as `ps4Model`.
  `?model=fat|slim|pro` overrides per boot.
- **Multi-payload H4 loader** (`src/slopkit-1404/stages/02_hen_def.js`) —
  GoldHEN (stable build, default), GoldHEN b33 fallback, nexHEN, PS4HEN
  (Scene-Collective), and the proven 14.04 HEN. Every profile is
  gate-verified against its exact blob; `H.check()` byte-compares the whole
  mapped image before launch.
- **Real flavor routing** (`src/slopkit-1404/chain_afunix.js`, build v14) —
  PS4HEN → `hen_sc.bin`, nexHEN → `nexHEN-ps4.bin`, GoldHEN →
  `goldhen_proport.bin`. Selection is read from four sources (checked radio,
  `payload_path`, `user.currentJbFlavor`, localStorage `jailbreakFlavor`)
  because session storage proved unreliable on the PS4 browser; the raw
  values are logged as `JB-PL`. Per-boot override: `&pl=nexhen|hen|hen1404|
  goldhen`. `FORCE_GOLDHEN` is a one-line kill switch.
- **host.py** — the `/t` log endpoint can no longer be killed by a broken
  stdout (hidden/redirected console), and manifests are re-stamped from file
  mtimes so AppCache updates itself.
- `140x.manifest` carries the new payload blobs.

## Usage

### Option A — GitHub Pages (no PC needed)

Open this on the PS4 browser:

    https://jancaticgamer3212.github.io/WebKitty-Working-14.04/

Pick flavor + console model, press jailbreak. On a Pro, confirm the DMEM
release dialog when it appears.

> Note: the PC-side `[PS4]` log feed (`POST /t`) does not exist on Pages —
> the chain logs to the in-page console instead. For the full PC log feed,
> use Option B.

### Option B — Local host (PC + PS4 on the same LAN)

    python host.py

Open the printed PS4 URL, pick flavor + model, jailbreak. The host console
shows every `[PS4]` checkpoint (`JB-BUILD`, `PRO-MODEL`, `PRO-DMEM-*`,
`GATE-VERDICT`, `JB 1/7 … 7/7`, …).

## Payloads

| Flavor  | Blob                                      | Size (B) | Notes                          |
|---------|-------------------------------------------|----------|--------------------------------|
| GoldHEN | `includes/payloads/HEN/goldhen_proport.bin` | 298,776 | stable build (default)       |
| (fb)    | `includes/payloads/HEN/goldhen_b19.bin`   | 324,984  | b33 build, `H4.load('goldhen_b33')` |
| nexHEN  | `includes/payloads/HEN/nexHEN-ps4.bin`    | 1,730,928| ItsJokerZz v1.10, noEntry, 4 MiB map |
| PS4HEN  | `includes/payloads/HEN/hen_sc.bin`        | 502,656  | Scene-Collective, entry 0x4c48 |
| fallback| `src/slopkit-1404/patches/hen_1404_v2.bin`| 574,464  | proven 14.04 HEN               |

## Requirements

- PS4 on firmware **14.04** (Pro supported via the DMEM fix; Fat/Slim work
  through the normal import-gate plan)
- A browser host for the page: GitHub Pages (above) or `host.py` on the LAN