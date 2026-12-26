import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Copy,
  Check,
  Globe,
  Layers,
  MapPin,
  Moon,
  Pause,
  Phone,
  Play,
  Mail,
  Star,
  Sun,
  Tag,
  X,
  MessageSquarePlus,
  Lock,
  ChevronDown,
  Navigation,
  BookOpen,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { BlogPost, ServiceCategory } from '../../types';
import { SALON_IMAGES } from '../../data/assets';
import { formatCurrency, formatDate, localizeCity } from '../../utils/format';
import { getExactServiceImage, isPortraitServiceImage } from '../../utils/serviceImages';
import { Avatar, InputClass, Modal, PrimaryButton, SecondaryButton } from '../common/UI';
import { PublicBookingDrawer } from './PublicBookingDrawer';

interface SalonFilm {
  id: string;
  titleDe: string;
  titleEn: string;
  duration: string;
  captionDe: string;
  captionEn: string;
  poster: string;
  frames: string[];
}

interface ReviewItem {
  id: string;
  author: string;
  serviceDe: string;
  serviceEn: string;
  stylist: string;
  rating: number;
  dateDe: string;
  dateEn: string;
  quoteDe: string;
  quoteEn: string;
}

const SALON_FILMS: SalonFilm[] = [
  {
    id: 'film-1',
    titleDe: 'Einblick ins Atelier Lumière',
    titleEn: 'Inside Atelier Lumière',
    duration: '01:24',
    captionDe: 'Ruhige Architektur, warmes Tageslicht und zeitlose Handwerkskunst an der Maximilianstraße.',
    captionEn: 'Calm architecture, warm daylight, and timeless craft on Maximilianstraße.',
    poster: SALON_IMAGES.loginHero,
    frames: [
      SALON_IMAGES.loginHero,
      SALON_IMAGES.invCottonTowels,
      SALON_IMAGES.invHerbalTea,
      SALON_IMAGES.invStylingCape,
    ],
  },
  {
    id: 'film-2',
    titleDe: 'Das Balayage- & Gloss-Ritual',
    titleEn: 'The Signature Balayage Ritual',
    duration: '00:58',
    captionDe: 'Handgemalte Farbverläufe, stärkende Bond-Pflege und natürlicher Glanz Schritt für Schritt.',
    captionEn: 'Hand-painted dimension, bond-repair care, and luminous shine step by step.',
    poster: SALON_IMAGES.serviceBalayage,
    frames: [
      SALON_IMAGES.serviceBalayage,
      SALON_IMAGES.invColorTube,
      SALON_IMAGES.serviceHair,
      SALON_IMAGES.invClearGloss,
    ],
  },
  {
    id: 'film-3',
    titleDe: 'Botanical Spa & Gua Sha',
    titleEn: 'Botanical Facial & Gua Sha',
    duration: '01:12',
    captionDe: 'Entschleunigende Hautpflege-Rituale mit Rosenquarz, Pflanzenölen und LED-Lichttherapie.',
    captionEn: 'Restorative skincare rituals featuring rose quartz, botanical oils, and LED light therapy.',
    poster: SALON_IMAGES.serviceSpa,
    frames: [
      SALON_IMAGES.serviceSpa,
      SALON_IMAGES.invGuaShaOil,
      SALON_IMAGES.invLedPanel,
      SALON_IMAGES.serviceMassage,
    ],
  },
];

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Marieke Lindner',
    serviceDe: 'Atelier Balayage & Glossing',
    serviceEn: 'Atelier Balayage & Gloss',
    stylist: 'Sophia Richter',
    rating: 5,
    dateDe: 'vor 4 Tagen',
    dateEn: '4 days ago',
    quoteDe: 'Die natürlichste Balayage, die ich je hatte. Ruhige Atmosphäre, erstklassiger Kaffee und ein Ergebnis wie frisch aus dem Urlaub.',
    quoteEn: 'The most natural balayage I have ever had. Calm atmosphere, wonderful coffee, and luminous sun-kissed tone.',
  },
  {
    id: 'rev-2',
    author: 'Johanna Berger',
    serviceDe: 'Damen-Signaturschnitt & Styling',
    serviceEn: 'Signature Women’s Cut & Style',
    stylist: 'Lukas Schneider',
    rating: 5,
    dateDe: 'vor 1 Woche',
    dateEn: '1 week ago',
    quoteDe: 'Lukas nimmt sich wirklich Zeit für die Beratung. Der Schnitt fällt selbst Wochen später mühelos.',
    quoteEn: 'Lukas truly takes the time to consult. My cut still falls effortlessly weeks after my visit.',
  },
  {
    id: 'rev-3',
    author: 'Katharina Fuchs',
    serviceDe: 'Hydra-Glow Facial (75 Min.)',
    serviceEn: 'Hydra-Glow Facial (75 min)',
    stylist: 'Amélie Laurent',
    rating: 5,
    dateDe: 'vor 2 Wochen',
    dateEn: '2 weeks ago',
    quoteDe: 'Meine empfindliche Haut war danach sofort beruhigt und strahlend. Die Online-Buchung und Zahlung war herrlich unkompliziert.',
    quoteEn: 'My sensitive skin felt instantly calm and glowing. Booking and paying online took less than a minute.',
  },
  {
    id: 'rev-4',
    author: 'Sebastian Koch',
    serviceDe: 'Herrenschnitt & Finish',
    serviceEn: 'Men’s Tailored Cut & Finish',
    stylist: 'Maximilian Becker',
    rating: 5,
    dateDe: 'vor 2 Wochen',
    dateEn: '2 weeks ago',
    quoteDe: 'Sehr präziser Schnitt ohne Hektik. Pünktlich auf die Minute und ein angenehm stilvolles Studio.',
    quoteEn: 'Sharp tailored cut with zero rush. Right on time in a wonderfully calm, tasteful studio.',
  },
  {
    id: 'rev-5',
    author: 'Laura Zimmermann',
    serviceDe: 'Paket: Lumière Glow Day',
    serviceEn: 'Bundle: Lumière Glow Day',
    stylist: 'Elena & Team',
    rating: 5,
    dateDe: 'vor 3 Wochen',
    dateEn: '3 weeks ago',
    quoteDe: 'Drei perfekte Stunden Auszeit mit Facial, Blowout und Shellac. Das Paket lohnt sich absolut.',
    quoteEn: 'Three serene hours combining a facial, blowout, and gel manicure. The bundle savings are wonderful.',
  },
  {
    id: 'rev-6',
    author: 'Anna-Lena Maier',
    serviceDe: 'Shellac Maniküre',
    serviceEn: 'Gel Polish Manicure',
    stylist: 'Mila Novak',
    rating: 4,
    dateDe: 'vor 1 Monat',
    dateEn: '1 month ago',
    quoteDe: 'Sehr saubere Arbeit und wunderschöne gedeckte Farbtöne. Mein Shellac hielt problemlos über zwei Wochen.',
    quoteEn: 'Immaculate cuticle work and curated muted shades. My gel manicure lasted easily past two weeks.',
  },
];

