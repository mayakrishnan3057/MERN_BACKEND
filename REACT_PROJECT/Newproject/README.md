# VEDIT STUDIO

A full-stack browser-based **video editing studio**, **reference-video AI style-matching workbench**, and **creator marketplace** built with **React 19, Vite, Tailwind CSS v4, Express, and SQLite (`node:sqlite`)**.

---

## Features

### 1. Multi-Track Video Editing Studio (`/studio`)
- **Canvas Compositor & Live Playback:** Real-time rendering with safe-zone grid, loop, mute, aspect ratio switcher (`16:9`, `9:16`, `1:1`), and `JetBrains Mono` timecode display.
- **Multi-Track Timeline:** `V1` (Video / Scenes), `T1` (Text & Title Overlays), and `A1` (Soundtracks) with zoom slider, draggable/clickable playhead scrubber, **Undo / Redo**, **Split at Playhead (`S`)**, **Duplicate**, and **Delete**.
- **Media Bin:** Upload local video or image files directly into the browser timeline, or insert built-in animated cinematic scenes.
- **Color Grading & LUT Presets:** 8 one-click presets (`Cinematic`, `Teal & Orange`, `Noir B&W`, `Vintage 35mm`, `Neon Cyber`, `Golden Hour`, `Matte Fade`) plus precision sliders (Brightness, Contrast, Saturation, Hue, Temperature, Sepia, Vignette, Blur).
- **Clip & Text Inspector:** Adjust start/duration, speed (`0.25x–4x`), opacity, scale, rotation, horizontal flip, transitions (`Fade`, `Dissolve`, `Zoom`, `Slide`, `Flash`), text styling, and animations (`Pop`, `Slide Up`, `Fade`, `Typewriter`).
- **Procedural Audio Synth:** Built-in Web Audio API soundtrack presets (`Synthwave`, `Lo-Fi`, `High-Energy Trap`, `Ambient`).
- **Cloud Save & Real Export:** Save drafts to the SQLite database and export **480p / 720p / 1080p** downloadable `.webm` video files right in the browser using `MediaRecorder`.

### 2. Reference-Video AI Edit Studio (`/reference-edit`)
- Upload a **reference video** (or pick from 4 cinematic presets) to analyze frames in-browser: extracts **estimated BPM**, **detected scene cuts**, **avg shot duration**, **motion energy curve**, **dominant color palette swatches**, **aspect ratio**, and **color grading values**.
- Upload your own **raw footage** clips (or use starter clips).
- Preview **Reference vs. Styled Output** side-by-side in real time, tweak match intensity (`0–100%`), toggle sync rules, customize the hook title, and click **Send to Full Studio** to continue editing and exporting.

### 3. Authentication & Unique Editor IDs (`/register`, `/login`)
- JWT-authenticated signup and login backed by `bcryptjs` password hashing.
- Automatically generates a unique permanent Editor ID (format: `VD-XXXXX`, e.g. `VD-10482`) for every user.
- Role selection (`Video Editor` or `Creator / Client`).

### 4. Editor Discovery, Portfolios & Video Publishing (`/discover`, `/editors/:id`)
- Search and filter editors by name, **unique Editor ID**, specialty, availability, minimum rating, max hourly rate, and sort order.
- Browse published videos with category, aspect ratio (`16:9`, `9:16`, `1:1`), and AI-match filters.
- Built-in **Video Lightbox Player** with view counter, likes, bookmarks, and quick editor contact.
- Public **Editor Portfolio** pages featuring cover banners, copyable Editor ID, skills, software stack, editing packages, follow toggle, and published reels.

### 5. Ratings, Reviews & Direct Messaging (`/editors/:id`, `/messages`)
- Authenticated **1–5 star ratings and reviews** with real-time server average recalculation and star distribution bars.
- Direct **messaging inbox** with conversation search, unread badges, **New Message by Editor ID**, live polling, and structured **Project Brief attachments** (title, budget, aspect ratio, deadline).

### 6. Creator Dashboard (`/dashboard`)
- Overview KPIs (Studio Projects, Published Videos, Total Views, Avg Rating, Unread Messages).
- Resume/delete saved projects, publish new portfolio videos (with optional video file upload), toggle public/unlisted visibility, view bookmarks, and edit profile settings.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router v7, Lucide Icons, Framer Motion
- **Video Engine:** HTML5 `<canvas>` compositor, Web Audio API, `MediaRecorder` WebM exporter
- **Backend:** Node.js + Express 5, `bcryptjs`, `jsonwebtoken`, `multer`
- **Database:** Built-in Node.js SQLite (`node:sqlite`, zero native compilation required) stored at `server/data/vedit.db`

---

## Prerequisites

- **Node.js v22.5+** (tested on **Node v24.22.1**) — required for built-in `node:sqlite`.
- **npm 10+**

---

## Installation & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start both the Backend API (`:5000`) and Frontend (`:5173`) together:**
   ```bash
   npm run dev:all
   ```
   *(Or run them in separate terminals: `npm run server` and `npm run dev`.)*

3. **Open in browser:**
   - Frontend: `http://localhost:5173`
   - Backend API health check: `http://localhost:5000/api/health`

4. **Production build:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Seeded Demo Accounts

The database auto-seeds sample editors, published videos, reviews, studio projects, and conversations on first run:

| Role | Email | Password | Unique ID |
| --- | --- | --- | --- |
| **Editor** | `maya@vedit.studio` | `vedit123` | `VD-10482` |
| **Client** | `alex@brand.co` | `client123` | `VD-20914` |

*(You can also register a brand-new account anytime to receive a fresh unique `VD-XXXXX` ID.)*

---

## Project Structure

```text
Newproject/
├── server/
│   ├── db.js                 # SQLite schema & helpers
│   ├── seed.js               # Auto-seed demo data on first launch
│   ├── index.js              # Express app & API entry point (:5000)
│   ├── middleware/auth.js    # JWT sign/verify middleware
│   └── routes/               # REST API routes (auth, editors, videos, projects, reviews, messages)
├── src/
│   ├── components/           # Reusable UI (Navbar, Footer, EditorCard, VideoCard, Modals)
│   ├── context/              # AuthContext & ToastContext
│   ├── lib/                  # API client, constants, canvas/AI videoEngine
│   └── pages/                # Home, Studio, ReferenceEdit, Discover, EditorProfile, Dashboard, Messages, Login, Register
├── index.html
├── vite.config.js            # Vite + Tailwind v4 + /api & /uploads proxy
└── package.json
```
