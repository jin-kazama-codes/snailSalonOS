import { Locale } from '../../config/salonosConfig';

export type PromoCameraMotion =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left-zoom'
  | 'pan-right-zoom';

export type PromoSceneId =
  | 'intro'
  | 'operations'
  | 'booking'
  | 'agents'
  | 'growth'
  | 'packages'
  | 'outro';

export interface PromoScene {
  id: PromoSceneId;
  chapter: Record<Locale, string>;
  kicker: Record<Locale, string>;
  headline: Record<Locale, string>;
  subline: Record<Locale, string>;
  narration: Record<Locale, string>;
  cameraMotion: PromoCameraMotion;
  /** Used when playing silently or estimating duration before audio loads */
  fallbackDurationMs: number;
}

export const PROMO_SCENES: PromoScene[] = [
  {
    id: 'intro',
    chapter: { de: 'Einführung', en: 'Intro' },
    kicker: { de: 'Das KI-Betriebssystem', en: 'The AI Operating System' },
    headline: {
      de: 'SalonOS',
      en: 'SalonOS',
    },
    subline: {
      de: 'Ihr Salon. Ihr Geschäft. Angetrieben von KI.',
      en: 'Your Salon. Your Business. Powered by AI.',
    },
    narration: {
      de: 'Entdecken Sie SalonOS. Das ruhige, intelligente Betriebssystem für moderne Friseursalons, Kosmetikstudios und Wellness-Oasen.',
      en: 'Meet SalonOS. The calm, intelligent operating system crafted for modern hair salons, beauty studios, and wellness sanctuaries.',
    },
    cameraMotion: 'zoom-in',
    fallbackDurationMs: 7500,
  },
  {
    id: 'operations',
    chapter: { de: 'Salon-Alltag', en: 'Operations' },
    kicker: { de: '01 · Zentrale Steuerung', en: '01 · Central Control' },
    headline: {
      de: 'Buchungen, Team & Stühle im Einklang.',
      en: 'Bookings, team & seats in harmony.',
    },
    subline: {
      de: 'Kalender, Kanban-Board, Kundenkarten und Cashflow in einer ruhigen Oberfläche.',
      en: 'Calendar, Kanban board, client profiles, and cashflow in one serene workspace.',
    },
    narration: {
      de: 'Steuern Sie Buchungen, Team-Kalender, Arbeitsplätze und den täglichen Cashflow an einem übersichtlichen Ort – gemacht für entspannte Salontage.',
      en: 'Manage bookings, team schedules, seats, and daily cashflow in one crystal-clear workspace—built for effortless salon days.',
    },
    cameraMotion: 'zoom-out',
    fallbackDurationMs: 8500,
  },
  {
    id: 'booking',
    chapter: { de: 'Website & Buchung', en: 'Website' },
    kicker: { de: '02 · Digitale Präsenz', en: '02 · Digital Storefront' },
    headline: {
      de: 'Ihre Website. 24/7 Online-Buchung.',
      en: 'Your website. 24/7 online booking.',
    },
    subline: {
      de: 'Services, Aktionscodes, Erinnerungen per WhatsApp & schneller Checkout.',
      en: 'Services, promo codes, WhatsApp reminders, and seamless checkout.',
    },
    narration: {
      de: 'Verwandeln Sie Besucher in Stammgäste – mit Ihrer eigenen Salon-Website, Online-Buchung rund um die Uhr und schneller Bezahlung.',
      en: 'Turn visitors into regulars with your bespoke salon website, twenty-four-seven online booking, and instant checkout.',
    },
    cameraMotion: 'pan-right-zoom',
    fallbackDurationMs: 8000,
  },
  {
    id: 'agents',
    chapter: { de: '7 KI-Agenten', en: 'AI Agents' },
    kicker: { de: '03 · Ihr KI-Team', en: '03 · Your AI Team' },
    headline: {
      de: 'Sieben Spezialisten arbeiten für Sie.',
      en: 'Seven specialists working quietly.',
    },
    subline: {
      de: 'Erinnerungen, WhatsApp-Follow-ups, Google Calendar, Planung, Blog & SEO.',
      en: 'Reminders, WhatsApp follow-ups, Google Calendar, planning, blog & SEO.',
    },
    narration: {
      de: 'Sieben spezialisierte KI-Agenten arbeiten leise im Hintergrund: Sie senden Erinnerungen, pflegen WhatsApp-Follow-ups, synchronisieren Kalender und beantworten Fragen.',
      en: 'Seven specialized AI agents work quietly behind the scenes—sending reminders, following up on WhatsApp, syncing calendars, and answering questions.',
    },
    cameraMotion: 'zoom-in',
    fallbackDurationMs: 9500,
  },
  {
    id: 'growth',
    chapter: { de: 'Wachstum & SEO', en: 'Growth' },
    kicker: { de: '04 · Sichtbarkeit', en: '04 · Discoverability' },
    headline: {
      de: 'Gefunden werden auf Google & in KI-Suche.',
      en: 'Found on Google & AI search.',
    },
    subline: {
      de: 'Automatische Fachartikel, Google Unternehmensprofil und Answer Engine Optimization.',
      en: 'Automated journal articles, Google Business Profile, and Answer Engine Optimization.',
    },
    narration: {
      de: 'Bleiben Sie mühelos auffindbar – mit automatisierten Fachartikeln, starker Google-Maps-Präsenz und Sichtbarkeit für die KI-Suche.',
      en: 'Stay effortlessly discoverable with automated salon articles, Google Maps optimization, and visibility designed for AI search.',
    },
    cameraMotion: 'pan-left-zoom',
    fallbackDurationMs: 8500,
  },
  {
    id: 'packages',
    chapter: { de: 'Pakete', en: 'Packages' },
    kicker: { de: '05 · Einmalpreise', en: '05 · One-Time Fees' },
    headline: {
      de: 'Drei klare Pakete. Keine Abo-Falle.',
      en: 'Three clear packages. No lock-in.',
    },
    subline: {
      de: 'Starter €5.490 · Growth €8.990 · Professional €10.990 — Deutsch & Englisch.',
      en: 'Starter €5,490 · Growth €8,990 · Professional €10,990 — German & English.',
    },
    narration: {
      de: 'Wählen Sie aus drei transparenten Einmal-Paketen – Starter, Growth oder Professional – durchgehend auf Deutsch und Englisch.',
      en: 'Choose from three transparent one-time packages—Starter, Growth, or Professional—in both English and German, with no forced lock-in.',
    },
    cameraMotion: 'zoom-out',
    fallbackDurationMs: 8000,
  },
  {
    id: 'outro',
    chapter: { de: 'Demo', en: 'Demo' },
    kicker: { de: 'Bereit für den nächsten Schritt', en: 'Ready to experience it' },
    headline: {
      de: 'SalonOS live erleben.',
      en: 'Experience SalonOS live.',
    },
    subline: {
      de: 'Öffnen Sie die interaktive Demo – inklusive CRM, Website & KI-Assistent.',
      en: 'Launch the interactive demo—including CRM, salon website & AI assistant.',
    },
    narration: {
      de: 'Ihr Salon. Ihr Geschäft. Angetrieben von KI. Entdecken Sie noch heute die interaktive SalonOS-Demo.',
      en: 'Your salon. Your business. Powered by AI. Explore the interactive SalonOS demo today.',
    },
    cameraMotion: 'zoom-out',
    fallbackDurationMs: 7000,
  },
];