const GALLERY_ITEMS = [
  { src: SALON_IMAGES.serviceHair, labelDe: 'Wellen & Signaturschnitt', labelEn: 'Signature Cut & Waves', portrait: true },
  { src: SALON_IMAGES.serviceBalayage, labelDe: 'Dimensional Balayage', labelEn: 'Dimensional Balayage', portrait: true },
  { src: SALON_IMAGES.serviceManicure, labelDe: 'Botanische Maniküre', labelEn: 'Botanical Manicure', portrait: false },
  { src: SALON_IMAGES.serviceMassage, labelDe: 'Aroma-Wellness', labelEn: 'Aromatherapy Spa', portrait: false },
  { src: SALON_IMAGES.serviceMensCut, labelDe: 'Herrenschnitt & Finish', labelEn: 'Men’s Tailored Cut', portrait: true },
  { src: SALON_IMAGES.serviceBeautyBrows, labelDe: 'Brauen & Wimpern', labelEn: 'Brows & Lashes', portrait: true },
  { src: SALON_IMAGES.productCollection, labelDe: 'Atelier Haarpflege', labelEn: 'Atelier Hair Apothecary', portrait: false },
  { src: SALON_IMAGES.invGuaShaOil, labelDe: 'Gua Sha Ritual', labelEn: 'Gua Sha Ritual', portrait: false },
];

