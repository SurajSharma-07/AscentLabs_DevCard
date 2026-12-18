# DevCard — Live GitHub Developer Dashboard

A responsive React dashboard built for **Ascent Labs (Level 2 · Task 2)** that fetches real-time developer profiles, top repositories, and language distributions from the public GitHub REST API.

![DevCard Dashboard Screenshot](./docs/screenshot.png)

---

## Features

- **Live GitHub Profile Lookup:** Type any GitHub username (or pick a quick sample / recent search) to view their avatar, name, `@handle`, bio, company, location, website, join date, followers, following, public repo count, and total stars/forks.
- **Top Repositories Explorer:** Displays top public repositories with star counts, fork counts, primary language color badges, and relative update timestamps. Switch between **Most Starred**, **Recently Updated**, and **Most Forked** sorting.
- **Language Breakdown Chart (Level-Up Extra):** Interactive SVG donut chart and proportional stacked bar summarizing primary languages across fetched repositories. Hover a slice to inspect percentages or click a language to filter the repositories grid.
- **Visible Loading & Graceful Error Handling:** Shimmer skeleton placeholders while fetching, plus clear, actionable messages for invalid usernames, `404` unknown users, `403`/`429` GitHub API rate limits (with reset time), and offline/network errors.
- **Zero Tokens Committed:** Uses only unauthenticated public GitHub REST API endpoints (`api.github.com/users/:username` and `api.github.com/users/:username/repos`).
- **Light & Dark Theme + Shareable Links:** Switch themes anytime and share direct links via `?user=<username>`.

---

## How to Run Locally

**Prerequisites:** Node.js 18+ and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run unit tests (GitHub API client, error handling, sorting, language breakdown)
npm test

# 4. Build for production
npm run build
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

---

## Sample Output (`@torvalds`)

```text
Profile:   Linus Torvalds (@torvalds)
Stats:     Followers · Following · Public Repos · Total Stars
Languages: C (primary), Shell, C++, Makefile
Top Repo:  linux — ★ 180k+ · C
```

---

## Project Structure

```text
AscentLabs_DevCard/
├── .github/workflows/deploy.yml   # GitHub Pages automated build & deploy
├── docs/screenshot.png            # App preview screenshot
├── index.html
├── package.json
├── vite.config.js                 # Configured with base: './' for GitHub Pages
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── components/
    │   ├── ErrorBanner.jsx
    │   ├── LanguageChart.jsx
    │   ├── LoadingSkeleton.jsx
    │   ├── ProfileCard.jsx
    │   ├── RepoGrid.jsx
    │   └── SearchBar.jsx
    └── utils/
        ├── githubApi.js           # async/await GitHub API client & formatters
        └── githubApi.test.js      # Vitest unit tests
```
