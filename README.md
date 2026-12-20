# InstaClean

Find who doesn't follow you back on Instagram — 100% private, no login, no scraping, no bots.

**Live Demo:** https://instaclean-nu.vercel.app/

Or open `index.html` in any browser, or serve locally with `python -m http.server 5500`.

## How it works

1. Download your Instagram data export from Instagram settings (see below)
2. Drop the **ZIP file** directly, or upload individual HTML/JSON files
3. InstaClean compares them locally in your browser — nothing is sent anywhere

## Features

- **ZIP drag-and-drop** — drop the raw Instagram export ZIP, files are auto-detected inside
- **Follow dates** — see exactly when you followed each person ("Since Jul 23, 2026")
- **Sort** — Oldest first · Newest first · A → Z · Z → A
- **Dark mode** — toggle in header, preference saved locally
- **Filter tabs** — Not following back · Mutual follows · Your fans
- **Search** — filter by username instantly
- **Paginated list** — 50 per page, fast even with thousands of accounts
- **Copy all** — copies all @usernames in the current view to clipboard
- **Export as CSV** — includes username, profile URL, follow date
- **Export as HTML** — clean standalone file with a sortable table, clickable links

## Zero risk

| What we do NOT do | Why it matters |
|---|---|
| No Instagram login | Can't be detected or flagged |
| No API calls | No rate limits hit |
| No scraping | No Terms of Service violation |
| No server | Your data never leaves your device |

Unfollow manually at your own pace — the app only tells you who to consider unfollowing.

> **Tip:** Unfollow around 10–20 accounts per hour to stay under Instagram's radar.

## Getting your Instagram data export

1. Instagram app → Profile → ☰ → **Settings and privacy**
2. **Your activity** → **Download your information**
3. Select **Followers and Following** → format: **HTML** → **Create files**
4. Wait for the email → download the **ZIP**
5. Drop the ZIP directly into InstaClean, or extract and upload files individually

## Supported file formats

| File | Format |
|---|---|
| `followers_1.html`, `followers_2.html`, … | HTML (Instagram export) |
| `following.html` | HTML (Instagram export) |
| `followers_*.json`, `following.json` | JSON (Instagram export) |
| `instagram-*.zip` | ZIP containing any of the above |

## Project structure

```
index.html      — UI
style.css       — Minimal styles (system fonts, dark mode, no external deps)
app.js          — Parse, compare, sort, paginate, export
jszip.min.js    — Local copy of JSZip (for ZIP extraction, no CDN)
```

No build step. No npm. No framework. Plain HTML + CSS + JS.

---

Not affiliated with Instagram or Meta.
