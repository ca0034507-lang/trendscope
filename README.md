# 🔭 TrendScope Pro

> **Ambient Multi-Source Trending Dashboard for Developers** — A futuristic, full-screen projector-style dashboard that surfaces what's trending across **GitHub**, **HackerNews**, **Product Hunt**, and **Dev.to** in real time. Built with canvas particle effects, glassmorphism, a command palette, and zero backend.

![Version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![PWA](https://img.shields.io/badge/PWA-Ready-purple?style=flat-square)
![Zero Backend](https://img.shields.io/badge/Backend-None%20Needed-orange?style=flat-square)

---

## 🎬 Live Demo

> After pushing to GitHub Pages, your dashboard will be live at:
> ```
> https://YOUR_USERNAME.github.io/trendscope
> ```

---

## ✨ What Makes It "Pro"

| Feature | What It Does | Why It Stands Out |
|---------|-------------|-------------------|
| **🌌 Canvas Particle Background** | Animated starfield with mouse-reactive particles and constellation lines | Every movement feels alive |
| **⌘ Command Palette** | `Ctrl+K` opens a VS Code-style command palette to search everything | No hunting through menus |
| **🔍 Detail Modal** | Click any card to see full info, copy links, and explore metrics | Deep interaction without leaving the page |
| **🎨 5 Theme Presets** | Cyberpunk, Ocean, Sunset, Midnight, Light | Each theme has its own color science |
| **🖥 Projector Mode** | Auto-rotates sources every 30s, hides chrome, perfect for ambient screens | Turn any monitor into a live info wall |
| **🔎 Live Search & Filter** | Search across titles, descriptions, tags, authors; filter by Hot/Rising/New | Instant discovery |
| **📊 Sort Controls** | Sort by rank, stars, or comments | Find what's truly popular |
| **📐 Layout Density** | Compact, Comfortable, Spacious modes | Adapt to any screen size |
| **🔔 Toast Notifications** | Elegant feedback for every action | Never wonder if something worked |
| **🔊 Subtle Sound Effects** | Optional UI sounds (click, hover, success) | Audible feedback for power users |
| **📟 Status Bar** | IDE-style bottom bar with live connection status | Always know the system state |
| **✨ Shimmer Loading** | Beautiful animated skeleton screens | Loading feels premium |
| **💾 Full Settings Persistence** | All preferences saved to localStorage | Your setup survives refresh |
| **📱 PWA Installable** | Install as desktop/mobile app, works offline | Feels like a native app |

---

## 🚀 Quick Start

No build step. No dependencies. Just open the file.

```bash
# Navigate to the project folder
cd trendscope

# Open in your browser (any of these work)
# macOS
open index.html

# Windows
start index.html

# Linux
xdg-open index.html
```

> 💡 **For the best experience** (GitHub API, Dev.to API), serve via a local server:
> ```bash
> # Python 3
> python -m http.server 8080
> 
> # Node.js
> npx serve .
> 
> # VS Code: Live Server extension → right-click index.html
> ```
> Then visit `http://localhost:8080`

---

## 📁 Project Structure

```
trendscope/
├── index.html          # Main dashboard (command palette, modal, settings baked in)
├── manifest.json       # PWA manifest
├── sw.js               # Service worker for offline caching
├── README.md           # Full documentation
├── css/
│   └── styles.css      # 5 themes, glassmorphism, animations, responsive, scrollbar
├── js/
│   ├── background.js   # Canvas particle starfield with mouse interaction
│   ├── sources.js      # Plugin architecture + GitHub, HN, PH, Dev.to sources + mocks
│   ├── projector.js    # Auto-rotation, timer, overlay controls for ambient mode
│   └── app.js          # Main controller: toast, palette, modal, search, settings, sort
└── assets/
    └── icon.svg        # App icon
```

---

## 📤 How to Add This to Your GitHub Repository

### Step 1: Create a New Repository on GitHub

1. Go to [github.com](https://github.com) and sign in.
2. Click **+** → **New repository**.
3. Name it: `trendscope` (or whatever you prefer).
4. Choose **Public** (so GitHub Pages can host it for free).
5. **Do NOT** initialize with a README, `.gitignore`, or license (we already have those files).
6. Click **Create repository**.

### Step 2: Initialize Git Locally

Open a terminal in your `trendscope` folder and run:

```bash
# Navigate to the project folder
cd path/to/trendscope

# Initialize Git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: TrendScope Pro v1.0"
```

### Step 3: Link to GitHub and Push

Copy your repository URL from GitHub (looks like `https://github.com/YOUR_USERNAME/trendscope.git`), then run:

```bash
# Add the remote repository
git remote add origin https://github.com/YOUR_USERNAME/trendscope.git

# Push to main branch
git branch -M main
git push -u origin main
```

✅ **Done!** Your repository is now live on GitHub.

---

## 🌐 Deploy to GitHub Pages (Free Live Website)

1. On your GitHub repo page, go to **Settings** → **Pages** (left sidebar).
2. Under **Build and deployment** → **Source**, select **Deploy from a branch**.
3. Select the **main** branch and **/ (root)** folder.
4. Click **Save**.

Wait 1–2 minutes, then visit:

```
https://YOUR_USERNAME.github.io/trendscope
```

🎉 **Your dashboard is live on the internet!**

---

## 🎮 Controls & Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl + K` | Open Command Palette |
| `Esc` | Close any panel/modal/palette |
| `F` | Toggle fullscreen |
| `Space` | Pause / resume projector rotation |
| `←` / `→` | Switch sources in projector mode |
| `Click card` | Open detail modal |
| `Click tab` | Switch data source |
| `Click pill` | Filter by Hot/Rising/New |
| `Click 🔄` | Manual refresh |
| `Click 🖥` | Toggle projector mode |
| `Click ⚙` | Open settings |
| `Click 🔍` | Open command palette |
| `Click ≡` | Cycle sort order |

---

## 🛠 Tech Stack

- **Pure HTML5** — semantic, accessible markup
- **CSS3** — custom properties, grid, flexbox, backdrop-filter, keyframe animations, scrollbar styling
- **Vanilla JavaScript (ES6)** — classes, fetch API, async/await, Web Audio API
- **HTML5 Canvas** — custom particle engine with mouse interaction
- **No build tools** — no npm, no Webpack, no Vite
- **Zero dependencies** — no jQuery, no React, no Vue

---

## 🗺 Roadmap (Ideas to Extend)

These are the next-level features you can add to make it even more impressive:

- [ ] **Backend Proxy** — Add a Vercel/Cloudflare function to proxy Product Hunt API for real data
- [ ] **More Sources** — Reddit, Twitter/X, Hashnode, GitHub Trending (daily/weekly), Stack Overflow
- [ ] **Bookmarks** — Save favorite items with a localStorage bookmark manager
- [ ] **Custom RSS Feeds** — Let users add their own RSS feed URLs as sources
- [ ] **Weather + Clock** — Turn it into a true home/ambient display widget
- [ ] **Animated Charts** — Show trending language popularity with Chart.js
- [ ] **Electron Wrapper** — Turn it into a desktop app with native notifications
- [ ] **Mobile Gestures** — Swipe to switch sources, pinch to zoom cards
- [ ] **WebSocket Updates** — Real-time push updates instead of polling
- [ ] **AI Summaries** — Use an LLM API to summarize articles directly in the modal
- [ ] **Analytics** — Track which sources users engage with most

---

## 🔌 Adding a New Source (Plugin Architecture)

TrendScope Pro uses a plugin system. Adding a new source is just 5 lines:

```javascript
// In js/sources.js or a new file
SourceManager.register('mynewsource', async () => {
    const response = await fetch('https://api.example.com/trending');
    const data = await response.json();
    return data.items.map((item, index) => ({
        id: `ms-${item.id}`,
        rank: index + 1,
        source: 'mynewsource',
        title: item.title,
        description: item.description,
        url: item.url,
        author: item.author,
        metrics: [
            { icon: '🔥', value: formatNumber(item.score), label: 'score', hot: true }
        ],
        tags: item.tags || [],
        timestamp: new Date(item.created_at),
        filterType: 'hot'
    }));
});
```

Then add a tab in `index.html`:
```html
<button data-source="mynewsource" class="tab">
    <svg>...</svg> My New Source
</button>
```

That's it! The app will automatically include it.

---

## 📜 License

MIT — use, modify, and share freely.

---

Built with ☕, curiosity, and canvas magic by **Your Name**.

If you like this project, give it a ⭐ on GitHub!