export const PROMO_VOICE_LABEL: Record<Locale, string> = {
  de: 'Deutsch · Kore',
  en: 'English · Zephyr',
};

/**
 * Decodes a base64 WAV string to raw bytes.
 */
export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Stitches multiple standard 16-bit PCM WAV buffers (same sample rate/channels)
 * with a gentle silence gap between scenes so users can download the full voiceover.
 */
export function concatenateWavBuffers(
  wavList: Uint8Array[],
  gapMs = 380
): Blob | null {
  if (wavList.length === 0) return null;
  if (wavList.length === 1) {
    return new Blob([wavList[0] as BlobPart], { type: 'audio/wav' });
  }

  const first = wavList[0];
  if (first.length < 44) return new Blob([first as BlobPart], { type: 'audio/wav' });

  const view0 = new DataView(first.buffer, first.byteOffset, first.byteLength);
  const numChannels = view0.getUint16(22, true);
  const sampleRate = view0.getUint32(24, true);
  const bitsPerSample = view0.getUint16(34, true);
  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const gapFrames = Math.round((sampleRate * gapMs) / 1000);
  const gapBytes = gapFrames * blockAlign;

  const extractPcm = (buf: Uint8Array): Uint8Array => {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let offset = 12;
    while (offset + 8 <= buf.length) {
      const id = String.fromCharCode(
        buf[offset],
        buf[offset + 1],
        buf[offset + 2],
        buf[offset + 3]
      );
      const size = dv.getUint32(offset + 4, true);
      if (id === 'data') {
        return buf.subarray(offset + 8, Math.min(buf.length, offset + 8 + size));
      }
      offset += 8 + size + (size % 2);
    }
    return buf.subarray(Math.min(44, buf.length));
  };

  const pcmChunks = wavList.map(extractPcm);
  const totalDataSize =
    pcmChunks.reduce((sum, chunk) => sum + chunk.length, 0) +
    gapBytes * (pcmChunks.length - 1);

  const out = new Uint8Array(44 + totalDataSize);
  const dv = new DataView(out.buffer);
  const writeStr = (pos: number, s: string) => {
    for (let i = 0; i < s.length; i += 1) {
      out[pos + i] = s.charCodeAt(i);
    }
  };

  writeStr(0, 'RIFF');
  dv.setUint32(4, 36 + totalDataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true); // PCM
  dv.setUint16(22, numChannels, true);
  dv.setUint32(24, sampleRate, true);
  dv.setUint32(28, byteRate, true);
  dv.setUint16(32, blockAlign, true);
  dv.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  dv.setUint32(40, totalDataSize, true);

  let cursor = 44;
  pcmChunks.forEach((chunk, index) => {
    out.set(chunk, cursor);
    cursor += chunk.length;
    if (index < pcmChunks.length - 1) {
      cursor += gapBytes; // already zero-filled silence
    }
  });

  return new Blob([out], { type: 'audio/wav' });
}
