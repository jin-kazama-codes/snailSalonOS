import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Audio transcription and TTS require v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface CachedAudio {
  audioBase64: string;
  mimeType: string;
}

const voiceoverCache = new Map<string, CachedAudio>();
const inFlightRequests = new Map<string, Promise<CachedAudio>>();
const MAX_CACHE_ENTRIES = 64;

const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);

function pruneCache() {
  if (voiceoverCache.size <= MAX_CACHE_ENTRIES) return;
  const oldestKey = voiceoverCache.keys().next().value;
  if (oldestKey) {
    voiceoverCache.delete(oldestKey);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/promo/voiceover', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'Voiceover service is not configured yet. Please add GEMINI_API_KEY in Secrets.',
        });
        return;
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawLocale = req.body?.locale === 'en' ? 'en' : req.body?.locale === 'de' ? 'de' : null;
      const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice : '';
      const sceneId =
        typeof req.body?.sceneId === 'string' ? req.body.sceneId.slice(0, 40) : 'scene';

      if (!rawLocale) {
        res.status(400).json({ error: 'Invalid locale. Expected "de" or "en".' });
        return;
      }
      if (!rawText || rawText.length > 800) {
        res
          .status(400)
          .json({ error: 'Text must be non-empty and at most 800 characters.' });
        return;
      }

      const voice = ALLOWED_VOICES.has(rawVoice)
        ? rawVoice
        : rawLocale === 'de'
          ? 'Kore'
          : 'Zephyr';
      const languageTag = rawLocale === 'de' ? 'de-DE' : 'en-US';
      const stylePrompt =
        rawLocale === 'de'
          ? 'Warm, calm, refined European luxury brand narrator. Clear, measured pace, confident and welcoming.'
          : 'Warm, calm, refined luxury brand narrator. Clear, measured pace, confident and welcoming.';

      const digest = crypto
        .createHash('sha256')
        .update(`${rawLocale}|${voice}|${rawText}`)
        .digest('hex')
        .slice(0, 20);
      const cacheKey = `${rawLocale}:${sceneId}:${digest}`;

      const cached = voiceoverCache.get(cacheKey);
      if (cached) {
        res.json({ ...cached, cached: true });
        return;
      }

      let pending = inFlightRequests.get(cacheKey);
      if (!pending) {
        pending = (async () => {
          const interaction = await audioAi.interactions.create({
            model: 'gemini-3.8-flash-lite-tts',
            input: [
              {
                type: 'text',
                text: rawText,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: stylePrompt,
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [
                {
                  language: languageTag,
                  voice,
                },
              ],
            },
            store: false,
          });

          const audio = interaction.output_audio;
          if (!audio?.data) {
            throw new Error('No audio returned by voiceover synthesis.');
          }

          const entry: CachedAudio = {
            audioBase64: audio.data,
            mimeType: audio.mime_type || 'audio/wav',
          };
          voiceoverCache.set(cacheKey, entry);
          pruneCache();
          return entry;
        })();

        inFlightRequests.set(cacheKey, pending);
      }

      try {
        const result = await pending;
        res.json({ ...result, cached: false });
      } finally {
        inFlightRequests.delete(cacheKey);
      }
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message =
        err instanceof Error ? err.message : 'Failed to generate voiceover audio.';
      console.error('[promo/voiceover] error:', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SalonOS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SalonOS server:', err);
  process.exit(1);
});
