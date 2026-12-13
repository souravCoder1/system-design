# Instagram Reel Promo Kit — System Design Studio (`@coding_with_pal`)

Use the built-in **[Reel Studio](reel-studio.html)** (`http://localhost:8089/reel-studio.html`) to preview and export the ready-to-post **1080×1920 (9:16)** animated video (`system-design-reel-light.webm` or `dark`).

---

## 1. Scene-by-Scene Breakdown (28 Seconds)

| Time | On-Screen Visual | Optional Voiceover / Subtitles |
|---|---|---|
| **0:00 – 0:03.5** | **"STOP READING Boring System Design PDFs. Watch it LIVE."** | *"Stop memorizing boring system design diagrams from static PDFs."* |
| **0:03.5 – 0:09** | Animated isometric packets flying `Browser → DNS (20ms) → Web Server → SQL DB (275ms)` | *"Instead, watch every single hop of a real request animate step by step."* |
| **0:09 – 0:15.5** | Production incident: DB hits **92% CPU (450 ms)** → click **Redis Cache** → drops to **25% CPU (40 ms)** | *"Debug live production incidents—like a melting database—and see the fix drop latency 11× in real time."* |
| **0:15.5 – 0:21** | Scale slider dragging **100 → 100K → 10M users**, spawning Redis + DB Shards + Multi-Region Cells | *"Slide any architecture from 100 users to 10 million and see exactly when caches, shards, and regions kick in."* |
| **0:21 – 0:24.5** | 4 feature cards pop in: **Learn · Practice · Blueprints · Cheatsheets** | *"14 interactive lessons, incident simulators, scale blueprints, and cheatsheets."* |
| **0:24.5 – 0:28** | **"Learn System Design Visually."** + `Link in bio` + `@coding_with_pal` | *"100% free in your browser. Link in bio—follow @coding_with_pal!"* |

---

## 2. Hook Variations (A/B Test)
- **Hook A (Built into Reel Studio):** *"Stop reading boring System Design PDFs. Watch it LIVE."*
- **Hook B (Interview angle):** *"If you have a System Design interview in 2026, bookmark this."*
- **Hook C (Problem angle):** *"Your database hits 92% CPU. What do you fix first?"*

---

## 3. Ready-to-Paste Instagram Captions

### Caption Option 1 (Short & Punchy — High Save Rate)
> Stop memorizing static system design diagrams. I built an interactive visual simulator that animates how real systems work—step by step. ⚡
>
> Inside **System Design Studio**:
> ✅ **Learn Mode** — Watch DNS, TLS, servers & DBs hop-by-hop
> ✅ **Practice Mode** — Fix a melting 92% CPU database live
> ✅ **Scale Blueprints** — Slide from 100 → 10M users
> ✅ **Cheatsheets** — Latency numbers & `Ctrl+K` search
>
> 💬 Comment **"SCALE"** or tap the **link in bio** to try it free!
>
> Built by Sourav Pal (`@coding_with_pal`) 🚀
>
> `#systemdesign #softwareengineering #backenddeveloper #webdevelopment #coding #programming #techinterview #distributedystems #developer #codingwithpal`

### Caption Option 2 (Storytelling / Creator Angle)
> Most system design resources are walls of text. So I built an interactive visual playground where every packet, cache hit, and database shard moves live on screen. 🧠✨
>
> Try fixing the "Database is Melting" incident or dragging a SaaS app from 100 users to 10 million.
>
> 🔗 Link in bio · Bookmark this for your next interview prep!
>
> `#systemdesign #softwarearchitecture #fullstackdeveloper #codinglife #learntocode #interviewprep #devops #cloudarchitecture #codingwithpal`

---

## 4. Audio & Posting Tips
- **Audio:** Search Instagram Reels for clean upbeat **lo-fi synth / minimal tech beat** (set volume to ~15–20% if adding voiceover, or 100% if text-only).
- **Cover Frame:** Pause `reel-studio.html` at **12.5s** (DB Melting -> Fixed comparison) or **02.5s** (*"Watch it LIVE"*) for a high-contrast thumbnail.
- **Format Note:** `reel-studio.html` exports `.webm` natively in Chrome/Edge at 1080×1920. Instagram mobile & Meta Business Suite accept MP4/MOV; if your uploader asks for `.mp4`, drop the `.webm` into CapCut or CloudConvert (1-click WebM → MP4) before posting.
