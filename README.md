# SOVEREIGN (Havendew) 🌸✨

> **Sovereign** is a premium, ethereal digital scrapbook sanctuary and AI-powered behavioral reflective journal. Built with a highly coordinated, Kinfolk-style editorial aesthetic, it helps creators, builders, and professionals align their seasons of life, log daily character proof evidence, and compile behavioral trajectory intelligence.

---

## 🎨 Premium Visual Aesthetics

Sovereign is styled strictly around a **Dreamy Alabaster Parchment & Morning-Mist** coordinate system to replicate the physical, calming experience of wellness scrapbooking:
* **Morning-Mist watercolor background**: An ethereal, calming radial wash transitioning through soft cream (`#FAF6EE`), blush pink (`#F5EAE6`), lilac lavender (`#EFE8FA`), and soft herbal sage mist (`#E6EFEB`).
* **Handmade parchment overlays**: Translucent ivory parchment card overlays (`bg-white/80 border-white/60 backdrop-blur-xl`) with warm periwinkle HSL soft shadows.
* **Cozy scrapbook washi tapes**: Dashed multiply-blend paper tape headers and retro starburst sparkle icons next to editorial headings.
* **Editorial typography**: Spacious Inter body text (`14.5px` with a generous `1.7` line-height for a luxury layout feel) combined with ultra-elegant Cormorant Garamond serif headers.

---

## 🛠️ The Sanctuary Modules

### 1. Citadel Dashboard (Today) 🏰
* **Perfect Visual Hierarchy**: Standardized grid layout showcasing:
  1. Handwritten cursive date stamp and minimal active prompts.
  2. **Current Era Banner**: Highlights your active season of life, target archetype, and strategic reframe motto.
  3. **Today's Chapter Hero Card**: Absolute top prominence featuring a **52px** high-contrast espresso-charcoal CTA button (`Begin Reflection →` or `Continue Today's Chapter →`) and a live writing preview snippet.
  4. **Current Energy**: Integrated `MoodRail` mood selection directly inside the alignment index.
  5. **Identity Garden**: Compound live streak count, total logged chapters, and quick character proof entries.
  6. **Growth Signals**: anti-waste action trackers and daily alignment efficiency progress bars.
  7. **Weekly Soul Report**: Direct portal to your private letters archive.

### 2. Scrapbook Writing Workspace 📖
* **Writing First, AI Second**: Continuous-scroll journal workspace which strictly keeps the post-save reflection layer hidden until you choose to complete your entry.
* **Autosave Status Indicator**: Dynamic `Saving...` or `Saved ✓` debounced `2000ms` status syncing to local cache.
* **Daily Gratitude**: Tinted parchment paper log, preset chip grids, and custom items.
* **Moments Worth Keeping (Keepsakes)**: Captures base64 memories as tilted Polaroid frames with captions and sticker overlays. Displays a warm scrapbook empty-state placeholder card when no photos exist: `"Every garden begins with a single seed. Capture a visual reminder."`
* **Today's Chapter Editor**: Minimum 220px narrative canvas, text-decoration toolbar, and retro sticker seal stamps (`🌸`, `✨`, `🌿`, `⚡`, `🦋`, `🌙`).
* **Today's Snapshots**: Micro-victories log capturing short 120-character elements (`Win`, `Realization`, `Connection`, `Growth`, `Celebration`).
* **What I Learned**: Muted gold lesson block.
* **Daily Affirmations**: Beautiful pink-purple cards (`linear-gradient(135deg, rgba(230,210,240,0.5), rgba(245,225,230,0.5))`) with hover deletion.
* **Collapsible Extra Prompts**: optional inquiries for Shadow work, Pattern loops, and Emotional analysis.

### 3. Post-Save Reflection Layer 🔮
* Appears with a smooth transition and scroll-focus upon saving.
* **Today's Theme 🌟**: Renders a large, italic, wise theme title.
* **Guidance From Today 🔮**: Soft borderless cream card detailing Claude's wise, "inner-voice" re-framing.
* **Tomorrow's Invitation ✨**: Ambient light amber invitation card.
* **Letter From Your Future Self 📜**: Espresso gold-bordered parchment letter from the woman you are building.

### 4. Weekly Soul Report Ledger 📜
* Styled as a **premium alabaster parchment ledger** with soft, color-pressed paper insert tabs (sage, sienna, lavender, and gold).
* Compiles your last 7 days of entries into a private, therapeutic letter.
* Sub-tabs let you dynamically transition between your Soul Report, Character Arc timeline, and Visual Trajectory.

### 5. Character Arc Timeline 🧩
* Chronologically collates your entries by week.
* Calls the `/era-name` backend route to dynamically determine your AI Era archetype title (e.g. `Era of Intentional Composure`).
* Vertical timeline coordinates with gold anchors, streaks, and proof badges.

### 6. Visual Trajectory Analytics 📊
* Stacked Recharts metrics charts:
  1. **Mood Trend (LineChart)**: Last 7 days mood trend lines.
  2. **Consistency (BarChart)**: Sage green weekly logging counts.
  3. **Identity Proof Growth (AreaChart)**: Cumulative gold-glowing area chart tracking acquired proof count.
  4. **Dominant Emotional Themes**: Custom scrapbook progress bars tracking your top primary mood anchors.

---

## 📂 Tech Stack & Architecture

### Frontend
* **Core**: React 18, Vite
* **Styling**: Vanilla CSS + TailwindCSS utility layout layers
* **Analytics**: Recharts (fully responsive canvas blocks)

### Backend
* **Server**: Node.js, Express
* **Database**: MongoDB (Mongoose schemas) + secure offline JSON fallback synchronizers
* **AI Engine**: Anthropic Claude API (Wise, therapeutic, "inner-voice" behavioral reflections)

---

## ⚡ Setup & Launch

### 1. Backend Server Setup
Navigate to the server folder, configure your environment variables, seed the initial databases, and start the gateway:
```bash
# Go to server directory
cd server

# Install dependencies
npm install

# Configure environment variables (.env)
# PORT=5000
# MONGO_URI=your_mongodb_connection_string
# CLAUDE_API_KEY=your_anthropic_api_key

# Seed fresh 7-day high-fidelity database logs
node seed.js

# Boot server gateway
npm start
```

### 2. Frontend client Setup
Navigate to the project root, install Vite dependencies, and boot the developmental server:
```bash
# Install dependencies
npm install

# Start Vite developmental hot-reloader
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to enter your Sovereign reflections sanctuary.

### Seed Login Credentials
Use the credentials seeded inside `seed.js` to explore full data streams immediately:
* **Email**: `sovereign@example.com`
* **Password**: `sovereign123`

---

## 🌸 Coordinated Color Palette Tokens

| Coordinate | HEX Code | Purpose |
| :--- | :--- | :--- |
| **Alabaster Cream** | `#FAF7F0` | Handmade paper backdrop / standard container overlay |
| **Espresso Charcoal** | `#362E2E` | Page headers, body copy, and primary CTA buttons |
| **Herbal Sage** | `#7B9675` | Sage growth indicators, custom status chips, and margins |
| **Cozy Sienna** | `#B39174` | Leather highlights, Polaroids captions, and Shadow indicators |
| **Ochre Gold** | `#C5A059` | Timeline nodes, starbursts, star highlights, and headers |
| **Lavender Mist** | `#E4DFE8` | Dynamic subtabs overlays and prompts borders |
