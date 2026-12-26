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
  url?: string;
}

interface ManifestEntry {
  file: string;
  digest: string;
  mimeType: string;
  voice: string;
  text: string;
  updatedAt: string;
}

type VoiceoverManifest = Record<string, ManifestEntry>;

const PROMO_AUDIO_DIR = path.resolve(__dirname, 'public', 'audio', 'promo');
const PROMO_MANIFEST_PATH = path.join(PROMO_AUDIO_DIR, 'manifest.json');

const voiceoverCache = new Map<string, CachedAudio>();
const inFlightRequests = new Map<string, Promise<CachedAudio>>();
const MAX_CACHE_ENTRIES = 64;

const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);

function ensurePromoAudioDir() {
  if (!fs.existsSync(PROMO_AUDIO_DIR)) {
    fs.mkdirSync(PROMO_AUDIO_DIR, { recursive: true });
  }
}

function readManifest(): VoiceoverManifest {
  try {
    if (fs.existsSync(PROMO_MANIFEST_PATH)) {
      const raw = fs.readFileSync(PROMO_MANIFEST_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed as VoiceoverManifest;
    }
  } catch {
    // ignore corrupt manifest and rebuild entry
  }
  return {};
}

function writeManifest(manifest: VoiceoverManifest) {
  ensurePromoAudioDir();
  const tmpPath = `${PROMO_MANIFEST_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(manifest, null, 2), 'utf8');
  fs.renameSync(tmpPath, PROMO_MANIFEST_PATH);
}

function sanitizeSceneId(sceneId: string): string {
  return sceneId.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'scene';
}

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

  // Serve persisted promo voiceover assets immediately in both dev & prod
  ensurePromoAudioDir();
  app.get('/audio/promo/manifest.json', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.json(readManifest());
  });
  app.use('/audio/promo', express.static(PROMO_AUDIO_DIR, { maxAge: '365d', immutable: false }));

  app.post('/api/promo/voiceover', async (req: Request, res: Response) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawLocale = req.body?.locale === 'en' ? 'en' : req.body?.locale === 'de' ? 'de' : null;
      const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice : '';
      const sceneId = sanitizeSceneId(
        typeof req.body?.sceneId === 'string' ? req.body.sceneId : 'scene'
      );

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
      const manifestKey = `${rawLocale}:${sceneId}`;
      const cacheKey = `${manifestKey}:${digest}`;

      // 1. Check in-memory cache first
      const cached = voiceoverCache.get(cacheKey);
      if (cached) {
        res.json({ ...cached, cached: true });
        return;
      }

      // 2. Check permanent disk cache (survives refreshes, restarts, and deploys)
      const manifest = readManifest();
      const diskEntry = manifest[manifestKey];
      if (diskEntry && diskEntry.digest === digest) {
        const diskFile = path.join(PROMO_AUDIO_DIR, path.basename(diskEntry.file));
        if (fs.existsSync(diskFile)) {
          const fileBuffer = fs.readFileSync(diskFile);
          const entry: CachedAudio = {
            audioBase64: fileBuffer.toString('base64'),
            mimeType: diskEntry.mimeType || 'audio/wav',
            url: `/audio/promo/${path.basename(diskEntry.file)}`,
          };
          voiceoverCache.set(cacheKey, entry);
          pruneCache();
          res.json({ ...entry, cached: true });
          return;
        }
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'Voiceover service is not configured yet. Please add GEMINI_API_KEY in Secrets.',
        });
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

          const mimeType = audio.mime_type || 'audio/wav';
          const ext = mimeType.includes('mpeg') ? 'mp3' : 'wav';
          const fileName = `${rawLocale}-${sceneId}.${ext}`;
          const filePath = path.join(PROMO_AUDIO_DIR, fileName);

          ensurePromoAudioDir();
          const audioBuffer = Buffer.from(audio.data, 'base64');
          const tmpFile = `${filePath}.tmp`;
          fs.writeFileSync(tmpFile, audioBuffer);
          fs.renameSync(tmpFile, filePath);

          const latestManifest = readManifest();
          latestManifest[manifestKey] = {
            file: fileName,
            digest,
            mimeType,
            voice,
            text: rawText,
            updatedAt: new Date().toISOString(),
          };
          writeManifest(latestManifest);

          const entry: CachedAudio = {
            audioBase64: audio.data,
            mimeType,
            url: `/audio/promo/${fileName}`,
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
