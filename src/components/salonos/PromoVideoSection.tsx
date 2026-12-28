import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  Film,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Locale } from '../../config/salonosConfig';
import {
  base64ToUint8Array,
  concatenateWavBuffers,
  PROMO_SCENES,
  PROMO_VOICE_LABEL,
  PromoScene,
} from './promoVideoScenes';
import { exportPromoVideo, ExportProgress } from './promoVideoExporter';
import { PromoVideoStage } from './PromoVideoStage';

interface PromoVideoSectionProps {
  locale: Locale;
  onExploreDemo: () => void;
}

type PlayerStatus = 'idle' | 'playing' | 'paused' | 'ended';

interface AmbientAudioEngine {
  ctx: AudioContext;
  masterGain: GainNode;
  oscillators: OscillatorNode[];
}

interface PromoAudioManifestEntry {
  file: string;
  digest?: string;
  mimeType?: string;
  voice?: string;
  text?: string;
  updatedAt?: string;
}

type PromoAudioManifest = Record<string, PromoAudioManifestEntry>;

export const PromoVideoSection: React.FC<PromoVideoSectionProps> = ({
  locale,
  onExploreDemo,
}) => {
  const [voiceLocale, setVoiceLocale] = useState<Locale>(locale);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [prevScene, setPrevScene] = useState<PromoScene | null>(null);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [progress, setProgress] = useState(0); // 0..1 within active scene
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [silentMode, setSilentMode] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sceneDurationSec, setSceneDurationSec] = useState<number>(
    PROMO_SCENES[0].fallbackDurationMs / 1000
  );

  const playerFrameRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const manifestRef = useRef<PromoAudioManifest | null>(null);
  const manifestPromiseRef = useRef<Promise<PromoAudioManifest> | null>(null);
  const audioCacheRef = useRef<Map<string, { url: string; bytes: Uint8Array }>>(new Map());
  const inFlightRef = useRef<Map<string, Promise<{ url: string; bytes: Uint8Array }>>>(
    new Map()
  );
  const ambientRef = useRef<AmbientAudioEngine | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const silentRafRef = useRef<number | null>(null);
  const silentStartRef = useRef<number>(0);
  const silentElapsedRef = useRef<number>(0);
  const playTokenRef = useRef<number>(0);

  const activeScene = PROMO_SCENES[sceneIndex];

  // Keep player voiceover locale in sync whenever the page language changes
  useEffect(() => {
    setVoiceLocale((prev) => {
      if (prev === locale) return prev;
      playTokenRef.current += 1;
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      if (silentRafRef.current) {
        window.cancelAnimationFrame(silentRafRef.current);
        silentRafRef.current = null;
      }
      setStatus((curr) => (curr === 'playing' ? 'paused' : curr));
      setProgress(0);
      setAudioError(null);
      return locale;
    });
  }, [locale]);

  // Clean up object URLs, timers, and Web Audio on unmount
  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      playTokenRef.current += 1;
      if (exportAbortRef.current) {
        exportAbortRef.current.abort();
        exportAbortRef.current = null;
      }
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      if (silentRafRef.current) window.cancelAnimationFrame(silentRafRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      if (ambientRef.current) {
        ambientRef.current.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            // already stopped
          }
        });
        ambientRef.current.ctx.close().catch(() => {});
        ambientRef.current = null;
      }
      cache.forEach((entry) => URL.revokeObjectURL(entry.url));
      cache.clear();
    };
  }, []);

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const stopTimersAndAudio = useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (silentRafRef.current) {
      window.cancelAnimationFrame(silentRafRef.current);
      silentRafRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  const setAmbientLevel = useCallback((level: number) => {
    const engine = ambientRef.current;
    if (!engine) return;
    const now = engine.ctx.currentTime;
    engine.masterGain.gain.cancelScheduledValues(now);
    engine.masterGain.gain.setTargetAtTime(level, now, 0.25);
  }, []);

  const ensureAmbientPad = useCallback(() => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ambientRef.current) {
      const ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.Q.value = 0.6;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Soft warm Cmaj9-ish salon lounge chord (very quiet bed)
      const freqs = [130.81, 196.0, 246.94, 293.66];
      const oscillators = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = idx % 2 === 0 ? -4 : 4;

        const g = ctx.createGain();
        g.gain.value = idx === 0 ? 0.36 : 0.16;
        osc.connect(g);
        g.connect(filter);
        osc.start();
        return osc;
      });

      ambientRef.current = { ctx, masterGain, oscillators };
    }

    if (ambientRef.current.ctx.state === 'suspended') {
      ambientRef.current.ctx.resume().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (status === 'playing' && !isMuted) {
      setAmbientLevel(silentMode ? 0.045 : 0.02);
    } else {
      setAmbientLevel(0);
    }
  }, [status, isMuted, silentMode, setAmbientLevel]);

  const loadManifest = useCallback(async (): Promise<PromoAudioManifest> => {
    if (manifestRef.current) return manifestRef.current;
    if (manifestPromiseRef.current) return manifestPromiseRef.current;

    const promise = (async () => {
      try {
        const res = await fetch('/audio/promo/manifest.json', { cache: 'no-cache' });
        if (!res.ok) return {};
        const parsed = await res.json();
        if (parsed && typeof parsed === 'object') {
          manifestRef.current = parsed as PromoAudioManifest;
          return manifestRef.current;
        }
      } catch {
        // Fall back to server API if manifest is missing
      }
      return {};
    })();

    manifestPromiseRef.current = promise;
    try {
      return await promise;
    } finally {
      manifestPromiseRef.current = null;
    }
  }, []);

  const fetchSceneAudio = useCallback(
    async (scene: PromoScene, targetLocale: Locale) => {
      const cacheKey = `${targetLocale}:${scene.id}`;
      const existing = audioCacheRef.current.get(cacheKey);
      if (existing) return existing;

      const inflight = inFlightRef.current.get(cacheKey);
      if (inflight) return inflight;

      const promise = (async () => {
        const narrationText = scene.narration[targetLocale].trim();

        // 1. Prefer permanently saved static audio file (zero API calls)
        const manifest = await loadManifest();
        const saved = manifest[cacheKey];
        if (saved?.file && saved.text?.trim() === narrationText) {
          try {
            const staticRes = await fetch(`/audio/promo/${saved.file}`);
            if (staticRes.ok) {
              const buffer = await staticRes.arrayBuffer();
              if (buffer.byteLength > 0) {
                const bytes = new Uint8Array(buffer);
                const blob = new Blob([bytes as BlobPart], {
                  type: saved.mimeType || 'audio/wav',
                });
                const url = URL.createObjectURL(blob);
                const entry = { url, bytes };
                audioCacheRef.current.set(cacheKey, entry);
                return entry;
              }
            }
          } catch {
            // Fall through to server generation endpoint
          }
        }

        // 2. Fall back to server endpoint (generates once and saves permanently to disk)
        const response = await fetch('/api/promo/voiceover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sceneId: scene.id,
            text: narrationText,
            locale: targetLocale,
          }),
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload?.audioBase64) {
          throw new Error(
            payload?.error ||
              (locale === 'de'
                ? 'Sprachausgabe konnte nicht geladen werden.'
                : 'Could not generate AI voiceover audio.')
          );
        }

        const bytes = base64ToUint8Array(payload.audioBase64);
        const blob = new Blob([bytes as BlobPart], {
          type: payload.mimeType || 'audio/wav',
        });
        const url = URL.createObjectURL(blob);
        const entry = { url, bytes };
        audioCacheRef.current.set(cacheKey, entry);
        return entry;
      })();

      inFlightRef.current.set(cacheKey, promise);
      try {
        return await promise;
      } finally {
        inFlightRef.current.delete(cacheKey);
      }
    },
    [loadManifest, locale]
  );

  // Prefetch next 2 scenes quietly for gapless playback
  const prefetchUpcoming = useCallback(
    (fromIndex: number, targetLocale: Locale) => {
      for (let offset = 1; offset <= 2; offset += 1) {
        const nextScene = PROMO_SCENES[fromIndex + offset];
        if (!nextScene) break;
        const key = `${targetLocale}:${nextScene.id}`;
        if (!audioCacheRef.current.has(key) && !inFlightRef.current.has(key)) {
          fetchSceneAudio(nextScene, targetLocale).catch(() => {});
        }
      }
    },
    [fetchSceneAudio]
  );

  const transitionToIndex = useCallback((nextIdx: number, currentIdx: number) => {
    if (nextIdx === currentIdx) return;
    setPrevScene(PROMO_SCENES[currentIdx]);
    setSceneIndex(nextIdx);
    setProgress(0);
    silentElapsedRef.current = 0;

    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      setPrevScene(null);
    }, 760);
  }, []);

  const runSilentTimer = useCallback(
    (idx: number, token: number, startElapsed = 0) => {
      const durationMs = PROMO_SCENES[idx].fallbackDurationMs;
      setSceneDurationSec(durationMs / 1000);
      silentElapsedRef.current = startElapsed;
      silentStartRef.current = performance.now() - startElapsed;

      const tick = (now: number) => {
        if (playTokenRef.current !== token) return;
        const elapsed = now - silentStartRef.current;
        silentElapsedRef.current = elapsed;
        const ratio = Math.min(1, elapsed / durationMs);
        setProgress(ratio);

        if (ratio >= 1) {
          if (idx < PROMO_SCENES.length - 1) {
            transitionToIndex(idx + 1, idx);
            runSilentTimer(idx + 1, token, 0);
          } else {
            setStatus('ended');
          }
          return;
        }
        silentRafRef.current = window.requestAnimationFrame(tick);
      };

      silentRafRef.current = window.requestAnimationFrame(tick);
    },
    [transitionToIndex]
  );

  const playScene = useCallback(
    async (
      idx: number,
      targetLocale: Locale,
      opts?: { forceSilent?: boolean; resumeCurrent?: boolean }
    ) => {
      const token = ++playTokenRef.current;
      stopTimersAndAudio();
      setAudioError(null);
      setStatus('playing');

      const useSilent = opts?.forceSilent ?? silentMode;
      if (useSilent) {
        setIsLoadingAudio(false);
        runSilentTimer(idx, token, opts?.resumeCurrent ? silentElapsedRef.current : 0);
        return;
      }

      const audioEl = audioRef.current;
      if (
        opts?.resumeCurrent &&
        audioEl &&
        audioEl.src &&
        audioEl.dataset.key === `${targetLocale}:${PROMO_SCENES[idx].id}` &&
        audioEl.currentTime > 0 &&
        !audioEl.ended
      ) {
        audioEl.muted = isMuted;
        audioEl.play().catch(() => {});
        return;
      }

      setIsLoadingAudio(true);
      setProgress(0);

      try {
        const scene = PROMO_SCENES[idx];
        const entry = await fetchSceneAudio(scene, targetLocale);
        if (playTokenRef.current !== token) return;

        setIsLoadingAudio(false);
        prefetchUpcoming(idx, targetLocale);

        const el = audioRef.current;
        if (!el) return;

        el.src = entry.url;
        el.dataset.key = `${targetLocale}:${scene.id}`;
        el.currentTime = 0;
        el.muted = isMuted;
        await el.play();
      } catch (err) {
        if (playTokenRef.current !== token) return;
        setIsLoadingAudio(false);
        const msg =
          err instanceof Error
            ? err.message
            : locale === 'de'
              ? 'KI-Sprachausgabe nicht verfügbar.'
              : 'AI voiceover is currently unavailable.';
        setAudioError(msg);
        setStatus('paused');
      }
    },
    [fetchSceneAudio, isMuted, locale, prefetchUpcoming, runSilentTimer, silentMode, stopTimersAndAudio]
  );

  // Wire HTMLAudioElement events cleanly
  const handleAudioLoadedMeta = () => {
    const el = audioRef.current;
    if (el && Number.isFinite(el.duration) && el.duration > 0) {
      setSceneDurationSec(el.duration);
    }
  };

  const handleAudioTimeUpdate = () => {
    const el = audioRef.current;
    if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
    setProgress(Math.min(1, el.currentTime / el.duration));
  };

  const handleAudioEnded = () => {
    if (status !== 'playing') return;
    const nextIdx = sceneIndex + 1;
    if (nextIdx < PROMO_SCENES.length) {
      const currentIdx = sceneIndex;
      advanceTimerRef.current = window.setTimeout(() => {
        transitionToIndex(nextIdx, currentIdx);
        playScene(nextIdx, voiceLocale);
      }, 420);
    } else {
      setProgress(1);
      setStatus('ended');
    }
  };

  const handlePlayToggle = () => {
    if (status === 'playing') {
      playTokenRef.current += 1;
      stopTimersAndAudio();
      setStatus('paused');
      return;
    }

    ensureAmbientPad();

    if (status === 'ended') {
      transitionToIndex(0, sceneIndex);
      playScene(0, voiceLocale);
      return;
    }

    playScene(sceneIndex, voiceLocale, {
      resumeCurrent: status === 'paused' && !audioError,
    });
  };

  const handleJumpScene = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(PROMO_SCENES.length - 1, targetIdx));
    transitionToIndex(clamped, sceneIndex);
    if (status === 'playing') {
      ensureAmbientPad();
      playScene(clamped, voiceLocale);
    } else if (status === 'ended') {
      ensureAmbientPad();
      playScene(clamped, voiceLocale);
    } else {
      setProgress(0);
      setAudioError(null);
      setSceneDurationSec(PROMO_SCENES[clamped].fallbackDurationMs / 1000);
    }
  };

  const handleVoiceLocaleChange = (next: Locale) => {
    if (next === voiceLocale) return;
    setVoiceLocale(next);
    setAudioError(null);
    if (status === 'playing') {
      playScene(sceneIndex, next);
    } else {
      setProgress(0);
    }
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  };

  const handleWatchSilently = () => {
    setSilentMode(true);
    setAudioError(null);
    ensureAmbientPad();
    playScene(sceneIndex, voiceLocale, { forceSilent: true });
  };

  const handleRetryAudio = () => {
    setSilentMode(false);
    setAudioError(null);
    ensureAmbientPad();
    playScene(sceneIndex, voiceLocale, { forceSilent: false });
  };

  const handleReplay = () => {
    ensureAmbientPad();
    setAudioError(null);
    transitionToIndex(0, sceneIndex);
    playScene(0, voiceLocale);
  };

  const handleCancelExport = () => {
    if (exportAbortRef.current) {
      exportAbortRef.current.abort();
      exportAbortRef.current = null;
    }
    setIsExportingVideo(false);
    setExportProgress(null);
  };

  const handleDownloadFullVideo = async () => {
    if (isExportingVideo || isExporting) return;

    // Pause live playback so audio doesn't double up while rendering
    if (status === 'playing') {
      playTokenRef.current += 1;
      stopTimersAndAudio();
      setStatus('paused');
    }

    const controller = new AbortController();
    exportAbortRef.current = controller;
    setIsExportingVideo(true);
    setAudioError(null);
    setExportProgress({
      phase: 'preparing',
      percent: 2,
      sceneIndex: 0,
      sceneLabel:
        locale === 'de'
          ? 'Video-Export wird vorbereitet …'
          : 'Preparing video export …',
    });

    try {
      const result = await exportPromoVideo({
        locale: voiceLocale,
        showCaptions,
        includeAmbient: !isMuted,
        fetchSceneBytes: async (scene, targetLocale) => {
          const entry = await fetchSceneAudio(scene, targetLocale);
          return entry.bytes;
        },
        onProgress: (p) => setExportProgress(p),
        signal: controller.signal,
      });

      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SalonOS-Promo-${voiceLocale.toUpperCase()}.${result.extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') {
        setAudioError(
          err instanceof Error
            ? err.message
            : locale === 'de'
              ? 'Video-Export fehlgeschlagen.'
              : 'Failed to export video.'
        );
      }
    } finally {
      if (exportAbortRef.current === controller) {
        exportAbortRef.current = null;
      }
      setIsExportingVideo(false);
      setExportProgress(null);
    }
  };

  const handleDownloadVoiceover = async () => {
    if (isExporting || isExportingVideo) return;
    setIsExporting(true);
    setAudioError(null);
    try {
      const buffers: Uint8Array[] = [];
      for (const scene of PROMO_SCENES) {
        const entry = await fetchSceneAudio(scene, voiceLocale);
        buffers.push(entry.bytes);
      }
      const stitched = concatenateWavBuffers(buffers, 400);
      if (!stitched) return;
      const url = URL.createObjectURL(stitched);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SalonOS-Voiceover-${voiceLocale.toUpperCase()}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      setAudioError(
        err instanceof Error
          ? err.message
          : locale === 'de'
            ? 'Download der Audiodatei fehlgeschlagen.'
            : 'Failed to prepare audio download.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleToggleFullscreen = () => {
    const node = playerFrameRef.current;
    if (!node) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (node.requestFullscreen) {
      node.requestFullscreen().catch(() => {});
    }
  };

  const formatSeconds = (sec: number) => {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  };

  const isVisualAnimating = status === 'playing';

  return (
    <section
      id="video"
      className="relative py-16 sm:py-24 px-4 sm:px-6 overflow-x-clip"
    >
      {/* Hidden audio element driven by real Gemini TTS WAV output */}
      <audio
        ref={audioRef}
        onLoadedMetadata={handleAudioLoadedMeta}
        onTimeUpdate={handleAudioTimeUpdate}
        onEnded={handleAudioEnded}
        onError={() => {
          if (silentMode || status !== 'playing') return;
          setIsLoadingAudio(false);
          setAudioError(
            locale === 'de'
              ? 'Audio konnte nicht abgespielt werden. Bitte erneut versuchen oder ohne Ton ansehen.'
              : 'Audio could not be played. Please retry or watch silently.'
          );
          setStatus('paused');
        }}
        preload="auto"
      />

      <div className="mx-auto max-w-[1140px]">
        {/* Section Heading */}
        <div className="max-w-2xl mx-auto text-center mb-8 sm:mb-11">
          <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-2.5">
            {locale === 'de' ? 'Kurzfilm · Deutsch & Englisch' : 'Product Film · English & German'}
          </p>
          <h2
            className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.06]"
            style={{ fontSize: 'clamp(2rem, 4.1vw, 3.35rem)' }}
          >
            {locale === 'de'
              ? 'SalonOS in 60 Sekunden erleben.'
              : 'See SalonOS in 60 Seconds.'}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
            {locale === 'de'
              ? 'Mit flüssigen Kamerafahrten, sanften Übergängen und KI-Voiceover auf Deutsch und Englisch.'
              : 'Cinematic motion tour with smooth zoom transitions and AI voiceover in both English and German.'}
          </p>
        </div>

        {/* Cinema Frame */}
        <div
          ref={playerFrameRef}
          className={`relative rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#080D0B] border border-[#DFE8DF] dark:border-[#294438] shadow-[0_32px_80px_-24px_rgba(8,13,11,0.65)] ${
            isFullscreen ? 'flex flex-col justify-center rounded-none' : ''
          }`}
        >
          {/* 16:9 Stage */}
          <div className="relative w-full aspect-[16/9] min-h-[300px] sm:min-h-[420px] bg-[#080D0B] overflow-hidden">
            {/* Previous exiting scene for seamless cross-dissolve */}
            {prevScene && (
              <PromoVideoStage
                key={`exit-${prevScene.id}`}
                scene={prevScene}
                locale={locale}
                isPlaying={isVisualAnimating}
                isTransitioningOut
                onExploreDemo={onExploreDemo}
              />
            )}

            {/* Active scene */}
            <PromoVideoStage
              key={`active-${activeScene.id}-${status === 'ended' ? 'end' : 'run'}`}
              scene={activeScene}
              locale={locale}
              isPlaying={isVisualAnimating}
              onExploreDemo={onExploreDemo}
            />

            {/* Top subtle film chrome */}
            <div className="pointer-events-none absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gradient-to-b from-black/45 to-transparent">
              <div className="inline-flex items-center gap-2 text-[11px] font-medium text-white/90">
                <span className="w-2 h-2 rounded-full bg-[#20D995] shadow-[0_0_8px_#20D995]" />
                <span>
                  SalonOS · {String(sceneIndex + 1).padStart(2, '0')} / {String(PROMO_SCENES.length).padStart(2, '0')}
                </span>
                <span className="hidden sm:inline text-white/60">
                  — {activeScene.chapter[locale]}
                </span>
              </div>

              <div className="pointer-events-auto inline-flex items-center p-0.5 rounded-xl bg-black/35 backdrop-blur-md border border-white/15">
                {(['de', 'en'] as Locale[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleVoiceLocaleChange(code)}
                    className={`px-2.5 py-1 rounded-[9px] text-[11px] font-semibold transition-colors cursor-pointer ${
                      voiceLocale === code
                        ? 'bg-[#FFB020] text-[#080D0B]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {code === 'de'
                      ? locale === 'de'
                        ? 'DE Stimme'
                        : 'DE Voice'
                      : locale === 'de'
                      ? 'EN Stimme'
                      : 'EN Voice'}
                  </button>
                ))}
              </div>
            </div>

            {/* Full Video Export Progress Overlay */}
            {isExportingVideo && exportProgress && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/68 backdrop-blur-md px-6">
                <div className="w-full max-w-md rounded-2xl bg-[#101B16]/95 border border-[#294438] p-6 text-center text-[#F4F7F3] shadow-2xl">
                  <div className="mx-auto w-11 h-11 rounded-full bg-[#FFB020]/15 border border-[#FFB020]/30 flex items-center justify-center mb-3.5">
                    <Film className="w-5 h-5 text-[#FFB020]" />
                  </div>
                  <p className="text-sm font-semibold">
                    {locale === 'de'
                      ? `Promo-Video wird erstellt (${voiceLocale.toUpperCase()})`
                      : `Rendering Promo Video (${voiceLocale.toUpperCase()})`}
                  </p>
                  <p className="mt-1 text-xs text-[#9BAFA2] truncate">
                    {exportProgress.sceneLabel}
                  </p>

                  <div className="mt-4 h-2 w-full rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#20D995] via-[#B7FF4A] to-[#FFB020] transition-[width] duration-200"
                      style={{ width: `${exportProgress.percent}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono-num text-[#9BAFA2]">
                    <span>
                      {locale === 'de'
                        ? '720p HD · Bild + Voiceover'
                        : '720p HD · Video + Voiceover'}
                    </span>
                    <span>{exportProgress.percent}%</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCancelExport}
                    className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{locale === 'de' ? 'Abbrechen' : 'Cancel'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Idle Poster Play Overlay */}
            {status === 'idle' && !isExportingVideo && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/15 backdrop-blur-[1px]">
                <button
                  type="button"
                  onClick={handlePlayToggle}
                  aria-label={locale === 'de' ? 'Promo-Video abspielen' : 'Play promo video'}
                  className="group inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full btn-amber-glow border border-[#FFE099]/60 transition-transform duration-300 hover:scale-105 cursor-pointer"
                >
                  <Play className="w-8 h-8 sm:w-9 sm:h-9 ml-1 fill-[#080D0B] text-[#080D0B] transition-transform duration-300 group-hover:scale-110" />
                </button>
                <span className="mt-4 px-4 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-xs font-medium text-white">
                  {locale === 'de'
                    ? `Film mit KI-Voiceover starten (${voiceLocale.toUpperCase()})`
                    : `Play film with AI voiceover (${voiceLocale.toUpperCase()})`}
                </span>
              </div>
            )}

            {/* Audio loading indicator */}
            {isLoadingAudio && status === 'playing' && (
              <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-xs text-white">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FFB020]" />
                <span>
                  {locale === 'de'
                    ? 'KI-Stimme wird vorbereitet …'
                    : 'Preparing AI voiceover …'}
                </span>
              </div>
            )}

            {/* Error Notice */}
            {audioError && (
              <div className="absolute inset-x-4 sm:inset-x-12 bottom-16 z-30 rounded-2xl bg-[#101B16]/95 border border-[#FFB020]/35 backdrop-blur-xl px-4 py-3 text-[#F4F7F3] shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-[#FFB020] shrink-0 mt-0.5" />
                  <span>{audioError}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleRetryAudio}
                    className="px-3 py-1.5 rounded-lg btn-amber-glow text-xs font-semibold cursor-pointer"
                  >
                    {locale === 'de' ? 'Erneut' : 'Retry'}
                  </button>
                  <button
                    type="button"
                    onClick={handleWatchSilently}
                    className="px-3 py-1.5 rounded-lg bg-white/12 text-white text-xs font-medium hover:bg-white/20 cursor-pointer"
                  >
                    {locale === 'de' ? 'Ohne Ton ansehen' : 'Watch silently'}
                  </button>
                </div>
              </div>
            )}

            {/* Cinema Subtitle / Caption Overlay */}
            {showCaptions && status !== 'idle' && !audioError && (
              <div className="pointer-events-none absolute inset-x-4 sm:inset-x-10 bottom-4 sm:bottom-5 z-20 flex justify-center">
                <p className="max-w-3xl text-center px-4 py-2 rounded-xl bg-[#080D0B]/75 backdrop-blur-md text-[12px] sm:text-sm text-[#F4F7F3] leading-snug border border-[#294438] shadow-lg">
                  {activeScene.narration[voiceLocale]}
                </p>
              </div>
            )}
          </div>

          {/* Player Control Bar */}
          <div className="bg-[#101B16] border-t border-[#294438] px-4 sm:px-6 pt-3 pb-4 text-[#F4F7F3]">
            {/* Segmented Chapter Progress Bar */}
            <div className="flex items-center gap-1.5 mb-3">
              {PROMO_SCENES.map((scene, idx) => {
                const widthPct =
                  idx < sceneIndex ? 100 : idx === sceneIndex ? Math.round(progress * 100) : 0;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleJumpScene(idx)}
                    title={scene.chapter[locale]}
                    aria-label={`${idx + 1}. ${scene.chapter[locale]}`}
                    className="group relative flex-1 h-2 flex items-center cursor-pointer"
                  >
                    <span className="w-full h-1 group-hover:h-1.5 transition-all rounded-full bg-[#294438] overflow-hidden block">
                      <span
                        className="h-full block rounded-full bg-gradient-to-r from-[#20D995] via-[#B7FF4A] to-[#FFB020] transition-[width] duration-150"
                        style={{ width: `${widthPct}%` }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Left transport controls */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => handleJumpScene(sceneIndex - 1)}
                  disabled={sceneIndex === 0}
                  aria-label={locale === 'de' ? 'Vorherige Szene' : 'Previous scene'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handlePlayToggle}
                  aria-label={
                    status === 'playing'
                      ? locale === 'de'
                        ? 'Pausieren'
                        : 'Pause'
                      : locale === 'de'
                        ? 'Abspielen'
                        : 'Play'
                  }
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#FFB020] text-[#080D0B] hover:bg-[#FFC14D] transition-colors cursor-pointer"
                >
                  {status === 'playing' ? (
                    <Pause className="w-4 h-4 fill-[#080D0B]" />
                  ) : status === 'ended' ? (
                    <RotateCcw className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5 fill-[#080D0B]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleJumpScene(sceneIndex + 1)}
                  disabled={sceneIndex === PROMO_SCENES.length - 1}
                  aria-label={locale === 'de' ? 'Nächste Szene' : 'Next scene'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default"
                >
                  <SkipForward className="w-4 h-4" />
                </button>

                <span className="ml-1.5 text-[11px] font-mono-num text-[#9BAFA2] whitespace-nowrap">
                  {formatSeconds(progress * sceneDurationSec)} / {formatSeconds(sceneDurationSec)}
                </span>
              </div>

              {/* Center chapter hint on desktop */}
              <div className="hidden md:flex items-center gap-2 text-xs text-[#9BAFA2]">
                <span className="font-medium text-[#F4F7F3]">
                  {activeScene.chapter[locale]}
                </span>
                <span className="text-white/30">·</span>
                <span className="text-[11px] text-[#9BAFA2]/80">
                  {silentMode
                    ? locale === 'de'
                      ? 'Stumm-Modus'
                      : 'Silent preview'
                    : PROMO_VOICE_LABEL[voiceLocale]}
                </span>
              </div>

              {/* Right utility controls */}
              <div className="flex items-center gap-1 sm:gap-1.5">
                {silentMode && (
                  <button
                    type="button"
                    onClick={handleRetryAudio}
                    className="px-2.5 py-1 rounded-lg bg-[#087D57]/75 hover:bg-[#20D995]/85 text-[11px] font-medium text-white cursor-pointer mr-1"
                  >
                    {locale === 'de' ? 'Voiceover an' : 'Enable voice'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReplay}
                  title={locale === 'de' ? 'Von vorn' : 'Replay'}
                  aria-label={locale === 'de' ? 'Von vorn' : 'Replay'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 text-[#9BAFA2] hover:text-[#F4F7F3] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowCaptions((prev) => !prev)}
                  title={locale === 'de' ? 'Untertitel' : 'Subtitles'}
                  aria-label={locale === 'de' ? 'Untertitel' : 'Subtitles'}
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
                    showCaptions ? 'bg-[#20D995]/20 text-[#20D995]' : 'text-[#9BAFA2] hover:bg-white/10'
                  }`}
                >
                  <Subtitles className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  title={
                    isMuted
                      ? locale === 'de'
                        ? 'Ton einschalten'
                        : 'Unmute'
                      : locale === 'de'
                      ? 'Stummschalten'
                      : 'Mute'
                  }
                  aria-label={
                    isMuted
                      ? locale === 'de'
                        ? 'Ton einschalten'
                        : 'Unmute'
                      : locale === 'de'
                      ? 'Stummschalten'
                      : 'Mute'
                  }
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 text-[#9BAFA2] hover:text-[#F4F7F3] cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadFullVideo}
                  disabled={isExportingVideo || isExporting}
                  title={
                    locale === 'de'
                      ? 'Komplettes Promo-Video mit KI-Voiceover herunterladen'
                      : 'Download complete promo video with AI voiceover'
                  }
                  className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-[#FFB020] hover:bg-[#FFC14D] text-[11px] font-semibold text-[#080D0B] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isExportingVideo ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Film className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {isExportingVideo
                      ? `${exportProgress?.percent ?? 0}%`
                      : `Video (${voiceLocale.toUpperCase()})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadVoiceover}
                  disabled={isExporting || isExportingVideo}
                  title={
                    locale === 'de'
                      ? 'Nur Voiceover-Audio herunterladen (.wav)'
                      : 'Download voiceover audio only (.wav)'
                  }
                  aria-label={
                    locale === 'de'
                      ? 'Nur Voiceover-Audio herunterladen'
                      : 'Download voiceover audio only'
                  }
                  className="inline-flex items-center gap-1 px-2 h-8 rounded-lg bg-white/10 hover:bg-white/18 text-[11px] font-medium text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isExporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden md:inline">WAV</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  title={
                    isFullscreen
                      ? locale === 'de'
                        ? 'Vollbild beenden'
                        : 'Exit fullscreen'
                      : locale === 'de'
                      ? 'Vollbild'
                      : 'Fullscreen'
                  }
                  aria-label={
                    isFullscreen
                      ? locale === 'de'
                        ? 'Vollbild beenden'
                        : 'Exit fullscreen'
                      : locale === 'de'
                      ? 'Vollbild'
                      : 'Fullscreen'
                  }
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 text-[#9BAFA2] hover:text-[#F4F7F3] cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scene Chapter Pills Below Player */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {PROMO_SCENES.map((scene, idx) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => handleJumpScene(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                idx === sceneIndex
                  ? 'btn-amber-glow font-semibold'
                  : 'salon-glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:border-[#20D995]/40 hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
              }`}
            >
              <span className="font-mono-num opacity-75 mr-1.5">
                {String(idx + 1).padStart(2, '0')}
              </span>
              {scene.chapter[locale]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
