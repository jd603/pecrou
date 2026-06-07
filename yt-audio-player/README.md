# yt-audio-player

A personal, lightweight PWA for searching YouTube and streaming just the audio
to your phone — installable on mobile Chrome, with background playback and
lock-screen controls.

> **Note on scope:** this is a personal-use tool. Audio extraction bypasses
> YouTube's ad-supported player, which is against YouTube's Terms of Service.
> YouTube also changes its internals frequently, which can break extraction
> without notice. The fully-compliant alternative for ad-free YouTube audio is
> YouTube Premium / YouTube Music.

## How it works

- **Search** — the backend calls the official YouTube Data API v3 to search
  by title/artist and return metadata (title, channel, thumbnail, duration).
- **Streaming** — the backend resolves a video ID to a direct audio stream URL
  via `yt-dlp` and proxies the audio to the frontend (avoids CORS issues and
  the stream URL's short TTL).
- **Playback** — the frontend is a PWA using the Media Session API for
  lock-screen / notification controls and background playback on mobile Chrome.

No downloads, no caching, no library sync — streaming only, by design.

## Project layout

```
yt-audio-player/
├── backend/   Node.js/Express API: search + audio proxy
└── frontend/  Vite + React PWA: search UI, queue, player
```

## Getting started

### Backend

```bash
cd backend
cp .env.example .env   # add your YOUTUBE_API_KEY
npm install
npm run dev            # http://localhost:8787
```

You'll need a [YouTube Data API v3 key](https://console.cloud.google.com/apis/library/youtube.googleapis.com)
(free tier quota is generous for personal use).

`yt-dlp` must be installed and on your `PATH` (the backend shells out to it):

```bash
pip install -U yt-dlp
# or: brew install yt-dlp / pipx install yt-dlp
```

### Frontend

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

Open the dev URL on your phone (same network) or deploy both, then "Add to
Home Screen" in Chrome to install it as a PWA.

## API

| Endpoint                  | Description                                      |
|---------------------------|--------------------------------------------------|
| `GET /api/search?q=...`   | Search YouTube, returns array of track metadata  |
| `GET /api/stream/:id`     | Proxies the audio stream for a given video ID    |

## Roadmap

- [x] Search + streaming MVP
- [ ] Queue persistence (IndexedDB)
- [ ] Favorites / playlists
- [ ] Sleep timer
