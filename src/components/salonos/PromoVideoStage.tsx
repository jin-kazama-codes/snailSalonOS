import React from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  FileText,
  Globe,
  MapPin,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  AI_AGENTS,
  formatEur,
  Locale,
  PACKAGES,
  SALONOS_ASSETS,
} from '../../config/salonosConfig';
import { PromoCameraMotion, PromoScene } from './promoVideoScenes';

interface PromoVideoStageProps {
  scene: PromoScene;
  locale: Locale;
  isPlaying: boolean;
  isTransitioningOut?: boolean;
  onExploreDemo: () => void;
}

const MOTION_CLASS: Record<PromoCameraMotion, string> = {
  'zoom-in': 'promo-kb-zoom-in',
  'zoom-out': 'promo-kb-zoom-out',
  'pan-left-zoom': 'promo-kb-pan-left',
  'pan-right-zoom': 'promo-kb-pan-right',
};

export const PromoVideoStage: React.FC<PromoVideoStageProps> = ({
  scene,
  locale,
  isPlaying,
  isTransitioningOut = false,
  onExploreDemo,
}) => {
  const motionClass = MOTION_CLASS[scene.cameraMotion];
  const playStateStyle: React.CSSProperties = {
    animationPlayState: isPlaying ? 'running' : 'paused',
  };

  return (
    <div
      className={`absolute inset-0 overflow-hidden transition-all duration-700 ease-out ${
        isTransitioningOut
          ? 'opacity-0 scale-105 pointer-events-none z-0'
          : 'opacity-100 scale-100 z-10'
      }`}
    >
      {/* Background photographic canvas with smooth Ken Burns zoom/pan */}
      {scene.id === 'intro' && (
        <img
          src={SALONOS_ASSETS.ctaSanctuary}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover ${motionClass}`}
          style={playStateStyle}
        />
      )}

      {scene.id === 'operations' && (
        <div
          className={`absolute inset-0 bg-gradient-to-br from-[#231d24] via-[#1c1816] to-[#2a231c] ${motionClass}`}
          style={playStateStyle}
        >
          <img
            src={SALONOS_ASSETS.salonHeroVertical}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
          />
        </div>
      )}

      {scene.id === 'booking' && (
        <div className="absolute inset-0 bg-[#1a1615]">
          <img
            src={SALONOS_ASSETS.serviceBalayage}
            alt=""
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover object-top opacity-75 ${motionClass}`}
            style={playStateStyle}
          />
        </div>
      )}

      {scene.id === 'agents' && (
        <div
          className={`absolute inset-0 bg-gradient-to-br from-[#1d1824] via-[#261f2b] to-[#1f1916] ${motionClass}`}
          style={playStateStyle}
        />
      )}

      {scene.id === 'growth' && (
        <div className="absolute inset-0 bg-[#181513]">
          <img
            src={SALONOS_ASSETS.serviceSpa}
            alt=""
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover opacity-35 ${motionClass}`}
            style={playStateStyle}
          />
        </div>
      )}

      {scene.id === 'packages' && (
        <div
          className={`absolute inset-0 bg-gradient-to-br from-[#f5efe6] via-[#eee7f2] to-[#f2e5d2] ${motionClass}`}
          style={playStateStyle}
        />
      )}

      {scene.id === 'outro' && (
        <img
          src={SALONOS_ASSETS.ctaSanctuary}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover ${motionClass}`}
          style={playStateStyle}
        />
      )}

      {/* Scene-calibrated cinematic scrim */}
      {scene.id !== 'packages' ? (
        <div
          aria-hidden="true"
          className={
            scene.id === 'intro' || scene.id === 'outro'
              ? 'absolute inset-0 bg-gradient-to-t from-[#141110]/85 via-[#181312]/48 to-[#181312]/38'
              : 'absolute inset-0 bg-gradient-to-tr from-[#141110]/82 via-[#181414]/52 to-[#1f1a18]/35'
          }
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(169,134,86,0.22),transparent_52%),radial-gradient(circle_at_15%_80%,rgba(102,83,120,0.2),transparent_52%)]"
        />
      )}

      {/* Subtle warm radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(235,213,182,0.16),transparent_60%)]"
      />

      {/* Foreground Scene Choreography */}
      <div className="relative z-10 h-full w-full flex flex-col justify-center px-6 sm:px-10 md:px-14 pb-16 sm:pb-20 pt-10">
        {/* Scene 1: INTRO */}
        {scene.id === 'intro' && (
          <div className="max-w-3xl mx-auto text-center text-[#fcfaf7] promo-content-enter">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#efe2cd] mb-5">
              <Sparkles className="w-3.5 h-3.5 text-[#d9bc8c]" />
              <span>{scene.kicker[locale]}</span>
            </div>
            <h3
              className="font-display font-semibold tracking-[-0.025em] leading-[0.95] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.4)]"
              style={{ fontSize: 'clamp(3.2rem, 8vw, 6.4rem)' }}
            >
              {scene.headline[locale]}
            </h3>
            <p className="mt-4 font-display italic text-xl sm:text-3xl text-[#f3e5cf] drop-shadow-sm">
              “{scene.subline[locale]}”
            </p>
            <div className="mt-7 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-[#d9bc8c] to-transparent" />
          </div>
        )}

        {/* Scene 2: OPERATIONS */}
        {scene.id === 'operations' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center max-w-5xl mx-auto w-full promo-content-enter">
            <div className="md:col-span-5 text-[#fcfaf7]">
              <p className="text-[11px] sm:text-xs font-mono-num uppercase tracking-[0.18em] text-[#d9bc8c] mb-3">
                {scene.kicker[locale]}
              </p>
              <h3
                className="font-display font-semibold leading-[1.03] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3.15rem)' }}
              >
                {scene.headline[locale]}
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-[#ddd3c7] leading-relaxed">
                {scene.subline[locale]}
              </p>
            </div>

            <div className="md:col-span-7 promo-card-float">
              <div className="rounded-2xl sm:rounded-3xl bg-[#fcfaf7]/95 border border-white/50 shadow-2xl p-4 sm:p-5 text-[#1f1b19] backdrop-blur-xl">
                <div className="flex items-center justify-between pb-3 border-b border-[#5e5146]/12">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-[#665378]" />
                    {locale === 'de' ? 'Tagesplan · Live' : 'Daily Floor · Live'}
                  </span>
                  <span className="text-[11px] font-mono-num text-[#70665e]">
                    86% {locale === 'de' ? 'Auslastung' : 'Occupancy'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 mt-3.5">
                  <div className="rounded-xl bg-[#f7f2eb] p-2.5 sm:p-3">
                    <p className="text-[10px] text-[#70665e]">
                      {locale === 'de' ? 'Umsatz heute' : 'Today'}
                    </p>
                    <p className="mt-0.5 font-mono-num text-sm sm:text-lg font-semibold">
                      {formatEur(2480, locale)}
                    </p>
                    <span className="inline-flex items-center gap-0.5 text-[10px] text-[#4c6f59]">
                      <TrendingUp className="w-2.5 h-2.5" /> +19%
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#f3eef8] p-2.5 sm:p-3">
                    <p className="text-[10px] text-[#665378]">
                      {locale === 'de' ? 'Termine' : 'Bookings'}
                    </p>
                    <p className="mt-0.5 font-mono-num text-sm sm:text-lg font-semibold">14</p>
                    <span className="text-[10px] text-[#665378]">
                      {locale === 'de' ? 'Bestätigt' : 'Confirmed'}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#f6eee2] p-2.5 sm:p-3">
                    <p className="text-[10px] text-[#8a6a3e]">
                      {locale === 'de' ? 'Stühle aktiv' : 'Active seats'}
                    </p>
                    <p className="mt-0.5 font-mono-num text-sm sm:text-lg font-semibold">5 / 6</p>
                    <span className="text-[10px] text-[#8a6a3e]">
                      {locale === 'de' ? '1 frei' : '1 open'}
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 space-y-2 hidden sm:block">
                  {[
                    { name: 'Marie K.', slot: 'Balayage · 10:00', w: '68%', tone: 'bg-[#ebe4f1] text-[#433353]' },
                    { name: 'Jonas W.', slot: locale === 'de' ? 'Schnitt & Styling · 12:30' : 'Cut & Style · 12:30', w: '54%', tone: 'bg-[#f4e8e9] text-[#6a3a44]' },
                    { name: 'Sofie L.', slot: 'Facial Spa · 15:00', w: '74%', tone: 'bg-[#e7efe9] text-[#334d3e]' },
                  ].map((row) => (
                    <div key={row.name} className="flex items-center gap-2.5">
                      <span className="w-16 text-[11px] font-medium text-[#514842] shrink-0">
                        {row.name}
                      </span>
                      <div className="flex-1 h-7 rounded-lg bg-[#f1ebe2] overflow-hidden p-0.5">
                        <div
                          className={`h-full rounded-md px-2.5 flex items-center text-[10px] font-medium ${row.tone}`}
                          style={{ width: row.w }}
                        >
                          {row.slot}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Scene 3: WEBSITE & BOOKING */}
        {scene.id === 'booking' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center max-w-5xl mx-auto w-full promo-content-enter">
            <div className="md:col-span-6 text-[#fcfaf7]">
              <p className="text-[11px] sm:text-xs font-mono-num uppercase tracking-[0.18em] text-[#ecd1a7] mb-3">
                {scene.kicker[locale]}
              </p>
              <h3
                className="font-display font-semibold leading-[1.04] tracking-[-0.02em] drop-shadow-sm"
                style={{ fontSize: 'clamp(1.9rem, 4vw, 3.3rem)' }}
              >
                {scene.headline[locale]}
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-[#f0e7db] leading-relaxed max-w-md">
                {scene.subline[locale]}
              </p>
            </div>

            <div className="md:col-span-6 flex justify-center md:justify-end promo-card-float">
              <div className="w-full max-w-[330px] rounded-3xl bg-[#fcfaf7]/95 backdrop-blur-xl p-4 sm:p-5 shadow-2xl border border-white/60 text-[#1f1b19]">
                <div className="flex items-center gap-3">
                  <img
                    src={SALONOS_ASSETS.serviceHair}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover object-top shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-wider text-[#665378] font-semibold">
                      {locale === 'de' ? 'Online-Buchung' : 'Online Booking'}
                    </p>
                    <p className="text-sm font-semibold truncate">
                      {locale === 'de' ? 'Balayage & Gloss' : 'Balayage & Gloss'}
                    </p>
                    <p className="text-[11px] text-[#70665e]">150 min · {formatEur(185, locale)}</p>
                  </div>
                </div>

                <div className="mt-3.5 rounded-xl bg-[#f3eef8] border border-[#665378]/15 px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-mono-num font-semibold text-[#553f69]">LUMIERE15</span>
                  <span className="text-[#4c6f59] font-medium">−15%</span>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-[#514842]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#4c6f59]" />
                    {locale === 'de' ? 'WhatsApp-Erinnerung' : 'WhatsApp reminder'}
                  </span>
                  <span className="font-mono-num font-semibold text-[#1f1b19]">
                    {formatEur(157, locale)}
                  </span>
                </div>

                <div className="mt-3.5 rounded-xl bg-[#1f1b19] text-[#fcfaf7] py-2.5 text-center text-xs font-semibold">
                  {locale === 'de' ? 'Termin & Zahlung bestätigt' : 'Booking & Payment Confirmed'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Scene 4: 7 AI AGENTS */}
        {scene.id === 'agents' && (
          <div className="max-w-5xl mx-auto w-full text-center promo-content-enter">
            <p className="text-[11px] sm:text-xs font-mono-num uppercase tracking-[0.18em] text-[#d9bc8c] mb-2">
              {scene.kicker[locale]}
            </p>
            <h3
              className="font-display font-semibold text-[#fcfaf7] leading-[1.04] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(1.85rem, 4vw, 3.1rem)' }}
            >
              {scene.headline[locale]}
            </h3>

            <div className="mt-6 sm:mt-8 grid grid-cols-4 sm:grid-cols-7 gap-2.5 sm:gap-3.5 items-end justify-items-center">
              {AI_AGENTS.map((agent, idx) => (
                <div
                  key={agent.id}
                  className="flex flex-col items-center gap-1.5 promo-agent-pop"
                  style={{
                    animationDelay: `${idx * 140}ms`,
                    animationPlayState: isPlaying ? 'running' : 'paused',
                  }}
                >
                  <div className="relative p-1 rounded-2xl bg-white/12 border border-white/25 backdrop-blur-md shadow-xl">
                    <img
                      src={agent.portrait}
                      alt={agent.firstName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 sm:w-16 sm:h-16 md:w-[74px] md:h-[74px] rounded-xl object-cover object-top"
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-white">
                    {agent.firstName}
                  </span>
                  <span className="hidden sm:block text-[9.5px] leading-tight text-[#d8cedf] max-w-[92px]">
                    {agent.roleLabel[locale]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scene 5: GROWTH, SEO & AEO */}
        {scene.id === 'growth' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center max-w-5xl mx-auto w-full promo-content-enter">
            <div className="md:col-span-5 text-[#fcfaf7]">
              <p className="text-[11px] sm:text-xs font-mono-num uppercase tracking-[0.18em] text-[#ecd1a7] mb-3">
                {scene.kicker[locale]}
              </p>
              <h3
                className="font-display font-semibold leading-[1.04] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3.1rem)' }}
              >
                {scene.headline[locale]}
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-[#e4dbd0] leading-relaxed">
                {scene.subline[locale]}
              </p>
            </div>

            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 promo-card-float">
              <div className="rounded-2xl bg-[#fcfaf7]/95 p-4 text-[#1f1b19] shadow-2xl border border-white/60">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-[#665378]">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{locale === 'de' ? 'KI-Blog · Veröffentlicht' : 'AI Blog · Published'}</span>
                </div>
                <p className="mt-2 font-display text-lg font-semibold leading-snug">
                  {locale === 'de'
                    ? 'Balayage im Frühling: Pflege für langanhaltenden Glanz'
                    : 'Spring Balayage: Care Guide for Lasting Gloss'}
                </p>
                <p className="mt-2 text-[11px] text-[#70665e] inline-flex items-center gap-1">
                  <Globe className="w-3 h-3 text-[#4c6f59]" />
                  {locale === 'de' ? 'SEO & AEO optimiert' : 'SEO & AEO ready'}
                </p>
              </div>

              <div className="rounded-2xl bg-[#fcfaf7]/95 p-4 text-[#1f1b19] shadow-2xl border border-white/60 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#514842]">
                      <MapPin className="w-3.5 h-3.5 text-[#a98656]" />
                      Google Maps
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-mono-num font-semibold text-[#1f1b19]">
                      <Star className="w-3.5 h-3.5 fill-[#c49a52] text-[#c49a52]" />
                      4.9
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#514842]">
                    {locale === 'de'
                      ? 'Optimiertes Unternehmensprofil mit direkten Buchungslinks.'
                      : 'Optimized Business Profile with direct booking actions.'}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#5e5146]/12 flex items-center justify-between text-[10.5px]">
                  <span className="text-[#70665e]">
                    {locale === 'de' ? 'KI-Suche (AEO)' : 'AI Answers (AEO)'}
                  </span>
                  <span className="text-[#4c6f59] font-semibold">
                    {locale === 'de' ? 'Aktiv' : 'Active'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Scene 6: PACKAGES */}
        {scene.id === 'packages' && (
          <div className="max-w-5xl mx-auto w-full promo-content-enter">
            <div className="text-center mb-6 sm:mb-7">
              <p className="text-[11px] sm:text-xs font-mono-num uppercase tracking-[0.18em] text-[#665378] mb-1.5">
                {scene.kicker[locale]}
              </p>
              <h3
                className="font-display font-semibold text-[#1f1b19] leading-[1.03] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3.1rem)' }}
              >
                {scene.headline[locale]}
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-stretch">
              {PACKAGES.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`rounded-2xl p-3 sm:p-5 flex flex-col justify-between transition-transform ${
                    pkg.highlighted
                      ? 'bg-[#1f1b19] text-[#fcfaf7] shadow-2xl scale-[1.03] border border-[#d9bc8c]/50'
                      : 'bg-white/88 text-[#1f1b19] border border-[#5e5146]/15 shadow-lg'
                  }`}
                >
                  <div>
                    <p
                      className={`text-[10px] sm:text-xs uppercase tracking-[0.12em] font-semibold ${
                        pkg.highlighted ? 'text-[#d9bc8c]' : 'text-[#665378]'
                      }`}
                    >
                      {pkg.name}
                    </p>
                    <p className="mt-1 sm:mt-2 font-mono-num text-lg sm:text-3xl font-semibold tracking-tight">
                      {formatEur(pkg.priceEur, locale)}
                    </p>
                    <p
                      className={`mt-1 hidden sm:block text-xs leading-relaxed ${
                        pkg.highlighted ? 'text-[#ddd3c7]' : 'text-[#635952]'
                      }`}
                    >
                      {pkg.subtitle[locale]}
                    </p>
                  </div>
                  <p
                    className={`mt-2 sm:mt-4 text-[9.5px] sm:text-[11px] font-medium ${
                      pkg.highlighted ? 'text-[#f0dfc2]' : 'text-[#70665e]'
                    }`}
                  >
                    {locale === 'de' ? 'Einmalig' : 'One-time'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scene 7: OUTRO */}
        {scene.id === 'outro' && (
          <div className="max-w-3xl mx-auto text-center text-[#fcfaf7] promo-content-enter">
            <p className="text-[11px] sm:text-xs font-mono-num uppercase tracking-[0.2em] text-[#ecd1a7] mb-3">
              {scene.kicker[locale]}
            </p>
            <h3
              className="font-display font-semibold tracking-[-0.025em] leading-[1.0] text-white drop-shadow-md"
              style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.4rem)' }}
            >
              {scene.headline[locale]}
            </h3>
            <p className="mt-3 text-sm sm:text-base text-[#f0e5d5] max-w-xl mx-auto leading-relaxed">
              {scene.subline[locale]}
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={onExploreDemo}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#fcfaf7] text-[#1f1b19] hover:bg-white text-sm font-semibold shadow-2xl transition-transform hover:scale-[1.02] cursor-pointer"
              >
                <span>{locale === 'de' ? 'Demo ansehen' : 'View Demo'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
