# InstaClean

Find who doesn't follow you back on Instagram — 100% private, no login, no scraping, no bots.

**Live:** just open `index.html` in any browser (or serve with `python -m http.server`).

## How it works

1. Download your Instagram data export (HTML or JSON format) from Instagram settings
2. Upload your `followers_*.html` and `following.html` files
3. InstaClean compares them locally in your browser and shows who doesn't follow back

## Features

- Supports multiple followers files (`followers_1.html`, `followers_2.html`, etc.)
- Works with both **HTML** and **JSON** Instagram exports
- Filter: **Not Following Back** / **Mutual Follows** / **Your Fans**
- Search by username
- Paginated list (50 per page)
- Export results as **CSV** or **HTML**

## Zero risk

| What we do NOT do | Why it matters |
|---|---|
| No Instagram login | Can't be detected or banned |
| No API calls | No rate limits |
| No scraping | No ToS violation |
| No server | Your data never leaves your device |

You unfollow manually at your own pace — the app only tells you who to unfollow.

## Getting your Instagram data

1. Instagram app → Profile → ☰ → **Settings and privacy**
2. **Your activity** → **Download your information**
3. Select **Followers and Following** → format: **HTML** → Create files
4. Wait for the email → download ZIP → extract → open `connections/followers_and_following/`
5. Upload the files

## Files

```
index.html   — UI
style.css    — Minimal styles (system fonts, no external deps)
app.js       — Parse, compare, render, export
```

No build step, no npm, no framework. Plain HTML/CSS/JS.

---

Not affiliated with Instagram or Meta.
