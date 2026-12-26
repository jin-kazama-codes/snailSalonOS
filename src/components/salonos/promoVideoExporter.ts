import {
  AI_AGENTS,
  formatEur,
  Locale,
  PACKAGES,
  SALONOS_ASSETS,
} from '../../config/salonosConfig';
import { PROMO_SCENES, PromoScene } from './promoVideoScenes';

export interface ExportProgress {
  phase: 'preparing' | 'rendering' | 'finalizing';
  percent: number; // 0..100
  sceneIndex: number;
  sceneLabel: string;
}

export interface ExportResult {
  blob: Blob;
  extension: 'mp4' | 'webm';
  mimeType: string;
}

interface TimelineEntry {
  scene: PromoScene;
  buffer: AudioBuffer | null;
  startSec: number;
  durationSec: number; // audio length (or fallback)
  endSec: number; // includes trailing breath gap
}

const CANVAS_W = 1280;
const CANVAS_H = 720;
const TRANSITION_SEC = 0.72;
const GAP_SEC = 0.42;

function pickSupportedMimeType(): string {
  const candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  if (typeof MediaRecorder === 'undefined') return '';
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // ignore unsupported probe
    }
  }
  return '';
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  focusY = 0.5
) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function applyCameraTransform(
  ctx: CanvasRenderingContext2D,
  motion: PromoScene['cameraMotion'],
  progress: number
) {
  const p = easeInOutQuad(progress);
  let scale = 1;
  let tx = 0;
  let ty = 0;
  if (motion === 'zoom-in') {
    scale = 1.0 + 0.13 * p;
    tx = -CANVAS_W * 0.012 * p;
    ty = -CANVAS_H * 0.01 * p;
  } else if (motion === 'zoom-out') {
    scale = 1.14 - 0.14 * p;
    tx = CANVAS_W * 0.01 * (1 - p);
    ty = -CANVAS_H * 0.008 * (1 - p);
  } else if (motion === 'pan-left-zoom') {
    scale = 1.08 + 0.07 * p;
    tx = CANVAS_W * (0.02 - 0.045 * p);
    ty = -CANVAS_H * 0.008 * p;
  } else {
    scale = 1.08 + 0.07 * p;
    tx = CANVAS_W * (-0.02 + 0.044 * p);
    ty = CANVAS_H * (-0.006 + 0.01 * p);
  }

  ctx.translate(CANVAS_W / 2 + tx, CANVAS_H / 2 + ty);
  ctx.scale(scale, scale);
  ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  focusY = 0.2
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    drawCoverImage(ctx, img, x, y, w, h, focusY);
  } else {
    ctx.fillStyle = '#3c343d';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function drawGradientRect(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: Array<[number, string]>
) {
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function drawSceneOnCanvas(
  ctx: CanvasRenderingContext2D,
  scene: PromoScene,
  sceneIdx: number,
  locale: Locale,
  localTimeSec: number,
  sceneTotalSec: number,
  images: Record<string, HTMLImageElement | undefined>,
  alpha: number,
  exitScale: number,
  showCaptions: boolean
) {
  const progress = Math.max(0, Math.min(1, localTimeSec / Math.max(0.5, sceneTotalSec)));
  const enterT = easeOutCubic(Math.min(1, localTimeSec / 0.72));

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  if (exitScale !== 1) {
    ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
    ctx.scale(exitScale, exitScale);
    ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);
  }

  // 1. Background with Ken Burns motion
  ctx.save();
  applyCameraTransform(ctx, scene.cameraMotion, progress);
  if (scene.id === 'intro' || scene.id === 'outro') {
    ctx.fillStyle = '#080D0B';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawCoverImage(ctx, images[SALONOS_ASSETS.ctaSanctuary], 0, 0, CANVAS_W, CANVAS_H, 0.5);
  } else if (scene.id === 'operations') {
    drawGradientRect(ctx, 0, 0, CANVAS_W, CANVAS_H, [
      [0, '#231d24'],
      [0.5, '#0D1512'],
      [1, '#2a231c'],
    ]);
    ctx.save();
    ctx.globalAlpha = alpha * 0.22;
    drawCoverImage(ctx, images[SALONOS_ASSETS.salonHeroVertical], 0, 0, CANVAS_W, CANVAS_H, 0.4);
    ctx.restore();
  } else if (scene.id === 'booking') {
    ctx.fillStyle = '#1a1615';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.save();
    ctx.globalAlpha = alpha * 0.78;
    drawCoverImage(ctx, images[SALONOS_ASSETS.serviceBalayage], 0, 0, CANVAS_W, CANVAS_H, 0.22);
    ctx.restore();
  } else if (scene.id === 'agents') {
    drawGradientRect(ctx, 0, 0, CANVAS_W, CANVAS_H, [
      [0, '#1d1824'],
      [0.52, '#281f2e'],
      [1, '#1e1916'],
    ]);
  } else if (scene.id === 'growth') {
    ctx.fillStyle = '#181513';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.save();
    ctx.globalAlpha = alpha * 0.36;
    drawCoverImage(ctx, images[SALONOS_ASSETS.serviceSpa], 0, 0, CANVAS_W, CANVAS_H, 0.5);
    ctx.restore();
  } else if (scene.id === 'packages') {
    drawGradientRect(ctx, 0, 0, CANVAS_W, CANVAS_H, [
      [0, '#f5efe6'],
      [0.5, '#eee7f2'],
      [1, '#f2e5d2'],
    ]);
  }
  ctx.restore();

  // 2. Scrim overlay
  if (scene.id !== 'packages') {
    drawGradientRect(ctx, 0, CANVAS_H, 0, 0, [
      [0, 'rgba(18, 14, 13, 0.84)'],
      [0.48, 'rgba(22, 18, 17, 0.48)'],
      [1, 'rgba(22, 18, 17, 0.36)'],
    ]);
    const glow = ctx.createRadialGradient(
      CANVAS_W / 2,
      0,
      40,
      CANVAS_W / 2,
      0,
      CANVAS_W * 0.65
    );
    glow.addColorStop(0, 'rgba(235, 213, 182, 0.16)');
    glow.addColorStop(1, 'rgba(235, 213, 182, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  } else {
    const glowA = ctx.createRadialGradient(960, 180, 20, 960, 180, 520);
    glowA.addColorStop(0, 'rgba(169, 134, 86, 0.2)');
    glowA.addColorStop(1, 'rgba(169, 134, 86, 0)');
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const glowB = ctx.createRadialGradient(200, 580, 20, 200, 580, 520);
    glowB.addColorStop(0, 'rgba(102, 83, 120, 0.18)');
    glowB.addColorStop(1, 'rgba(102, 83, 120, 0)');
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // 3. Foreground choreography
  const liftY = (1 - enterT) * 26;
  const fgScale = 0.975 + 0.025 * enterT;
  ctx.save();
  ctx.globalAlpha = alpha * Math.min(1, enterT * 1.15);
  ctx.translate(CANVAS_W / 2, CANVAS_H / 2 + liftY);
  ctx.scale(fgScale, fgScale);
  ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);

  if (scene.id === 'intro') {
    // Badge pill
    ctx.font = '600 13px "DM Sans", sans-serif';
    const kicker = scene.kicker[locale].toUpperCase();
    const kw = ctx.measureText(kicker).width + 44;
    const kx = (CANVAS_W - kw) / 2;
    roundRectPath(ctx, kx, 224, kw, 34, 17);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#efe2cd';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kicker, CANVAS_W / 2, 241);

    // Big serif wordmark
    ctx.font = '600 116px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.38)';
    ctx.shadowBlur = 28;
    ctx.fillText(scene.headline[locale], CANVAS_W / 2, 338);
    ctx.shadowBlur = 0;

    // Italic tagline
    ctx.font = 'italic 500 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#f3e5cf';
    ctx.fillText(`“${scene.subline[locale]}”`, CANVAS_W / 2, 412);

    // Gold hairline divider
    const lineGrad = ctx.createLinearGradient(CANVAS_W / 2 - 70, 0, CANVAS_W / 2 + 70, 0);
    lineGrad.addColorStop(0, 'rgba(217,188,140,0)');
    lineGrad.addColorStop(0.5, 'rgba(217,188,140,0.95)');
    lineGrad.addColorStop(1, 'rgba(217,188,140,0)');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(CANVAS_W / 2 - 70, 456, 140, 1.5);
  }

  if (scene.id === 'operations') {
    // Left copy
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FFB020';
    ctx.fillText(scene.kicker[locale].toUpperCase(), 88, 212);

    ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#FFFFFF';
    const hLines = wrapLines(ctx, scene.headline[locale], 420);
    hLines.forEach((l, i) => ctx.fillText(l, 88, 246 + i * 58));

    ctx.font = '400 18px "Inter", sans-serif';
    ctx.fillStyle = '#9BAFA2';
    const sLines = wrapLines(ctx, scene.subline[locale], 410);
    sLines.forEach((l, i) => ctx.fillText(l, 88, 256 + hLines.length * 58 + i * 26));

    // Right Dashboard Card
    const cardFloat = Math.sin(localTimeSec * 1.4) * 5;
    const cx = 560;
    const cy = 165 + cardFloat;
    const cw = 632;
    const ch = 365;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 40;
    roundRectPath(ctx, cx, cy, cw, ch, 26);
    ctx.fillStyle = 'rgba(252,250,247,0.96)';
    ctx.fill();
    ctx.restore();
    roundRectPath(ctx, cx, cy, cw, ch, 26);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Header bar
    ctx.font = '600 15px "DM Sans", sans-serif';
    ctx.fillStyle = '#17251D';
    ctx.fillText(
      locale === 'de' ? 'Tagesplan · Live' : 'Daily Floor · Live',
      cx + 28,
      cy + 26
    );
    ctx.textAlign = 'right';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#718078';
    ctx.fillText(
      locale === 'de' ? '86% Auslastung' : '86% Occupancy',
      cx + cw - 28,
      cy + 28
    );
    ctx.fillStyle = 'rgba(94,81,70,0.12)';
    ctx.fillRect(cx + 28, cy + 56, cw - 56, 1);

    // 3 KPI tiles
    const kpis = [
      {
        bg: '#F1F6EE',
        label: locale === 'de' ? 'Umsatz heute' : 'Today',
        val: formatEur(2480, locale),
        sub: '+19%',
        subColor: '#087D57',
      },
      {
        bg: '#E6F7F0',
        label: locale === 'de' ? 'Termine' : 'Bookings',
        val: '14',
        sub: locale === 'de' ? 'Bestätigt' : 'Confirmed',
        subColor: '#087D57',
      },
      {
        bg: '#FFF6E0',
        label: locale === 'de' ? 'Stühle aktiv' : 'Active seats',
        val: '5 / 6',
        sub: locale === 'de' ? '1 frei' : '1 open',
        subColor: '#8a6a3e',
      },
    ];
    kpis.forEach((k, i) => {
      const kx = cx + 28 + i * 196;
      const ky = cy + 78;
      roundRectPath(ctx, kx, ky, 184, 98, 16);
      ctx.fillStyle = k.bg;
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.font = '500 12px "DM Sans", sans-serif';
      ctx.fillStyle = '#718078';
      ctx.fillText(k.label, kx + 16, ky + 16);
      ctx.font = '600 28px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#17251D';
      ctx.fillText(k.val, kx + 16, ky + 38);
      ctx.font = '500 12px "DM Sans", sans-serif';
      ctx.fillStyle = k.subColor;
      ctx.fillText(k.sub, kx + 16, ky + 74);
    });

    // Animated lane bars
    const lanes = [
      {
        name: 'Marie K.',
        slot: 'Balayage · 10:00',
        target: 0.72,
        bg: '#E6F7F0',
        fg: '#433353',
      },
      {
        name: 'Jonas W.',
        slot: locale === 'de' ? 'Schnitt & Styling · 12:30' : 'Cut & Style · 12:30',
        target: 0.58,
        bg: '#E6F6F5',
        fg: '#6a3a44',
      },
      {
        name: 'Sofie L.',
        slot: locale === 'de' ? 'Gesichtspflege · 15:00' : 'Facial Spa · 15:00',
        target: 0.78,
        bg: '#E6F7F0',
        fg: '#334d3e',
      },
    ];
    const barEase = easeOutCubic(Math.min(1, localTimeSec / 1.5));
    lanes.forEach((lane, i) => {
      const ly = cy + 206 + i * 48;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '600 13px "DM Sans", sans-serif';
      ctx.fillStyle = '#4A5A51';
      ctx.fillText(lane.name, cx + 28, ly + 17);

      const trackX = cx + 118;
      const trackW = cw - 146;
      roundRectPath(ctx, trackX, ly, trackW, 34, 10);
      ctx.fillStyle = '#EAF0E6';
      ctx.fill();

      const fillW = Math.max(90, trackW * lane.target * barEase);
      roundRectPath(ctx, trackX + 3, ly + 3, fillW - 6, 28, 8);
      ctx.fillStyle = lane.bg;
      ctx.fill();

      ctx.font = '500 12px "DM Sans", sans-serif';
      ctx.fillStyle = lane.fg;
      ctx.fillText(lane.slot, trackX + 16, ly + 17);
    });
  }

  if (scene.id === 'booking') {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FFB020';
    ctx.fillText(scene.kicker[locale].toUpperCase(), 88, 214);

    ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#ffffff';
    const hLines = wrapLines(ctx, scene.headline[locale], 500);
    hLines.forEach((l, i) => ctx.fillText(l, 88, 248 + i * 62));

    ctx.font = '400 19px "DM Sans", sans-serif';
    ctx.fillStyle = '#f0e7db';
    const sLines = wrapLines(ctx, scene.subline[locale], 470);
    sLines.forEach((l, i) => ctx.fillText(l, 88, 260 + hLines.length * 62 + i * 28));

    // Booking card on right
    const cardFloat = Math.sin(localTimeSec * 1.5) * 6;
    const cx = 770;
    const cy = 185 + cardFloat;
    const cw = 408;
    const ch = 310;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 44;
    roundRectPath(ctx, cx, cy, cw, ch, 26);
    ctx.fillStyle = 'rgba(252,250,247,0.96)';
    ctx.fill();
    ctx.restore();

    drawRoundedImage(
      ctx,
      images[SALONOS_ASSETS.serviceHair],
      cx + 26,
      cy + 28,
      72,
      72,
      16,
      0.18
    );

    ctx.font = '600 11px "DM Sans", sans-serif';
    ctx.fillStyle = '#087D57';
    ctx.fillText(
      locale === 'de' ? 'ONLINE-BUCHUNG' : 'ONLINE BOOKING',
      cx + 114,
      cy + 34
    );
    ctx.font = '600 20px "DM Sans", sans-serif';
    ctx.fillStyle = '#17251D';
    ctx.fillText(locale === 'de' ? 'Balayage & Glossing' : 'Balayage & Gloss', cx + 114, cy + 54);
    ctx.font = '500 14px "DM Sans", sans-serif';
    ctx.fillStyle = '#718078';
    ctx.fillText(`${locale === 'de' ? '150 Min.' : '150 min'} · ${formatEur(185, locale)}`, cx + 114, cy + 80);

    // Promo row
    roundRectPath(ctx, cx + 26, cy + 124, cw - 52, 48, 14);
    ctx.fillStyle = '#E6F7F0';
    ctx.fill();
    ctx.strokeStyle = 'rgba(102,83,120,0.22)';
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#553f69';
    ctx.fillText('LUMIERE15', cx + 44, cy + 148);
    ctx.textAlign = 'right';
    ctx.font = '600 14px "DM Sans", sans-serif';
    ctx.fillStyle = '#087D57';
    ctx.fillText('−15%', cx + cw - 44, cy + 148);

    // Reminder + Total
    ctx.textAlign = 'left';
    ctx.font = '500 14px "DM Sans", sans-serif';
    ctx.fillStyle = '#4A5A51';
    ctx.fillText(
      locale === 'de' ? '✓  WhatsApp-Erinnerung' : '✓  WhatsApp reminder',
      cx + 28,
      cy + 202
    );
    ctx.textAlign = 'right';
    ctx.font = '600 18px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#17251D';
    ctx.fillText(formatEur(157, locale), cx + cw - 28, cy + 202);

    // CTA button
    roundRectPath(ctx, cx + 26, cy + 234, cw - 52, 50, 14);
    ctx.fillStyle = '#17251D';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '600 14px "DM Sans", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(
      locale === 'de' ? 'Termin & Zahlung bestätigt' : 'Booking & Payment Confirmed',
      cx + cw / 2,
      cy + 259
    );
  }

  if (scene.id === 'agents') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FFB020';
    ctx.fillText(scene.kicker[locale].toUpperCase(), CANVAS_W / 2, 168);

    ctx.font = '600 56px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(scene.headline[locale], CANVAS_W / 2, 202);

    const cardSize = 114;
    const gap = 36;
    const totalW = AI_AGENTS.length * cardSize + (AI_AGENTS.length - 1) * gap;
    const startX = (CANVAS_W - totalW) / 2;
    const baseY = 308;

    AI_AGENTS.forEach((agent, idx) => {
      const delay = idx * 0.14;
      const t = easeOutCubic(Math.max(0, Math.min(1, (localTimeSec - delay) / 0.58)));
      const x = startX + idx * (cardSize + gap);
      const y = baseY + (1 - t) * 28;

      ctx.save();
      ctx.globalAlpha = alpha * t;
      ctx.translate(x + cardSize / 2, y + cardSize / 2);
      const s = 0.86 + 0.14 * t;
      ctx.scale(s, s);
      ctx.translate(-(x + cardSize / 2), -(y + cardSize / 2));

      roundRectPath(ctx, x, y, cardSize, cardSize, 22);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      drawRoundedImage(
        ctx,
        images[agent.portrait],
        x + 7,
        y + 7,
        cardSize - 14,
        cardSize - 14,
        16,
        0.16
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.font = '600 16px "DM Sans", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(agent.firstName, x + cardSize / 2, y + cardSize + 14);

      ctx.font = '400 11.5px "DM Sans", sans-serif';
      ctx.fillStyle = '#d8cedf';
      const roleLines = wrapLines(ctx, agent.roleLabel[locale], cardSize + 18);
      roleLines.slice(0, 2).forEach((rl, ri) => {
        ctx.fillText(rl, x + cardSize / 2, y + cardSize + 36 + ri * 15);
      });
      ctx.restore();
    });
  }

  if (scene.id === 'growth') {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FFB020';
    ctx.fillText(scene.kicker[locale].toUpperCase(), 88, 212);

    ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#FFFFFF';
    const hLines = wrapLines(ctx, scene.headline[locale], 430);
    hLines.forEach((l, i) => ctx.fillText(l, 88, 246 + i * 58));

    ctx.font = '400 18px "DM Sans", sans-serif';
    ctx.fillStyle = '#e4dbd0';
    const sLines = wrapLines(ctx, scene.subline[locale], 420);
    sLines.forEach((l, i) => ctx.fillText(l, 88, 256 + hLines.length * 58 + i * 26));

    // Card 1: AI Blog
    const f1 = Math.sin(localTimeSec * 1.3) * 5;
    const c1x = 574;
    const c1y = 210 + f1;
    const cw = 294;
    const ch = 264;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = 36;
    roundRectPath(ctx, c1x, c1y, cw, ch, 24);
    ctx.fillStyle = 'rgba(252,250,247,0.96)';
    ctx.fill();
    ctx.restore();

    ctx.font = '600 12px "DM Sans", sans-serif';
    ctx.fillStyle = '#087D57';
    ctx.fillText(
      locale === 'de' ? 'KI-Blog · Veröffentlicht' : 'AI Blog · Published',
      c1x + 24,
      c1y + 26
    );
    ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#17251D';
    const blogLines = wrapLines(
      ctx,
      locale === 'de'
        ? 'Balayage im Frühling: Pflege für langanhaltenden Glanz'
        : 'Spring Balayage: Care Guide for Lasting Gloss',
      cw - 48
    );
    blogLines.forEach((bl, i) => ctx.fillText(bl, c1x + 24, c1y + 62 + i * 33));
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillStyle = '#087D57';
    ctx.fillText(
      locale === 'de' ? 'SEO & AEO optimiert' : 'SEO & AEO ready',
      c1x + 24,
      c1y + ch - 40
    );

    // Card 2: Google Maps
    const c2x = 892;
    const c2y = 210 - f1 * 0.8;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = 36;
    roundRectPath(ctx, c2x, c2y, cw, ch, 24);
    ctx.fillStyle = 'rgba(252,250,247,0.96)';
    ctx.fill();
    ctx.restore();

    ctx.font = '600 13px "DM Sans", sans-serif';
    ctx.fillStyle = '#4A5A51';
    ctx.fillText('Google Maps', c2x + 24, c2y + 26);
    ctx.textAlign = 'right';
    ctx.font = '600 18px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#c49a52';
    ctx.fillText(locale === 'de' ? '★ 4,9' : '★ 4.9', c2x + cw - 24, c2y + 22);

    ctx.textAlign = 'left';
    ctx.font = '400 16px "DM Sans", sans-serif';
    ctx.fillStyle = '#4A5A51';
    const gLines = wrapLines(
      ctx,
      locale === 'de'
        ? 'Optimiertes Unternehmensprofil mit direkten Buchungslinks.'
        : 'Optimized Business Profile with direct booking actions.',
      cw - 48
    );
    gLines.forEach((gl, i) => ctx.fillText(gl, c2x + 24, c2y + 76 + i * 24));

    ctx.fillStyle = 'rgba(94,81,70,0.14)';
    ctx.fillRect(c2x + 24, c2y + ch - 62, cw - 48, 1);
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillStyle = '#718078';
    ctx.fillText(
      locale === 'de' ? 'KI-Suche (AEO)' : 'AI Answers (AEO)',
      c2x + 24,
      c2y + ch - 44
    );
    ctx.textAlign = 'right';
    ctx.font = '600 13px "DM Sans", sans-serif';
    ctx.fillStyle = '#087D57';
    ctx.fillText(locale === 'de' ? 'Aktiv' : 'Active', c2x + cw - 24, c2y + ch - 44);
  }

  if (scene.id === 'packages') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#087D57';
    ctx.fillText(scene.kicker[locale].toUpperCase(), CANVAS_W / 2, 134);

    ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#17251D';
    ctx.fillText(scene.headline[locale], CANVAS_W / 2, 168);

    const cardW = 326;
    const gap = 30;
    const totalW = cardW * 3 + gap * 2;
    const sx = (CANVAS_W - totalW) / 2;

    PACKAGES.forEach((pkg, idx) => {
      const delay = idx * 0.1;
      const t = easeOutCubic(Math.max(0, Math.min(1, (localTimeSec - delay) / 0.55)));
      const x = sx + idx * (cardW + gap);
      const isPro = Boolean(pkg.highlighted);
      const h = isPro ? 300 : 272;
      const y = (isPro ? 256 : 270) + (1 - t) * 20;

      ctx.save();
      ctx.globalAlpha = alpha * t;
      ctx.shadowColor = isPro ? 'rgba(31,27,25,0.32)' : 'rgba(94,81,70,0.14)';
      ctx.shadowBlur = isPro ? 42 : 24;
      roundRectPath(ctx, x, y, cardW, h, 26);
      ctx.fillStyle = isPro ? '#17251D' : 'rgba(255,255,255,0.92)';
      ctx.fill();
      ctx.restore();

      roundRectPath(ctx, x, y, cardW, h, 26);
      ctx.strokeStyle = isPro ? 'rgba(217,188,140,0.55)' : 'rgba(94,81,70,0.16)';
      ctx.lineWidth = isPro ? 1.5 : 1;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '600 13px "DM Sans", sans-serif';
      ctx.fillStyle = isPro ? '#FFB020' : '#087D57';
      ctx.fillText(pkg.name.toUpperCase(), x + 28, y + 32);

      ctx.font = '600 44px "IBM Plex Mono", monospace';
      ctx.fillStyle = isPro ? '#FFFFFF' : '#17251D';
      ctx.fillText(formatEur(pkg.priceEur, locale), x + 28, y + 66);

      ctx.font = '400 16px "Inter", sans-serif';
      ctx.fillStyle = isPro ? '#9BAFA2' : '#4A5A51';
      const subLines = wrapLines(ctx, pkg.subtitle[locale], cardW - 56);
      subLines.slice(0, 3).forEach((sl, si) => {
        ctx.fillText(sl, x + 28, y + 132 + si * 24);
      });

      ctx.font = '600 13px "Inter", sans-serif';
      ctx.fillStyle = isPro ? '#B7FF4A' : '#718078';
      ctx.fillText(
        locale === 'de' ? 'Einmalige Implementierung' : 'One-time implementation',
        x + 28,
        y + h - 42
      );
    });
  }

  if (scene.id === 'outro') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FFB020';
    ctx.fillText(scene.kicker[locale].toUpperCase(), CANVAS_W / 2, 232);

    ctx.font = '600 84px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 24;
    ctx.fillText(scene.headline[locale], CANVAS_W / 2, 314);
    ctx.shadowBlur = 0;

    ctx.font = '400 22px "DM Sans", sans-serif';
    ctx.fillStyle = '#f0e5d5';
    ctx.fillText(scene.subline[locale], CANVAS_W / 2, 392);

    // White pill CTA visual
    roundRectPath(ctx, CANVAS_W / 2 - 116, 444, 232, 54, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.font = '600 16px "DM Sans", sans-serif';
    ctx.fillStyle = '#17251D';
    ctx.fillText(locale === 'de' ? 'Demo ansehen  →' : 'View Demo  →', CANVAS_W / 2, 471);
  }

  ctx.restore();

  // 4. Subtle top label
  ctx.save();
  ctx.globalAlpha = alpha * 0.9;
  ctx.fillStyle = scene.id === 'packages' ? '#4A5A51' : 'rgba(255,255,255,0.88)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '500 13px "DM Sans", sans-serif';
  ctx.fillText(
    `SalonOS · ${String(sceneIdx + 1).padStart(2, '0')} / ${String(
      PROMO_SCENES.length
    ).padStart(2, '0')} — ${scene.chapter[locale]}`,
    36,
    34
  );
  ctx.restore();

  // 5. Cinema Subtitle bar
  if (showCaptions) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '400 18px "DM Sans", sans-serif';
    const subLines = wrapLines(ctx, scene.narration[locale], 920);
    const boxH = subLines.length * 26 + 22;
    const widest = Math.max(...subLines.map((l) => ctx.measureText(l).width), 240);
    const boxW = Math.min(980, widest + 52);
    const bx = (CANVAS_W - boxW) / 2;
    const by = CANVAS_H - boxH - 28;
    roundRectPath(ctx, bx, by, boxW, boxH, 14);
    ctx.fillStyle = 'rgba(18, 15, 14, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    subLines.forEach((line, i) => {
      ctx.fillText(line, CANVAS_W / 2, by + 11 + i * 26);
    });
    ctx.restore();
  }

  ctx.restore();
}

