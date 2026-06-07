import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { searchVideos } from './src/youtube.js';
import { resolveAudioStreamUrl } from './src/extractor.js';

const app = express();
app.use(cors());

const PORT = process.env.PORT || 8787;
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

app.get('/api/search', async (req, res) => {
  const query = String(req.query.q || '').trim();
  if (!query) {
    return res.status(400).json({ error: 'Missing query parameter "q"' });
  }
  if (!YOUTUBE_API_KEY) {
    return res.status(500).json({ error: 'YOUTUBE_API_KEY is not configured' });
  }

  try {
    const results = await searchVideos(query, YOUTUBE_API_KEY);
    res.json({ results });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

app.get('/api/stream/:id', async (req, res) => {
  try {
    const streamUrl = await resolveAudioStreamUrl(req.params.id);
    const upstream = await fetch(streamUrl, {
      headers: req.headers.range ? { Range: req.headers.range } : {},
    });

    res.status(upstream.status);
    for (const header of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    }

    if (!upstream.body) {
      return res.end();
    }
    for await (const chunk of upstream.body) {
      res.write(chunk);
    }
    res.end();
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`yt-audio-player backend listening on http://localhost:${PORT}`);
});