export const SalonHomepage: React.FC = () => {
  const {
    data,
    language,
    setLanguage,
    theme,
    toggleTheme,
    t,
    user,
    setPublicScreen,
    setPreviewHome,
    setAppSurface,
    showToast,
  } = useSalon();

  const isDe = language === 'de';

  const [category, setCategory] = useState<'all' | 'bundles' | ServiceCategory>('all');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingInit, setBookingInit] = useState<{
    serviceIds?: string[];
    proId?: string;
    promo?: string;
  }>({});
  const [copiedCode, setCopiedCode] = useState(false);

  // Interactive Video Reel Lightbox
  const [activeFilm, setActiveFilm] = useState<SalonFilm | null>(null);
  const [filmPlaying, setFilmPlaying] = useState(true);
  const [filmFrameIdx, setFilmFrameIdx] = useState(0);

  // Gallery Lightbox
  const [lightboxImg, setLightboxImg] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  // Live Reviews
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [newReview, setNewReview] = useState({ author: '', service: '', rating: 5, quote: '' });

  // Live synced AI Blog & AEO FAQ state
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(data.aeoFaqs[0]?.id || null);

  useEffect(() => {
    if (!activeFilm || !filmPlaying) return;
    const timer = window.setInterval(() => {
      setFilmFrameIdx((i) => (i + 1) % activeFilm.frames.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [activeFilm, filmPlaying]);

  const activeServices = useMemo(() => data.services.filter((s) => s.active), [data.services]);
  const bundleServices = useMemo(() => activeServices.filter((s) => s.isBundle), [activeServices]);

  const filteredServices = useMemo(() => {
    if (category === 'all') return activeServices;
    if (category === 'bundles') return bundleServices;
    return activeServices.filter((s) => s.category === category);
  }, [activeServices, bundleServices, category]);

  const getOriginalBundlePrice = (serviceIds?: string[]) => {
    if (!serviceIds || serviceIds.length === 0) return 0;
    return serviceIds.reduce(
      (sum, id) => sum + (data.services.find((s) => s.id === id)?.price || 0),
      0
    );
  };

  const avgRating = useMemo(() => {
    const total = reviews.reduce((s, r) => s + r.rating, 0);
    return (total / Math.max(1, reviews.length)).toFixed(1);
  }, [reviews]);

  const openBooking = (opts?: { serviceIds?: string[]; proId?: string; promo?: string }) => {
    setBookingInit(opts || {});
    setBookingOpen(true);
  };

  const handleCopyPromo = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // ignore clipboard errors inside iframe
    }
    setCopiedCode(true);
    showToast(isDe ? `Code ${code} kopiert!` : `Code ${code} copied!`, 'success');
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleEnterCrm = () => {
    if (user) {
      setPreviewHome(false);
    } else {
      setPublicScreen('login');
    }
  };

  const handleAddReview = () => {
    if (!newReview.author.trim() || !newReview.quote.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: newReview.author.trim(),
        serviceDe: newReview.service.trim() || 'Salon-Besuch',
        serviceEn: newReview.service.trim() || 'Salon Visit',
        stylist: 'Atelier Lumière Team',
        rating: newReview.rating,
        dateDe: 'Gerade eben',
        dateEn: 'Just now',
        quoteDe: newReview.quote.trim(),
        quoteEn: newReview.quote.trim(),
      },
      ...prev,
    ]);
    setNewReview({ author: '', service: '', rating: 5, quote: '' });
    setReviewModalOpen(false);
    showToast(
      isDe ? 'Vielen Dank für Ihre Bewertung!' : 'Thank you for your review!',
      'success'
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Logged-in Admin/Pro Preview Bar */}
      {user && (
        <div className="bg-[#2d2622] dark:bg-[#d3b88f] text-[#faf6f0] dark:text-[#1b1715] px-4 py-2 text-xs flex items-center justify-between gap-3">
          <span className="truncate">
            {isDe
              ? 'Vorschau der öffentlichen Kunden-Homepage (Buchungen erscheinen live im CRM)'
              : 'Previewing public customer homepage (bookings sync live into the CRM)'}
          </span>
          <button
            type="button"
            onClick={() => setPreviewHome(false)}
            className="inline-flex items-center gap-1.5 font-semibold hover:underline shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isDe ? 'Zurück zum CRM' : 'Back to CRM'}
          </button>
        </div>
      )}

      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-30 glass-panel border-x-0 border-t-0">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-[#2d2622] dark:bg-[#d3b88f] flex items-center justify-center">
              <span className="font-display text-lg font-semibold text-[#faf6f0] dark:text-[#1d1917] leading-none">
                A
              </span>
            </div>
            <span className="font-display text-[22px] font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8] whitespace-nowrap">
              {data.settings.salonName}
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5]">
            <a href="#offers" className="hover:text-[#231f1d] dark:hover:text-[#f3eee8] transition-colors">
              {isDe ? 'Angebote' : 'Offers'}
            </a>
            <a href="#services" className="hover:text-[#231f1d] dark:hover:text-[#f3eee8] transition-colors">
              {isDe ? 'Leistungen' : 'Services'}
            </a>
            <a href="#media" className="hover:text-[#231f1d] dark:hover:text-[#f3eee8] transition-colors">
              {isDe ? 'Filme & Galerie' : 'Films & Gallery'}
            </a>
            <a href="#team" className="hover:text-[#231f1d] dark:hover:text-[#f3eee8] transition-colors">
              {isDe ? 'Team' : 'Team'}
            </a>
            <a href="#reviews" className="hover:text-[#231f1d] dark:hover:text-[#f3eee8] transition-colors">
              {isDe ? 'Bewertungen' : 'Reviews'}
            </a>
            <a href="#journal" className="hover:text-[#231f1d] dark:hover:text-[#f3eee8] transition-colors">
              {isDe ? 'Journal' : 'Journal'}
            </a>
            <a href="#faq" className="hover:text-[#231f1d] dark:hover:text-[#f3eee8] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-0.5 rounded-xl glass-subtle">
              <Globe className="w-3.5 h-3.5 text-[#786f67] ml-1.5 mr-0.5 hidden sm:block" />
              <button
                type="button"
                onClick={() => setLanguage('de')}
                className={`px-2 py-1 text-xs font-medium rounded-lg transition-colors ${
                  language === 'de'
                    ? 'bg-white dark:bg-[#3a3430] text-[#231f1d] dark:text-[#f3eee8] shadow-xs'
                    : 'text-[#786f67] dark:text-[#9b9187]'
                }`}
              >
                DE
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-xs font-medium rounded-lg transition-colors ${
                  language === 'en'
                    ? 'bg-white dark:bg-[#3a3430] text-[#231f1d] dark:text-[#f3eee8] shadow-xs'
                    : 'text-[#786f67] dark:text-[#9b9187]'
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.common.themeDark : t.common.themeLight}
              className="p-2 rounded-xl glass-subtle text-[#5c534c] dark:text-[#c9bfb5] hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleEnterCrm}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-subtle text-xs font-medium text-[#231f1d] dark:text-[#f3eee8] hover:bg-white/90 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              {user ? (isDe ? 'Zum CRM' : 'Open CRM') : isDe ? 'Team-Login' : 'Staff Login'}
            </button>
            <PrimaryButton type="button" onClick={() => openBooking()} className="py-2 text-xs">
              {isDe ? 'Termin buchen' : 'Book Now'}
            </PrimaryButton>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-14">
          <div className="relative rounded-[26px] overflow-hidden min-h-[500px] lg:min-h-[600px] flex items-end bg-[#1f1a17]">
            <img
              src={SALON_IMAGES.loginHero}
              alt={data.settings.salonName}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#191512]/88 via-[#191512]/35 to-[#191512]/10" />

            <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8 text-[#faf6f0]">
              <div className="max-w-2xl">
                <p className="text-xs tracking-wide text-[#e5d4b9] flex flex-wrap items-center gap-x-3 gap-y-1 mb-3">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {data.settings.address}, {localizeCity(data.settings.city, language)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Star className="w-3.5 h-3.5 fill-[#e5d4b9] text-[#e5d4b9]" />
                    {avgRating} / 5.0 ({414 + reviews.length} {isDe ? 'Bewertungen' : 'reviews'})
                  </span>
                </p>
                <h1 className="font-display text-4xl sm:text-6xl lg:text-[66px] font-medium leading-[1.03] tracking-tight [text-wrap:balance]">
                  {isDe
                    ? 'Ruhige Präzision für Haar, Haut & Wohlbefinden.'
                    : 'Quiet Precision in Hair, Skin & Wellness.'}
                </h1>
                <p className="text-sm sm:text-base text-[#e6dfd5]/90 mt-4 max-w-xl leading-relaxed">
                  {isDe
                    ? 'Buchen Sie Ihren Wunschtermin rund um die Uhr online, sichern Sie sich exklusive Paket-Rabatte und zahlen Sie bequem vorab oder im Salon.'
                    : 'Reserve your ritual online anytime, enjoy curated seasonal bundle savings, and pay securely online or in the studio.'}
                </p>

                <div className="flex flex-wrap items-center gap-3 mt-7">
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#faf6f0] text-[#1f1916] text-sm font-semibold hover:bg-[#efe6d8] transition-colors"
                  >
                    {isDe ? 'Online buchen & zahlen' : 'Book Online & Pay'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilm(SALON_FILMS[0]);
                      setFilmFrameIdx(0);
                      setFilmPlaying(true);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-[#faf6f0] text-sm font-medium border border-white/25 transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {isDe ? 'Salon-Film ansehen' : 'Watch Salon Film'}
                  </button>
                </div>
              </div>

              {/* Minimal Hero Stats Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-8 gap-y-4 pt-5 lg:pt-0 border-t lg:border-t-0 lg:border-l border-white/20 lg:pl-8 shrink-0">
                <div>
                  <p className="font-mono-num text-2xl font-medium">{data.professionals.length}</p>
                  <p className="text-[11px] text-[#ded6ca]/80">{isDe ? 'Fachkräfte' : 'Specialists'}</p>
                </div>
                <div>
                  <p className="font-mono-num text-2xl font-medium">{activeServices.length}</p>
                  <p className="text-[11px] text-[#ded6ca]/80">{isDe ? 'Behandlungen' : 'Treatments'}</p>
                </div>
                <div>
                  <p className="font-mono-num text-2xl font-medium">{avgRating} ★</p>
                  <p className="text-[11px] text-[#ded6ca]/80">{isDe ? 'Kundennote' : 'Guest Rating'}</p>
                </div>
                <div>
                  <p className="font-mono-num text-2xl font-medium">−15%</p>
                  <p className="text-[11px] text-[#ded6ca]/80">{isDe ? 'Code LUMIERE15' : 'First Visit'}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Seasonal Discounts & Exclusive Bundles */}
        <section id="offers" className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] mb-1">
                {isDe ? 'Saisonale Vorteile & Pakete' : 'Seasonal Offers & Bundles'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8]">
                {isDe ? 'Kuratierte Rituale mit Preisvorteil' : 'Curated Rituals with Exclusive Savings'}
              </h2>
            </div>

            {/* Promo Code Strip */}
            <div className="glass-panel rounded-2xl px-4 py-3 flex items-center gap-3 self-start">
              <Tag className="w-4 h-4 text-[#6e5c7e] dark:text-[#d3b88f] shrink-0" />
              <div className="text-xs">
                <p className="text-[#786f67] dark:text-[#9b9187]">
                  {isDe ? '15% Neukunden-Rabatt' : '15% First-Visit Code'}
                </p>
                <p className="font-mono-num font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                  LUMIERE15
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyPromo('LUMIERE15')}
                className="p-2 rounded-lg glass-subtle hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
                aria-label="Copy promo code"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-[#4e6d59]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => openBooking({ promo: 'LUMIERE15' })}
                className="text-xs font-semibold text-[#6e5c7e] dark:text-[#d3b88f] hover:underline whitespace-nowrap"
              >
                {isDe ? 'Einlösen' : 'Use'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {bundleServices.map((bundle) => {
              const img = getExactServiceImage(bundle);
              const originalSum = getOriginalBundlePrice(bundle.bundleServiceIds);
              const savings = Math.max(0, originalSum - bundle.price);
              const pct = originalSum > 0 ? Math.round((savings / originalSum) * 100) : 0;

              return (
                <div
                  key={bundle.id}
                  className="glass-panel rounded-[20px] overflow-hidden flex flex-col group"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#e6ddd1] dark:bg-[#231f1d]">
                    <img
                      src={img}
                      alt={isDe ? bundle.nameDe : bundle.nameEn}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                        isPortraitServiceImage(img) ? 'object-top' : 'object-center'
                      }`}
                    />
                    {savings > 0 && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#2d2622]/90 text-[#faf6f0] text-xs font-mono-num font-medium backdrop-blur-sm">
                        −{pct}% · {isDe ? 'Spar' : 'Save'} {formatCurrency(savings, language)}
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                        {isDe ? bundle.nameDe : bundle.nameEn}
                      </h3>
                      <p className="text-xs text-[#5c534c] dark:text-[#bfb5ab] mt-1.5 leading-relaxed">
                        {isDe ? bundle.descriptionDe : bundle.descriptionEn}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#786a5e]/12 dark:border-white/10 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono-num text-xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                          {formatCurrency(bundle.price, language)}
                        </span>
                        {originalSum > bundle.price && (
                          <span className="font-mono-num text-xs text-[#8c8279] line-through">
                            {formatCurrency(originalSum, language)}
                          </span>
                        )}
                      </div>
                      <PrimaryButton
                        type="button"
                        onClick={() => openBooking({ serviceIds: [bundle.id] })}
                        className="py-2 text-xs"
                      >
                        {isDe ? 'Angebot buchen' : 'Claim & Book'}
                      </PrimaryButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Full Services & Pricing Menu */}
        <section id="services" className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] mb-1">
                {isDe ? 'Behandlungsmenü' : 'Treatment Menu'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8]">
                {isDe ? 'Leistungen & Preise' : 'Services & Transparent Pricing'}
              </h2>
            </div>
            <p className="text-xs text-[#786f67] dark:text-[#9b9187]">
              {isDe
                ? `Alle Preise inkl. ${data.settings.vatRate}% MwSt.`
                : `All prices include ${data.settings.vatRate}% VAT.`}
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-6">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                category === 'all'
                  ? 'bg-[#2d2622] text-[#faf6f0] dark:bg-[#d3b88f] dark:text-[#1b1715]'
                  : 'glass-subtle text-[#5c534c] dark:text-[#c9bfb5] hover:bg-white/80 dark:hover:bg-white/10'
              }`}
            >
              {t.common.all}
            </button>
            <button
              type="button"
              onClick={() => setCategory('bundles')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                category === 'bundles'
                  ? 'bg-[#2d2622] text-[#faf6f0] dark:bg-[#d3b88f] dark:text-[#1b1715]'
                  : 'glass-subtle text-[#5c534c] dark:text-[#c9bfb5] hover:bg-white/80 dark:hover:bg-white/10'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {t.services.bundles}
            </button>
            {(Object.keys(t.status.serviceCategory) as ServiceCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  category === cat
                    ? 'bg-[#2d2622] text-[#faf6f0] dark:bg-[#d3b88f] dark:text-[#1b1715]'
                    : 'glass-subtle text-[#5c534c] dark:text-[#c9bfb5] hover:bg-white/80 dark:hover:bg-white/10'
                }`}
              >
                {t.status.serviceCategory[cat]}
              </button>
            ))}
          </div>

          {filteredServices.length === 0 ? (
            <div className="glass-panel rounded-[20px] py-12 px-6 text-center text-sm text-[#786f67] dark:text-[#9b9187]">
              {isDe
                ? 'In dieser Kategorie sind aktuell keine aktiven Leistungen verfügbar.'
                : 'No active treatments are currently listed in this category.'}
            </div>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredServices.map((srv) => {
              const img = getExactServiceImage(srv);
              const originalSum = srv.isBundle ? getOriginalBundlePrice(srv.bundleServiceIds) : 0;
              return (
                <div
                  key={srv.id}
                  className="glass-panel rounded-[20px] overflow-hidden flex flex-col group"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#e6ddd1] dark:bg-[#231f1d]">
                    <img
                      src={img}
                      alt={isDe ? srv.nameDe : srv.nameEn}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                        isPortraitServiceImage(img) ? 'object-top' : 'object-center'
                      }`}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] text-[#786f67] dark:text-[#9b9187]">
                            {t.status.serviceCategory[srv.category]}
                          </p>
                          <h3 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8] leading-snug mt-0.5">
                            {isDe ? srv.nameDe : srv.nameEn}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          {originalSum > srv.price && (
                            <p className="font-mono-num text-[11px] text-[#8c8279] line-through">
                              {formatCurrency(originalSum, language)}
                            </p>
                          )}
                          <p className="font-mono-num text-lg font-medium text-[#231f1d] dark:text-[#f3eee8]">
                            {formatCurrency(srv.price, language)}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-[#5c534c] dark:text-[#bfb5ab] mt-2 leading-relaxed line-clamp-2">
                        {isDe ? srv.descriptionDe : srv.descriptionEn}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#786a5e]/12 dark:border-white/8 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-[#786f67] dark:text-[#9b9187] font-mono-num">
                        <Clock className="w-3.5 h-3.5" />
                        {srv.durationMin} {t.common.minutes}
                      </span>
                      <button
                        type="button"
                        onClick={() => openBooking({ serviceIds: [srv.id] })}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[#2d2622] text-[#faf6f0] dark:bg-[#d3b88f] dark:text-[#1b1715] hover:opacity-90 transition-opacity"
                      >
                        {isDe ? 'Termin buchen' : 'Book'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </section>

        {/* Videos / Salon Films & Photo Lookbook Gallery */}
        <section id="media" className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">
          <div>
            <div className="mb-7">
              <p className="text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] mb-1">
                {isDe ? 'Filme & Einblicke' : 'Salon Films & Stories'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8]">
                {isDe ? 'Atmosphäre & Behandlungen erleben' : 'Experience Our Craft in Motion'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {SALON_FILMS.map((film) => (
                <button
                  key={film.id}
                  type="button"
                  onClick={() => {
                    setActiveFilm(film);
                    setFilmFrameIdx(0);
                    setFilmPlaying(true);
                  }}
                  className="group text-left glass-panel rounded-[20px] overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1f1a17]">
                    <img
                      src={film.poster}
                      alt={isDe ? film.titleDe : film.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.05] opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white/90 text-[#1f1916] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>
                    <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/65 text-white text-[11px] font-mono-num backdrop-blur-xs">
                      {film.duration}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                      {isDe ? film.titleDe : film.titleEn}
                    </h3>
                    <p className="text-xs text-[#786f67] dark:text-[#9b9187] mt-1 leading-relaxed">
                      {isDe ? film.captionDe : film.captionEn}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Photo Lookbook */}
          <div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#231f1d] dark:text-[#f3eee8] mb-5">
              {isDe ? 'Lookbook & Galerie' : 'Lookbook & Studio Gallery'}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              {GALLERY_ITEMS.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="group relative aspect-[4/3] rounded-[18px] overflow-hidden bg-[#e6ddd1] dark:bg-[#231f1d] text-left"
                >
                  <img
                    src={item.src}
                    alt={isDe ? item.labelDe : item.labelEn}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06] ${
                      item.portrait ? 'object-top' : 'object-center'
                    }`}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/65 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-xs font-medium text-white">
                      {isDe ? item.labelDe : item.labelEn}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Meet Our Team */}
        <section id="team" className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="mb-7">
            <p className="text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] mb-1">
              {isDe ? 'Unsere Spezialisten' : 'Our Specialists'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8]">
              {isDe ? 'Erfahrung trifft Ruhe' : 'Meet the Atelier Team'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.professionals.map((pro) => (
              <div
                key={pro.id}
                className="glass-panel rounded-[20px] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={pro.name}
                      src={pro.avatar}
                      color={pro.avatarColor}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#231f1d] dark:text-[#f3eee8] truncate">
                        {pro.name}
                      </h3>
                      <p className="text-xs text-[#786f67] dark:text-[#9b9187] truncate">
                        {isDe ? pro.jobTitleDe : pro.jobTitleEn}
                      </p>
                      <p className="text-[11px] font-mono-num text-[#231f1d] dark:text-[#f3eee8] mt-0.5 inline-flex items-center gap-1">
                        <Star className="w-3 h-3 text-[#b8986b] fill-[#b8986b]" />
                        {pro.rating.toFixed(1)} · {pro.yearsExperience} {isDe ? 'J.' : 'yrs'}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#5c534c] dark:text-[#bfb5ab] mt-3 leading-relaxed line-clamp-2">
                    {isDe ? pro.bioDe : pro.bioEn}
                  </p>
                </div>
                <SecondaryButton
                  type="button"
                  onClick={() => openBooking({ proId: pro.id })}
                  className="w-full py-2 text-xs"
                >
                  {isDe ? `Bei ${pro.name.split(' ')[0]} buchen` : `Book with ${pro.name.split(' ')[0]}`}
                </SecondaryButton>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials & Ratings */}
        <section id="reviews" className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] mb-1">
                {isDe ? 'Verifizierte Stimmen' : 'Verified Guest Reviews'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8]">
                {isDe ? 'Was unsere Gäste sagen' : 'Loved Across Munich'}
              </h2>
            </div>
            <SecondaryButton type="button" onClick={() => setReviewModalOpen(true)}>
              <MessageSquarePlus className="w-4 h-4" />
              {isDe ? 'Bewertung schreiben' : 'Write a Review'}
            </SecondaryButton>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Rating Breakdown Card */}
            <div className="lg:col-span-4 glass-panel rounded-[20px] p-6 flex flex-col justify-between">
              <div>
                <p className="font-mono-num text-5xl font-medium text-[#231f1d] dark:text-[#f3eee8]">
                  {avgRating}
                </p>
                <div className="flex items-center gap-1 mt-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="w-4 h-4 text-[#b8986b] fill-[#b8986b]" />
                  ))}
                </div>
                <p className="text-xs text-[#786f67] dark:text-[#9b9187] mt-1.5 font-mono-num">
                  {isDe
                    ? `Basierend auf ${414 + reviews.length} verifizierten Besuchen`
                    : `Based on ${414 + reviews.length} verified appointments`}
                </p>
              </div>

              <div className="space-y-2 mt-6">
                {[
                  { star: 5, pct: 91 },
                  { star: 4, pct: 7 },
                  { star: 3, pct: 2 },
                  { star: 2, pct: 0 },
                  { star: 1, pct: 0 },
                ].map((row) => (
                  <div key={row.star} className="flex items-center gap-2.5 text-xs">
                    <span className="font-mono-num w-6 text-[#5c534c] dark:text-[#c9bfb5]">
                      {row.star}★
                    </span>
                    <div className="flex-1 h-1.5 rounded-full bg-[#e6dfd5] dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#b8986b]"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                    <span className="font-mono-num w-8 text-right text-[#786f67] dark:text-[#9b9187]">
                      {row.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Review Cards */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reviews.slice(0, 6).map((rev) => (
                <div
                  key={rev.id}
                  className="glass-panel rounded-[20px] p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              idx < rev.rating
                                ? 'text-[#b8986b] fill-[#b8986b]'
                                : 'text-[#cfc6ba] dark:text-white/15'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#786f67] dark:text-[#9b9187]">
                        {isDe ? rev.dateDe : rev.dateEn}
                      </span>
                    </div>
                    <p className="text-xs text-[#231f1d] dark:text-[#f3eee8] leading-relaxed">
                      “{isDe ? rev.quoteDe : rev.quoteEn}”
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-[#786a5e]/10 dark:border-white/8 text-[11px]">
                    <p className="font-semibold text-[#231f1d] dark:text-[#f3eee8]">{rev.author}</p>
                    <p className="text-[#786f67] dark:text-[#9b9187]">
                      {isDe ? rev.serviceDe : rev.serviceEn} · {rev.stylist}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Live Synced AI Blog / Editorial Journal (Professional) */}
        <section id="journal" className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="mb-7">
            <p className="text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] mb-1">
              {isDe ? 'Journal & Pflegetipps · SEO / AI Blog' : 'Journal & Care Guides · SEO / AI Blog'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8]">
              {isDe ? 'Wissen rund um Haar & Haut' : 'Notes on Hair, Colour & Rituals'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {data.blogPosts
              .filter((p) => p.status === 'published')
              .map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setActivePost(post)}
                  className="glass-panel rounded-[20px] overflow-hidden flex flex-col text-left group cursor-pointer"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#e6ddd1] dark:bg-[#231f1d]">
                    <img
                      src={post.imageUrl}
                      alt={isDe ? post.titleDe : post.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-[#786f67] dark:text-[#9b9187]">
                        {isDe ? post.categoryDe : post.categoryEn} · {post.readTimeMin} {isDe ? 'Min.' : 'min read'}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8] leading-snug mt-1">
                        {isDe ? post.titleDe : post.titleEn}
                      </h3>
                      <p className="text-xs text-[#5c534c] dark:text-[#bfb5ab] mt-1.5 leading-relaxed line-clamp-2">
                        {isDe ? post.excerptDe : post.excerptEn}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6e5c7e] dark:text-[#d3b88f]">
                      <BookOpen className="w-3.5 h-3.5" />
                      {isDe ? 'Artikel lesen' : 'Read article'}
                    </span>
                  </div>
                </button>
              ))}
          </div>
        </section>

        {/* AEO FAQ & Google Business Profile / Maps Visibility */}
        <section id="faq" className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Structured AEO Answers Accordion */}
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#6e5c7e] dark:text-[#d3b88f] mb-1">
                {isDe ? 'Häufige Fragen · AEO optimiert' : 'Frequently Asked · AEO Ready'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8] mb-5">
                {isDe ? 'Alles für Ihren Besuch' : 'Answers Before Your Visit'}
              </h2>
              <div className="glass-panel rounded-[22px] divide-y divide-[#786a5e]/12 dark:divide-white/8 overflow-hidden">
                {data.aeoFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        aria-expanded={isOpen}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.03] cursor-pointer"
                      >
                        <span className="text-sm font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                          {isDe ? faq.questionDe : faq.questionEn}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#786f67] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="px-5 pb-4 text-xs sm:text-sm text-[#5c534c] dark:text-[#bfb5ab] leading-relaxed">
                          {isDe ? faq.answerDe : faq.answerEn}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Google Business Profile & Maps Visibility Card */}
            <div className="lg:col-span-5 glass-panel rounded-[22px] overflow-hidden">
              <div className="relative h-44 bg-gradient-to-br from-[#e7dfd4] via-[#f1ebf5] to-[#e8d9c3] dark:from-[#26211e] dark:via-[#2c2533] dark:to-[#332a1e] flex items-center justify-center p-6">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#2d2622] dark:bg-[#d3b88f] text-[#faf6f0] dark:text-[#1b1715] flex items-center justify-center mx-auto shadow-md">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <p className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                    {data.settings.salonName}
                  </p>
                  <p className="text-xs text-[#5c534c] dark:text-[#c9bfb5]">
                    {data.settings.address}, {localizeCity(data.settings.city, language)}
                  </p>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                      Google Business Profile
                    </p>
                    <p className="text-[11px] text-[#786f67] dark:text-[#9b9187] font-mono-num">
                      {isDe ? 'Mo–Sa' : 'Mon–Sat'}: {data.settings.openingTime} – {data.settings.closingTime}
                    </p>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-[#231f1d] dark:text-[#f3eee8] inline-flex items-center gap-1">
                    <Star className="w-4 h-4 fill-[#b8986b] text-[#b8986b]" />
                    {avgRating}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <PrimaryButton
                    type="button"
                    onClick={() => openBooking()}
                    className="flex-1 py-2.5 text-xs justify-center"
                  >
                    {isDe ? 'Online buchen' : 'Book Online'}
                  </PrimaryButton>
                  <SecondaryButton
                    type="button"
                    onClick={() =>
                      showToast(
                        isDe
                          ? `Route zu ${data.settings.address} geöffnet (Demo).`
                          : `Directions to ${data.settings.address} opened (demo).`,
                        'info'
                      )
                    }
                    className="py-2.5 text-xs"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    {isDe ? 'Route' : 'Directions'}
                  </SecondaryButton>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="glass-panel border-x-0 border-b-0 mt-8">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div>
            <p className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
              {data.settings.salonName}
            </p>
            <p className="text-[#786f67] dark:text-[#9b9187] mt-1">
              {isDe ? data.settings.taglineDe : data.settings.taglineEn}
            </p>
            <p className="text-[#5c534c] dark:text-[#c9bfb5] mt-3 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#786f67]" />
              {data.settings.address}, {localizeCity(data.settings.city, language)}
            </p>
          </div>
          <div className="space-y-2 text-[#5c534c] dark:text-[#c9bfb5]">
            <p className="font-semibold text-[#231f1d] dark:text-[#f3eee8] mb-2">
              {isDe ? 'Kontakt & Öffnungszeiten' : 'Contact & Hours'}
            </p>
            <p className="inline-flex items-center gap-2 font-mono-num">
              <Phone className="w-3.5 h-3.5 text-[#786f67]" />
              {data.settings.phone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#786f67]" />
              {data.settings.email}
            </p>
            <p className="font-mono-num text-[#786f67] dark:text-[#9b9187]">
              {isDe ? 'Mo–Sa' : 'Mon–Sat'}: {data.settings.openingTime} – {data.settings.closingTime}
            </p>
          </div>
          <div className="flex flex-col md:items-end justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <PrimaryButton type="button" onClick={() => openBooking()} className="py-2 text-xs">
                {isDe ? 'Termin buchen' : 'Book Appointment'}
              </PrimaryButton>
              <SecondaryButton type="button" onClick={handleEnterCrm} className="py-2 text-xs">
                <Lock className="w-3.5 h-3.5" />
                {user ? (isDe ? 'Zum CRM' : 'Open CRM') : isDe ? 'Team & Admin Portal' : 'Team & Admin Portal'}
              </SecondaryButton>
            </div>
            <div className="flex flex-wrap items-center md:justify-end gap-3 text-[11px] text-[#8c8279]">
              <span className="font-mono-num">{data.customDomain}</span>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  setPreviewHome(false);
                  setAppSurface('salonos');
                }}
                className="font-medium text-[#6e5c7e] dark:text-[#d3b88f] hover:underline cursor-pointer"
              >
                Powered by SalonOS
              </button>
              <span>·</span>
              <span>© 2026 {data.settings.salonName}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Online Booking & Checkout Drawer */}
      <PublicBookingDrawer
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialServiceIds={bookingInit.serviceIds}
        initialProId={bookingInit.proId}
        initialPromoCode={bookingInit.promo}
        onEnterCrm={handleEnterCrm}
      />

      {/* Interactive Salon Film Lightbox */}
      {activeFilm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl rounded-[22px] overflow-hidden bg-[#171412] text-[#faf6f0] shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveFilm(null)}
              aria-label="Close"
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 hover:bg-black/75 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="relative aspect-[16/9] overflow-hidden bg-black">
              <img
                src={activeFilm.frames[filmFrameIdx]}
                alt={isDe ? activeFilm.titleDe : activeFilm.titleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-3">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#e5d4b9] font-mono-num">{activeFilm.duration}</p>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold">
                      {isDe ? activeFilm.titleDe : activeFilm.titleEn}
                    </h3>
                    <p className="text-xs text-white/80 mt-0.5 max-w-xl">
                      {isDe ? activeFilm.captionDe : activeFilm.captionEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFilmPlaying((p) => !p)}
                    className="w-11 h-11 rounded-full bg-white text-[#1b1715] flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
                    aria-label={filmPlaying ? 'Pause' : 'Play'}
                  >
                    {filmPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {activeFilm.frames.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFilmFrameIdx(idx)}
                      className={`h-1 rounded-full transition-colors ${
                        idx === filmFrameIdx ? 'bg-[#d3b88f]' : 'bg-white/30 hover:bg-white/55'
                      }`}
                      aria-label={`Scene ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Image Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-3xl w-full rounded-[20px] overflow-hidden bg-[#171412]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              aria-label="Close"
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/50 text-white hover:bg-black/75"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxImg.src}
              alt={isDe ? lightboxImg.labelDe : lightboxImg.labelEn}
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain"
            />
            <div className="px-5 py-3 text-sm text-[#faf6f0] font-display">
              {isDe ? lightboxImg.labelDe : lightboxImg.labelEn}
            </div>
          </div>
        </div>
      )}

      {/* Write a Review Modal */}
      <Modal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title={isDe ? 'Bewertung hinterlassen' : 'Leave a Review'}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1.5">
              {isDe ? 'Bewertung' : 'Rating'}
            </p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNewReview({ ...newReview, rating: n })}
                  className="p-1"
                  aria-label={`${n} stars`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      n <= newReview.rating
                        ? 'text-[#b8986b] fill-[#b8986b]'
                        : 'text-[#cfc6ba] dark:text-white/20'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1">
              {isDe ? 'Ihr Name' : 'Your Name'}
            </label>
            <input
              value={newReview.author}
              onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1">
              {isDe ? 'Behandlung (optional)' : 'Service (optional)'}
            </label>
            <input
              value={newReview.service}
              onChange={(e) => setNewReview({ ...newReview, service: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5c534c] dark:text-[#c9bfb5] mb-1">
              {isDe ? 'Ihre Erfahrung' : 'Your Experience'}
            </label>
            <textarea
              rows={3}
              value={newReview.quote}
              onChange={(e) => setNewReview({ ...newReview, quote: e.target.value })}
              className={InputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <SecondaryButton type="button" onClick={() => setReviewModalOpen(false)}>
              {t.common.cancel}
            </SecondaryButton>
            <PrimaryButton
              type="button"
              onClick={handleAddReview}
              disabled={!newReview.author.trim() || !newReview.quote.trim()}
            >
              {isDe ? 'Veröffentlichen' : 'Submit Review'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Blog Article Reader Modal */}
      <Modal
        open={Boolean(activePost)}
        onClose={() => setActivePost(null)}
        title={activePost ? (isDe ? activePost.titleDe : activePost.titleEn) : ''}
        maxWidth="max-w-2xl"
      >
        {activePost && (
          <div className="space-y-4">
            <img
              src={activePost.imageUrl}
              alt={isDe ? activePost.titleDe : activePost.titleEn}
              referrerPolicy="no-referrer"
              className="w-full h-56 object-cover rounded-2xl"
            />
            <p className="text-xs text-[#786f67] dark:text-[#9b9187]">
              {isDe ? activePost.categoryDe : activePost.categoryEn} · {activePost.authorName} ·{' '}
              {formatDate(activePost.publishDate, language, 'medium')}
            </p>
            <p className="text-sm text-[#231f1d] dark:text-[#f3eee8] leading-relaxed">
              {isDe ? activePost.contentDe : activePost.contentEn}
            </p>
            <div className="pt-3 border-t border-[#786a5e]/12 dark:border-white/10 flex justify-between items-center gap-3">
              <span className="text-[11px] text-[#786f67] dark:text-[#9b9187]">
                SEO: {activePost.seoKeyword}
              </span>
              <PrimaryButton
                type="button"
                onClick={() => {
                  setActivePost(null);
                  openBooking();
                }}
              >
                {isDe ? 'Termin buchen' : 'Book Appointment'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