export async function exportPromoVideo(params: {
  locale: Locale;
  showCaptions: boolean;
  includeAmbient: boolean;
  fetchSceneBytes: (scene: PromoScene, locale: Locale) => Promise<Uint8Array>;
  onProgress: (p: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<ExportResult> {
  const { locale, showCaptions, includeAmbient, fetchSceneBytes, onProgress, signal } =
    params;

  const mimeType = pickSupportedMimeType();
  if (!mimeType) {
    throw new Error(
      locale === 'de'
        ? 'Ihr Browser unterstützt den direkten Video-Export leider nicht.'
        : 'Your browser does not support in-browser video recording.'
    );
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  onProgress({
    phase: 'preparing',
    percent: 4,
    sceneIndex: 0,
    sceneLabel: locale === 'de' ? 'Bilder & Stimmen werden geladen …' : 'Loading visuals & voiceover …',
  });

  // Load images in parallel
  const imageUrls = Array.from(
    new Set([
      SALONOS_ASSETS.ctaSanctuary,
      SALONOS_ASSETS.salonHeroVertical,
      SALONOS_ASSETS.serviceBalayage,
      SALONOS_ASSETS.serviceHair,
      SALONOS_ASSETS.serviceSpa,
      ...AI_AGENTS.map((a) => a.portrait),
    ])
  );
  const loadedImages: Record<string, HTMLImageElement | undefined> = {};
  await Promise.all(
    imageUrls.map(async (url) => {
      const img = await loadImage(url);
      if (img) loadedImages[url] = img;
    })
  );

  if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');

  // Create Web Audio context for decoding & mixing
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioCtx = new AudioCtx();
  await audioCtx.resume().catch(() => {});

  const timeline: TimelineEntry[] = [];
  let cursorSec = 0;

  for (let i = 0; i < PROMO_SCENES.length; i += 1) {
    if (signal?.aborted) {
      audioCtx.close().catch(() => {});
      throw new DOMException('Cancelled', 'AbortError');
    }
    const scene = PROMO_SCENES[i];
    onProgress({
      phase: 'preparing',
      percent: Math.round(8 + (i / PROMO_SCENES.length) * 20),
      sceneIndex: i,
      sceneLabel:
        locale === 'de'
          ? `Voiceover ${i + 1}/${PROMO_SCENES.length}: ${scene.chapter.de}`
          : `Voiceover ${i + 1}/${PROMO_SCENES.length}: ${scene.chapter.en}`,
    });

    const bytes = await fetchSceneBytes(scene, locale);
    const copied = bytes.slice().buffer;
    const decoded = await audioCtx.decodeAudioData(copied);
    const durationSec = Math.max(2.5, decoded.duration);
    const gap = i < PROMO_SCENES.length - 1 ? GAP_SEC : 0.6;

    timeline.push({
      scene,
      buffer: decoded,
      startSec: cursorSec,
      durationSec,
      endSec: cursorSec + durationSec + gap,
    });
    cursorSec += durationSec + gap;
  }

  const totalDurationSec = cursorSec;

  // Prepare offscreen canvas & MediaRecorder
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    audioCtx.close().catch(() => {});
    throw new Error('Could not initialize video canvas.');
  }

  const videoStream = canvas.captureStream(30);
  const audioDest = audioCtx.createMediaStreamDestination();

  // Optional subtle ambient warm bed
  const ambientOscs: OscillatorNode[] = [];
  if (includeAmbient) {
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const ambGain = audioCtx.createGain();
    const startAt = audioCtx.currentTime + 0.12;
    ambGain.gain.setValueAtTime(0.0001, startAt);
    ambGain.gain.linearRampToValueAtTime(0.022, startAt + 1.2);
    ambGain.gain.setValueAtTime(0.022, startAt + Math.max(1.5, totalDurationSec - 1.5));
    ambGain.gain.linearRampToValueAtTime(0.0001, startAt + totalDurationSec);
    filter.connect(ambGain);
    ambGain.connect(audioDest);

    [130.81, 196.0, 246.94, 293.66].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = idx % 2 === 0 ? -4 : 4;
      const g = audioCtx.createGain();
      g.gain.value = idx === 0 ? 0.35 : 0.15;
      osc.connect(g);
      g.connect(filter);
      osc.start(startAt);
      osc.stop(startAt + totalDurationSec + 0.25);
      ambientOscs.push(osc);
    });
  }

  // Schedule all voiceover clips cleanly
  const recordStartAudioTime = audioCtx.currentTime + 0.12;
  const scheduledSources: AudioBufferSourceNode[] = [];
  for (const entry of timeline) {
    if (!entry.buffer) continue;
    const src = audioCtx.createBufferSource();
    src.buffer = entry.buffer;
    const gain = audioCtx.createGain();
    gain.gain.value = 1.0;
    src.connect(gain);
    gain.connect(audioDest);
    src.start(recordStartAudioTime + entry.startSec);
    scheduledSources.push(src);
  }

  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...audioDest.stream.getAudioTracks(),
  ]);

  const chunks: Blob[] = [];
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 4_500_000,
    audioBitsPerSecond: 128_000,
  });

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const renderFrame = (elapsedSec: number) => {
    // Draw scene + cross-dissolve overlap
    let activeIdx = timeline.findIndex((t) => elapsedSec >= t.startSec && elapsedSec < t.endSec);
    if (activeIdx === -1) activeIdx = elapsedSec <= 0 ? 0 : timeline.length - 1;
    const current = timeline[activeIdx];
    const localTime = Math.max(0, elapsedSec - current.startSec);

    ctx.fillStyle = '#080D0B';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // If within transition window, draw previous scene fading out underneath
    if (activeIdx > 0 && localTime < TRANSITION_SEC) {
      const prev = timeline[activeIdx - 1];
      const tr = easeInOutQuad(localTime / TRANSITION_SEC);
      drawSceneOnCanvas(
        ctx,
        prev.scene,
        activeIdx - 1,
        locale,
        prev.endSec - prev.startSec,
        prev.endSec - prev.startSec,
        loadedImages,
        1 - tr,
        1 + tr * 0.045,
        showCaptions
      );
      drawSceneOnCanvas(
        ctx,
        current.scene,
        activeIdx,
        locale,
        localTime,
        current.endSec - current.startSec,
        loadedImages,
        tr,
        1,
        showCaptions
      );
    } else {
      drawSceneOnCanvas(
        ctx,
        current.scene,
        activeIdx,
        locale,
        localTime,
        current.endSec - current.startSec,
        loadedImages,
        1,
        1,
        showCaptions
      );
    }

    // Bottom golden timeline progress line
    const overall = Math.max(0, Math.min(1, elapsedSec / totalDurationSec));
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(0, CANVAS_H - 5, CANVAS_W, 5);
    const barGrad = ctx.createLinearGradient(0, 0, CANVAS_W, 0);
    barGrad.addColorStop(0, '#20D995');
    barGrad.addColorStop(1, '#FFB020');
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, CANVAS_H - 5, CANVAS_W * overall, 5);

    return activeIdx;
  };

  // Paint initial frame before starting recorder
  renderFrame(0);

  return new Promise<ExportResult>((resolve, reject) => {
    let settled = false;
    let intervalId: number | null = null;

    const cleanup = () => {
      if (intervalId !== null) window.clearInterval(intervalId);
      scheduledSources.forEach((s) => {
        try {
          s.stop();
        } catch {
          // already finished
        }
      });
      ambientOscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // already finished
        }
      });
      videoStream.getTracks().forEach((t) => t.stop());
      audioCtx.close().catch(() => {});
    };

    const handleAbort = () => {
      if (settled) return;
      settled = true;
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        // ignore
      }
      cleanup();
      reject(new DOMException('Cancelled', 'AbortError'));
    };

    if (signal) {
      signal.addEventListener('abort', handleAbort, { once: true });
    }

    recorder.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Video recording failed.'));
    };

    recorder.onstop = () => {
      if (settled) return;
      settled = true;
      cleanup();
      const extension: 'mp4' | 'webm' = mimeType.startsWith('video/mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mimeType });
      onProgress({
        phase: 'finalizing',
        percent: 100,
        sceneIndex: PROMO_SCENES.length - 1,
        sceneLabel: locale === 'de' ? 'Video bereit' : 'Video ready',
      });
      resolve({ blob, extension, mimeType });
    };

    recorder.start(250);

    // Driven by audioCtx.currentTime at ~30fps so audio & video remain strictly locked
    intervalId = window.setInterval(() => {
      if (settled) return;
      const elapsed = Math.max(0, audioCtx.currentTime - recordStartAudioTime);
      const activeIdx = renderFrame(elapsed);
      const pct = Math.min(98, Math.round(28 + (elapsed / totalDurationSec) * 70));
      onProgress({
        phase: 'rendering',
        percent: pct,
        sceneIndex: activeIdx,
        sceneLabel: `${PROMO_SCENES[activeIdx].chapter[locale]} (${Math.min(
          Math.round(elapsed),
          Math.round(totalDurationSec)
        )}s / ${Math.round(totalDurationSec)}s)`,
      });

      if (elapsed >= totalDurationSec + 0.15) {
        if (intervalId !== null) window.clearInterval(intervalId);
        onProgress({
          phase: 'finalizing',
          percent: 99,
          sceneIndex: PROMO_SCENES.length - 1,
          sceneLabel: locale === 'de' ? 'Video wird gespeichert …' : 'Finalizing video file …',
        });
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }
    }, 33);
  });
}
