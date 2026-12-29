import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Instagram,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  Pause,
  Phone,
  Play,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { JobVacancy, ServiceCategory } from '../../types';
import { SALON_IMAGES } from '../../data/assets';
import {
  formatCurrency,
  getTodayISO,
  localizeAddress,
  localizeBranchName,
  localizeCity,
  localizeSalonEmail,
  localizeSalonName,
  localizeSalonPhone,
} from '../../utils/format';
import { getEmploymentLabel } from '../vacancies/VacanciesModule';
import { buildSalonPath, pushAppUrl, SalonSectionId, scrollToSectionId } from '../../utils/routing';
import { getExactServiceImage, isPortraitServiceImage } from '../../utils/serviceImages';
import { EditorialCarousel } from './EditorialCarousel';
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
  rating: number;
  dateDe: string;
  dateEn: string;
  quoteDe: string;
  quoteEn: string;
}

type LegalModalType = 'impressum' | 'privacy' | 'cookies' | 'terms' | null;

const SALON_FILMS: SalonFilm[] = [
  {
    id: 'film-1',
    titleDe: 'Einblick ins Atelier Lumière',
    titleEn: 'Inside Meadow & Co.',
    duration: '01:24',
    captionDe: 'Ruhige Architektur, warmes Tageslicht und zeitlose Handwerkskunst an der Maximilianstraße.',
    captionEn: 'Calm Cotswold stone interiors, warm daylight, and timeless craft on High Street.',
    poster: SALON_IMAGES.editorialHero,
    frames: [
      SALON_IMAGES.editorialHero,
      SALON_IMAGES.editorialSpa,
      SALON_IMAGES.invCottonTowels,
      SALON_IMAGES.invHerbalTea,
    ],
  },
  {
    id: 'film-2',
    titleDe: 'Das Balayage- & Glossing-Ritual',
    titleEn: 'The Signature Balayage Ritual',
    duration: '00:58',
    captionDe: 'Handgemalte Farbverläufe, stärkende Bond-Pflege und natürlicher Glanz Schritt für Schritt.',
    captionEn: 'Hand-painted dimension, bond-repair care, and luminous shine step by step.',
    poster: SALON_IMAGES.serviceBalayage,
    frames: [
      SALON_IMAGES.serviceBalayage,
      SALON_IMAGES.serviceHair,
      SALON_IMAGES.invClearGloss,
      SALON_IMAGES.productCollection,
    ],
  },
  {
    id: 'film-3',
    titleDe: 'Botanisches Spa & Gua Sha',
    titleEn: 'Botanical Facial & Gua Sha',
    duration: '01:12',
    captionDe: 'Entschleunigende Hautpflege-Rituale mit Rosenquarz, Pflanzenölen und Lichttherapie.',
    captionEn: 'Restorative skincare rituals featuring rose quartz, botanical oils, and LED light therapy.',
    poster: SALON_IMAGES.editorialSpa,
    frames: [
      SALON_IMAGES.editorialSpa,
      SALON_IMAGES.serviceSpa,
      SALON_IMAGES.invGuaShaOil,
      SALON_IMAGES.serviceMassage,
    ],
  },
];

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Marieke Lindner',
    serviceDe: 'Atelier Balayage & Glossing',
    serviceEn: 'Meadow Balayage & Gloss',
    rating: 5,
    dateDe: 'vor 4 Tagen',
    dateEn: '4 days ago',
    quoteDe: 'Die natürlichste Balayage, die ich je hatte. Ruhige Atmosphäre, erstklassiger Kaffee und ein wunderschönes Ergebnis.',
    quoteEn: 'The most natural balayage I have ever had. Serene atmosphere, wonderful coffee, and luminous sun-kissed tone.',
  },
  {
    id: 'rev-2',
    author: 'Johanna Berger',
    serviceDe: 'Signaturschnitt & Styling',
    serviceEn: 'Signature Cut & Style',
    rating: 5,
    dateDe: 'vor 1 Woche',
    dateEn: '1 week ago',
    quoteDe: 'Man nimmt sich wirklich Zeit für eine ehrliche Beratung. Der Schnitt fällt auch Wochen später mühelos.',
    quoteEn: 'They truly take the time for an unhurried consultation. My cut still falls effortlessly weeks later.',
  },
  {
    id: 'rev-3',
    author: 'Katharina Fuchs',
    serviceDe: 'Hydra-Glow Gesichtsbehandlung',
    serviceEn: 'Hydra-Glow Facial',
    rating: 5,
    dateDe: 'vor 2 Wochen',
    dateEn: '2 weeks ago',
    quoteDe: 'Meine empfindliche Haut war danach sofort beruhigt und strahlend. Die Online-Buchung war herrlich einfach.',
    quoteEn: 'My sensitive skin felt instantly calm and glowing. Booking online took less than a minute.',
  },
  {
    id: 'rev-4',
    author: 'Sebastian Koch',
    serviceDe: 'Herrenschnitt & Finish',
    serviceEn: 'Men’s Tailored Cut & Finish',
    rating: 5,
    dateDe: 'vor 2 Wochen',
    dateEn: '2 weeks ago',
    quoteDe: 'Präziser Schnitt ohne Hektik. Pünktlich auf die Minute und ein angenehm stilvolles Studio.',
    quoteEn: 'Sharp tailored cut with zero rush. Right on time in a wonderfully calm, tasteful studio.',
  },
  {
    id: 'rev-5',
    author: 'Laura Zimmermann',
    serviceDe: 'Lumière Glow Day',
    serviceEn: 'Cotswold Glow Day',
    rating: 5,
    dateDe: 'vor 3 Wochen',
    dateEn: '3 weeks ago',
    quoteDe: 'Drei perfekte Stunden Auszeit mit Gesichtsbehandlung, Föhnstyling und Shellac. Ein echtes Luxus-Erlebnis.',
    quoteEn: 'Three serene hours combining a facial, blowout, and gel manicure. An unforgettable retreat.',
  },
  {
    id: 'rev-6',
    author: 'Anna-Lena Maier',
    serviceDe: 'Shellac Maniküre',
    serviceEn: 'Gel Polish Manicure',
    rating: 5,
    dateDe: 'vor 1 Monat',
    dateEn: '1 month ago',
    quoteDe: 'Sehr saubere Arbeit und wunderschöne gedeckte Farbtöne. Hält mühelos über zwei Wochen.',
    quoteEn: 'Immaculate cuticle work and curated muted shades. Lasted effortlessly past two weeks.',
  },
];

const GALLERY_ITEMS = [
  { src: SALON_IMAGES.galleryLounge, labelDe: 'Lounge & Tee-Bar · Maximilianstraße', labelEn: 'Flagship Lounge · Burford High Street', tall: true },
  { src: SALON_IMAGES.serviceGloss, labelDe: 'Glossing & Farbtiefe', labelEn: 'Gloss Toner & Shine', tall: false },
  { src: SALON_IMAGES.serviceBridalUpdo, labelDe: 'Braut- & Event-Styling', labelEn: 'Bridal & Editorial Updo', tall: true },
  { src: SALON_IMAGES.servicePedicure, labelDe: 'Botanische Spa-Pediküre', labelEn: 'Botanical Spa Pedicure', tall: false },
  { src: SALON_IMAGES.serviceBlowout, labelDe: 'Luxury Blowout & Wellen', labelEn: 'Luxury Blowout & Waves', tall: false },
  { src: SALON_IMAGES.invRosewaterMist, labelDe: 'Botanische Pflege-Essenzen', labelEn: 'Botanical Apothecary Mist', tall: false },
  { src: SALON_IMAGES.invHairOil, labelDe: 'Kuratierte Haarpflege', labelEn: 'Finishing Hair Elixir', tall: true },
  { src: SALON_IMAGES.invNailPolishIvory, labelDe: 'Gedeckte Farbtöne', labelEn: 'Curated Ivory & Taupe Shades', tall: false },
];

const SOCIAL_POSTS = [
  { src: SALON_IMAGES.serviceBalayage, type: 'reel' as const, filmIdx: 1, likes: '428', captionDe: 'Sanfte Honig-Balayage', captionEn: 'Soft Honey Balayage' },
  { src: SALON_IMAGES.galleryLounge, type: 'reel' as const, filmIdx: 0, likes: '612', captionDe: 'Morgenlicht in der Lounge', captionEn: 'Morning Light in the Lounge' },
  { src: SALON_IMAGES.invBrowTint, type: 'photo' as const, likes: '294', captionDe: 'Natürliches Brow-Lifting', captionEn: 'Natural Brow Lamination' },
  { src: SALON_IMAGES.invHydroMask, type: 'reel' as const, filmIdx: 2, likes: '503', captionDe: 'Hydra-Glow Pflegeritual', captionEn: 'Hydra-Glow Care Ritual' },
  { src: SALON_IMAGES.invNailPolish, type: 'photo' as const, likes: '349', captionDe: 'Elfenbein- & Taupe-Nägel', captionEn: 'Ivory & Warm Taupe Nails' },
  { src: SALON_IMAGES.invRetinolElixir, type: 'photo' as const, likes: '387', captionDe: 'Botanische Pflege-Auswahl', captionEn: 'Botanical Care Edit' },
];

const LIGHTBOX_ITEMS: Array<{ src: string; labelDe: string; labelEn: string }> = [
  ...GALLERY_ITEMS.map(({ src, labelDe, labelEn }) => ({ src, labelDe, labelEn })),
  ...SOCIAL_POSTS.filter((p) => p.type === 'photo').map((p) => ({
    src: p.src,
    labelDe: p.captionDe,
    labelEn: p.captionEn,
  })),
];

const CATEGORY_LABELS: Record<ServiceCategory | 'all' | 'bundles', { de: string; en: string }> = {
  all: { de: 'Alle', en: 'All' },
  bundles: { de: 'Rituale', en: 'Rituals' },
  haircut: { de: 'Haarschnitt', en: 'Haircut' },
  coloring: { de: 'Coloration', en: 'Colouring' },
  styling: { de: 'Styling', en: 'Styling' },
  facial: { de: 'Gesichtspflege', en: 'Facial' },
  skincare: { de: 'Hautpflege', en: 'Skincare' },
  manicure: { de: 'Maniküre', en: 'Manicure' },
  pedicure: { de: 'Pediküre', en: 'Pedicure' },
  massage: { de: 'Massage', en: 'Massage' },
  beauty: { de: 'Kosmetik', en: 'Beauty' },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');
}

export const SalonHomepage: React.FC = () => {
  const {
    data,
    language,
    setLanguage,
    user,
    setPublicScreen,
    previewHome,
    setPreviewHome,
    setAppSurface,
    submitJobApplication,
    showToast,
  } = useSalon();

  const isDe = language === 'de';
  const todayIso = getTodayISO();
  const pageRef = useRef<HTMLDivElement>(null);

  const [category, setCategory] = useState<'all' | 'bundles' | ServiceCategory>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingInit, setBookingInit] = useState<{
    serviceIds?: string[];
    proId?: string;
    promo?: string;
  }>({});
  const [copiedCode, setCopiedCode] = useState(false);

  // Careers / Job Application Modal
  const [applyJob, setApplyJob] = useState<JobVacancy | null>(null);
  const [applyForm, setApplyForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const openVacancies = useMemo(
    () =>
      data.activePlan === 'professional'
        ? (data.vacancies || []).filter((v) => v.status === 'open')
        : [],
    [data.activePlan, data.vacancies]
  );

  // Lightbox (Gallery)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Reel Film Lightbox
  const [activeFilm, setActiveFilm] = useState<SalonFilm | null>(null);
  const [filmPlaying, setFilmPlaying] = useState(true);
  const [filmFrameIdx, setFilmFrameIdx] = useState(0);

  // Reviews
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [newReview, setNewReview] = useState({ author: '', service: '', rating: 5, quote: '' });

  // Legal modal
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!activeFilm || !filmPlaying) return;
    const timer = window.setInterval(() => {
      setFilmFrameIdx((i) => (i + 1) % activeFilm.frames.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [activeFilm, filmPlaying]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % LIGHTBOX_ITEMS.length));
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i === null ? null : (i - 1 + LIGHTBOX_ITEMS.length) % LIGHTBOX_ITEMS.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (els.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    els.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [openVacancies.length]);

  const activeServices = useMemo(() => data.services.filter((s) => s.active), [data.services]);
  const bundleServices = useMemo(() => activeServices.filter((s) => s.isBundle), [activeServices]);

  const serviceCategories = useMemo(() => {
    const cats = new Set<ServiceCategory>();
    activeServices.forEach((s) => cats.add(s.category));
    return ['all', ...(bundleServices.length > 0 ? ['bundles' as const] : []), ...Array.from(cats)] as Array<'all' | 'bundles' | ServiceCategory>;
  }, [activeServices, bundleServices.length]);

  const filteredServices = useMemo(() => {
    if (category === 'all') return activeServices;
    if (category === 'bundles') return bundleServices;
    return activeServices.filter((s) => s.category === category);
  }, [activeServices, bundleServices, category]);

  const featuredOffer = useMemo(
    () =>
      data.offers.find(
        (o) =>
          o.featuredOnWebsite &&
          o.active &&
          (!o.startDate || todayIso >= o.startDate) &&
          (!o.endDate || todayIso <= o.endDate)
      ) ||
      data.offers.find((o) => o.active && (!o.endDate || todayIso <= o.endDate)) ||
      null,
    [data.offers, todayIso]
  );

  const avgRating = useMemo(() => {
    const raw =
      reviews.length === 0
        ? '4.9'
        : (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
    return isDe ? raw.replace('.', ',') : raw;
  }, [reviews, isDe]);

  const openBooking = (opts?: { serviceIds?: string[]; proId?: string; promo?: string }) => {
    setBookingInit(opts || {});
    setBookingOpen(true);
  };

  const handleCopyPromo = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // ignore iframe restriction
    }
    setCopiedCode(true);
    showToast(isDe ? `Code ${code} kopiert` : `Copied ${code}`, 'info');
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleNavTo = (section: SalonSectionId | 'home') => {
    setMobileMenuOpen(false);
    if (section === 'home') {
      pushAppUrl(buildSalonPath());
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    pushAppUrl(buildSalonPath(section));
    scrollToSectionId(section);
  };

  const handleEnterCrm = () => {
    setPreviewHome(false);
    if (user) {
      setAppSurface('crm');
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
        serviceDe: newReview.service.trim() || 'Salonbesuch',
        serviceEn: newReview.service.trim() || 'Salon Visit',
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
    showToast(isDe ? 'Vielen Dank für Ihre Bewertung!' : 'Thank you for your review!', 'success');
  };

  const displaySalonName = localizeSalonName(data.settings.salonName, language);
  const displayAddress = localizeAddress(data.settings.address, language);
  const displayCity = localizeCity(data.settings.city, language);
  const displayPhone = localizeSalonPhone(data.settings.phone, language);
  const displayEmail = localizeSalonEmail(data.settings.email, language);
  const displayTown = isDe
    ? displayCity.replace(/^\d+\s*/, '')
    : displayCity.split(',')[0];

  const mapQuery = encodeURIComponent(`${displaySalonName}, ${displayAddress}, ${displayCity}`);
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const whatsappDigits = displayPhone.replace(/[^\d]/g, '');
  const handleSlug = displaySalonName.toLowerCase().replace(/[^a-z0-9]+/g, '') || (isDe ? 'atelierlumiere' : 'meadowandco');

  const navLinks: Array<{ id: SalonSectionId | 'home'; de: string; en: string }> = [
    { id: 'home', de: 'Start', en: 'Home' },
    { id: 'services', de: 'Leistungen', en: 'Services' },
    { id: 'team', de: 'Unser Team', en: 'Our Team' },
    { id: 'gallery', de: 'Galerie', en: 'Gallery' },
    ...(openVacancies.length > 0 ? [{ id: 'careers' as const, de: 'Karriere', en: 'Careers' }] : []),
    { id: 'about', de: 'Über uns', en: 'About' },
    { id: 'contact', de: 'Kontakt', en: 'Contact' },
  ];

  const getLegalContent = (key: LegalModalType) => {
    const salon = displaySalonName;
    const addr = `${displayAddress}, ${displayCity}`;
    if (key === 'impressum') {
      return {
        title: isDe ? 'Impressum' : 'Legal Notice',
        body: isDe
          ? `Angaben gemäß § 5 TMG:\n\n${salon}\n${addr}\nTelefon: ${displayPhone}\nE-Mail: ${displayEmail}\n\nUmsatzsteuer-ID gemäß § 27 a UStG: DE 314 829 104\nVerantwortlich für den Inhalt nach § 55 Abs. 2 RStV: Geschäftsführung ${salon}.`
          : `Company Details (UK):\n\n${salon}\n${addr}\nPhone: ${displayPhone}\nEmail: ${displayEmail}\n\nVAT Registration No.: GB 418 729 104\nRegistered in England & Wales · ${salon} Ltd.`,
      };
    }
    if (key === 'privacy') {
      return {
        title: isDe ? 'Datenschutzerklärung' : 'Privacy Policy',
        body: isDe
          ? `Der Schutz Ihrer persönlichen Daten hat für ${salon} höchste Priorität. Wir verarbeiten personenbezogene Daten (z. B. Name, E-Mail, Telefonnummer bei Online-Terminbuchungen) ausschließlich gemäß DSGVO zur Durchführung Ihrer Buchung und Kommunikation.\n\nSie haben jederzeit das Recht auf Auskunft, Berichtigung oder Löschung Ihrer Daten. Kontakt: ${displayEmail}.`
          : `Protecting your personal data is our highest priority at ${salon}. Personal details submitted during online booking are processed strictly in accordance with UK GDPR to fulfill your appointment and send requested reminders.\n\nYou have the right to request access, correction, or deletion at any time. Contact: ${displayEmail}.`,
      };
    }
    if (key === 'cookies') {
      return {
        title: isDe ? 'Cookie-Richtlinie' : 'Cookie Policy',
        body: isDe
          ? `Diese Website verwendet ausschließlich technisch notwendige Speichermechanismen (z. B. Ihre Sprachauswahl DE/EN und Ihren Buchungsstatus). Es werden keine Werbe- oder Tracking-Cookies ohne Ihre ausdrückliche Einwilligung gesetzt.`
          : `This website uses strictly necessary local storage (such as your DE/EN language preference and active booking selections). No advertising or third-party tracking cookies are loaded without your explicit consent.`,
      };
    }
    return {
      title: isDe ? 'Allgemeine Geschäftsbedingungen (AGB)' : 'Terms & Conditions',
      body: isDe
        ? `Terminvereinbarungen bei ${salon} sind verbindlich. Kostenfreie Stornierungen oder Umbuchungen sind bis 24 Stunden vor dem gebuchten Termin möglich. Preise verstehen sich inklusive gesetzlicher Mehrwertsteuer (${data.settings.vatRate}%).`
        : `Appointments booked with ${salon} are confirmed upon receipt. Free cancellation or rescheduling is available up to 24 hours before your visit. All listed prices include applicable VAT (${data.settings.vatRate}%).`,
    };
  };

  const showPreviewBanner = Boolean(user && previewHome);

  return (
    <div ref={pageRef} className="salon-editorial-site min-h-screen flex flex-col selection:bg-[#D8C7B4]/60 selection:text-[#252522] pb-20 md:pb-0">
      {/* Subtle Editorial CRM Return Strip (shown when previewing from CRM) */}
      {showPreviewBanner && (
        <div className="fixed top-0 inset-x-0 z-50 h-9 bg-[#252522] text-[#FAF9F6] border-b border-[#A58A6A]/35">
          <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
            <span className="truncate text-[#EAE6DF]">
              {isDe
                ? `Website-Vorschau · Angemeldet als ${user?.name || 'Admin'}`
                : `Website Preview · Signed in as ${user?.name || 'Admin'}`}
            </span>
            <button
              type="button"
              onClick={handleEnterCrm}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF9F6] text-[#252522] hover:bg-[#EAE6DF] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>{isDe ? 'Zurück zum CRM' : 'Back to CRM'}</span>
            </button>
          </div>
        </div>
      )}

      {/* A. Minimal Sticky Editorial Navigation */}
      <header
        className={`fixed ${showPreviewBanner ? 'top-9' : 'top-0'} inset-x-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? 'bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#EAE6DF] shadow-[0_6px_28px_-18px_rgba(37,37,34,0.18)]'
            : 'bg-[#FAF9F6]/88 backdrop-blur-sm border-b border-[#EAE6DF]/70'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-[76px] flex items-center justify-between gap-4">
          {/* Left: Salon Logo */}
          <button
            type="button"
            onClick={() => handleNavTo('home')}
            className="text-left group cursor-pointer shrink-0"
          >
            <span className="font-editorial text-2xl sm:text-[26px] tracking-[0.01em] text-[#252522] block leading-none">
              {displaySalonName}
            </span>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#856B4E] mt-1 block">
              {displayTown}
            </span>
          </button>

          {/* Center: Clean Editorial Nav */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-[#635F59]">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavTo(item.id)}
                className="relative py-1 hover:text-[#252522] transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#A58A6A] after:transition-all after:duration-200 hover:after:w-full"
              >
                {isDe ? item.de : item.en}
              </button>
            ))}
          </nav>

          {/* Right: Language Selector + Book CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center border border-[#EAE6DF] bg-[#FFFFFF] rounded-full p-0.5 text-[11px] font-medium">
              {(['de', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 rounded-full uppercase transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-[#252522] text-[#FFFFFF]'
                      : 'text-[#635F59] hover:text-[#252522]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {user && !showPreviewBanner && (
              <button
                type="button"
                onClick={handleEnterCrm}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D8C7B4] bg-[#FFFFFF] text-[#252522] hover:bg-[#F1EEE8] text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isDe ? 'Zum CRM' : 'Back to CRM'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openBooking()}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full salon-btn-primary text-[13px] cursor-pointer whitespace-nowrap"
            >
              <span>{isDe ? 'Termin buchen' : 'Book Appointment'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={isDe ? 'Menü' : 'Menu'}
              className="lg:hidden p-2 rounded-full border border-[#EAE6DF] bg-[#FFFFFF] text-[#252522] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="salon-modal-panel lg:hidden bg-[#FAF9F6] border-t border-[#EAE6DF] px-6 py-5 space-y-4">
            <div className="flex flex-col space-y-2">
              {navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavTo(item.id)}
                  className="text-left py-2 text-base font-editorial text-[#252522] border-b border-[#EAE6DF]/70 cursor-pointer"
                >
                  {isDe ? item.de : item.en}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openBooking();
              }}
              className="w-full py-3 rounded-full salon-btn-primary text-sm cursor-pointer"
            >
              {isDe ? 'Termin buchen' : 'Book Appointment'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleEnterCrm();
              }}
              className="w-full py-2.5 rounded-full border border-[#D8C7B4] bg-[#FFFFFF] text-[#252522] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {user ? <ArrowLeft className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
              <span>
                {user
                  ? isDe
                    ? 'Zurück zum CRM'
                    : 'Back to CRM'
                  : isDe
                    ? 'Team-Login / CRM'
                    : 'Team Login / CRM'}
              </span>
            </button>
          </div>
        )}
      </header>

      <main className={`flex-1 ${showPreviewBanner ? 'pt-[112px]' : 'pt-[76px]'}`}>
        {/* B. Full-Width Editorial Hero Section */}
        <section className="relative w-full min-h-[78vh] sm:min-h-[82vh] flex items-center justify-center overflow-hidden bg-[#252522]">
          <img
            src={SALON_IMAGES.editorialHero}
            alt={displaySalonName}
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            className="salon-ken-burns absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* Soft warm editorial overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#252522]/45 via-[#252522]/32 to-[#252522]/62" />

          <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 text-center text-[#FFFFFF] py-16">
            <p className="salon-hero-fade text-xs sm:text-[13px] uppercase tracking-[0.28em] text-[#EAE6DF] mb-5">
              {displaySalonName} · {displayTown}
            </p>
            <h1 className="salon-hero-fade font-editorial text-[2.6rem] sm:text-[4rem] lg:text-[5.05rem] font-normal leading-[1.06] tracking-[-0.015em] text-[#FFFFFF]">
              {isDe ? 'Ihre Schönheit. Ihr Moment.' : 'Your Beauty. Your Moment.'}
            </h1>
            <p className="salon-hero-fade-delay mt-6 max-w-xl mx-auto text-sm sm:text-lg font-light text-[#FAF9F6]/92 leading-relaxed">
              {isDe
                ? 'Erleben Sie außergewöhnliche Schönheit, Pflege und Stil in einem Raum, der ganz für Sie gestaltet wurde.'
                : 'Experience exceptional beauty, care and style in a space designed around you.'}
            </p>

            <div className="salon-hero-fade-delay-2 mt-9 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => openBooking()}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#FFFFFF] text-[#252522] text-sm font-medium hover:bg-[#F1EEE8] transition-all shadow-lg cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#A58A6A]" />
                <span>{isDe ? 'Termin buchen' : 'Book an Appointment'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavTo('services')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#FFFFFF]/70 bg-[#252522]/25 backdrop-blur-sm text-[#FFFFFF] text-sm font-medium hover:bg-[#FFFFFF]/15 transition-all cursor-pointer"
              >
                <span>{isDe ? 'Leistungen entdecken' : 'Explore Our Services'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Subtle bottom whisper bar */}
          <div className="absolute bottom-7 inset-x-0 flex justify-center">
            <div className="salon-hero-fade-delay-2 hidden sm:flex items-center gap-6 px-6 py-2.5 rounded-full bg-[#FAF9F6]/94 backdrop-blur-md text-[12px] text-[#252522] border border-[#EAE6DF]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Star className="w-3.5 h-3.5 fill-[#A58A6A] text-[#A58A6A]" />
                {avgRating} {isDe ? 'Google-Bewertungen' : 'Google Reviews'}
              </span>
              <span className="h-3 w-px bg-[#D8C7B4]" />
              <span className="text-[#635F59]">
                {isDe ? 'Mo–Sa' : 'Mon–Sat'} · {data.settings.openingTime}–{data.settings.closingTime}
              </span>
              <span className="h-3 w-px bg-[#D8C7B4]" />
              <button
                type="button"
                onClick={() => handleNavTo('services')}
                className="font-medium text-[#856B4E] hover:underline cursor-pointer"
              >
                {isDe ? 'Nach unten scrollen ↓' : 'Scroll to explore ↓'}
              </button>
            </div>
          </div>
        </section>

        {/* C. Services Section — Two-Way Horizontal Carousel */}
        <section id="services" className="py-20 sm:py-28 bg-[#FAF9F6] overflow-x-clip">
          <div data-reveal className="salon-reveal max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            {/* Optional subtle featured promo strip */}
            {featuredOffer && (
              <div className="mb-12 rounded-2xl bg-[#F1EEE8] border border-[#EAE6DF] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="w-10 h-10 rounded-full bg-[#FFFFFF] border border-[#D8C7B4] flex items-center justify-center text-[#A58A6A] shrink-0">
                    <Tag className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#856B4E] font-medium">
                      {isDe ? 'Aktuelles Angebot' : 'Current Privilege'}
                    </p>
                    <p className="text-sm text-[#252522] font-medium">
                      {isDe ? featuredOffer.titleDe : featuredOffer.titleEn}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleCopyPromo(featuredOffer.code)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFFFF] border border-[#D8C7B4] text-xs font-mono-num font-semibold text-[#252522] hover:border-[#A58A6A] transition-colors cursor-pointer"
                  >
                    <span>{featuredOffer.code}</span>
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-[#A58A6A]" /> : <Copy className="w-3.5 h-3.5 text-[#635F59]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openBooking({ promo: featuredOffer.code })}
                    className="px-4 py-2 rounded-full salon-btn-accent text-xs cursor-pointer whitespace-nowrap"
                  >
                    {isDe ? 'Einlösen' : 'Redeem'}
                  </button>
                </div>
              </div>
            )}

            <EditorialCarousel
              ariaLabel={isDe ? 'Leistungen' : 'Services'}
              prevLabel={isDe ? 'Vorherige Leistungen' : 'Previous services'}
              nextLabel={isDe ? 'Nächste Leistungen' : 'Next services'}
              headerLeft={
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-[#856B4E] font-medium mb-3">
                    {isDe ? 'Unsere Leistungen' : 'Our Services'}
                  </p>
                  <h2 className="font-editorial text-3xl sm:text-[3.05rem] font-normal text-[#252522] leading-[1.12] tracking-[-0.015em]">
                    {isDe ? 'Kuratierte Behandlungen' : 'Signature Treatments'}
                  </h2>
                  {/* Category filter pills */}
                  <div className="flex items-center gap-2 mt-6 overflow-x-auto no-scrollbar pb-1">
                    {serviceCategories.map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#252522] text-[#FFFFFF] border-[#252522]'
                              : 'bg-[#FFFFFF] text-[#635F59] border-[#EAE6DF] hover:border-[#A58A6A] hover:text-[#252522]'
                          }`}
                        >
                          {isDe ? CATEGORY_LABELS[cat].de : CATEGORY_LABELS[cat].en}
                        </button>
                      );
                    })}
                  </div>
                </div>
              }
            >
              {filteredServices.map((srv) => {
                const img = getExactServiceImage(srv);
                const portrait = isPortraitServiceImage(img);
                return (
                  <article
                    key={srv.id}
                    className="snap-start shrink-0 w-[290px] sm:w-[330px] lg:w-[360px] bg-[#FFFFFF] border border-[#EAE6DF] rounded-2xl overflow-hidden flex flex-col group transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(37,37,34,0.28)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#F1EEE8]">
                      <img
                        src={img}
                        alt={isDe ? srv.nameDe : srv.nameEn}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05] ${
                          portrait ? 'object-top' : 'object-center'
                        }`}
                      />
                      {srv.isBundle && (
                        <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#FAF9F6]/94 text-[11px] font-medium text-[#252522] border border-[#D8C7B4]">
                          {isDe ? 'Exklusiv-Paket' : 'Curated Ritual'}
                        </span>
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#856B4E] font-medium mb-1.5">
                          {isDe ? CATEGORY_LABELS[srv.category].de : CATEGORY_LABELS[srv.category].en}
                        </p>
                        <h3 className="font-editorial text-2xl sm:text-[1.618rem] font-normal text-[#252522] leading-snug">
                          {isDe ? srv.nameDe : srv.nameEn}
                        </h3>
                        <p className="mt-2 text-sm text-[#635F59] line-clamp-2 leading-relaxed">
                          {isDe ? srv.descriptionDe : srv.descriptionEn}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#EAE6DF] flex items-center justify-between gap-3">
                        <div>
                          <p className="text-base font-semibold text-[#252522] tabular-nums">
                            {isDe ? 'ab ' : 'from '}
                            {formatCurrency(srv.price, language)}
                          </p>
                          <p className="text-xs text-[#635F59] inline-flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {srv.durationMin} {isDe ? 'Min.' : 'min'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openBooking({ serviceIds: [srv.id] })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full salon-btn-secondary text-xs cursor-pointer"
                        >
                          <span>{isDe ? 'Entdecken' : 'Explore'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </EditorialCarousel>
          </div>
        </section>

        {/* D. Meet Our Professionals — Two-Way Carousel */}
        <section id="team" className="py-20 sm:py-28 bg-[#F1EEE8] overflow-x-clip">
          <div data-reveal className="salon-reveal max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <EditorialCarousel
              ariaLabel={isDe ? 'Unser Team' : 'Our Team'}
              prevLabel={isDe ? 'Vorherige Teammitglieder' : 'Previous team members'}
              nextLabel={isDe ? 'Nächste Teammitglieder' : 'Next team members'}
              headerLeft={
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-[#856B4E] font-medium mb-3">
                    {isDe ? 'Unser Team' : 'Meet Our Professionals'}
                  </p>
                  <h2 className="font-editorial text-3xl sm:text-[3.05rem] font-normal text-[#252522] leading-[1.12] tracking-[-0.015em]">
                    {isDe ? 'Erfahrung trifft Ästhetik' : 'Artists Behind the Craft'}
                  </h2>
                </div>
              }
            >
              {data.professionals.map((pro) => (
                <article
                  key={pro.id}
                  className="snap-start shrink-0 w-[280px] sm:w-[310px] lg:w-[330px] bg-[#FFFFFF] border border-[#EAE6DF] rounded-2xl overflow-hidden flex flex-col group"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#EAE6DF]">
                    {pro.avatar ? (
                      <img
                        src={pro.avatar}
                        alt={pro.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#D8C7B4]/35 font-editorial text-5xl text-[#A58A6A]">
                        {getInitials(pro.name)}
                      </div>
                    )}
                    <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#FAF9F6]/94 text-xs font-medium text-[#252522] inline-flex items-center gap-1 border border-[#EAE6DF]">
                      <Star className="w-3 h-3 fill-[#A58A6A] text-[#A58A6A]" />
                      {isDe ? pro.rating.toFixed(1).replace('.', ',') : pro.rating.toFixed(1)}
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#856B4E] font-medium">
                        {isDe ? pro.jobTitleDe : pro.jobTitleEn}
                      </p>
                      <h3 className="mt-1 font-editorial text-2xl font-normal text-[#252522]">
                        {pro.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#635F59] line-clamp-2 leading-relaxed">
                        {isDe ? pro.bioDe : pro.bioEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBooking({ proId: pro.id })}
                      className="w-full py-2.5 rounded-full salon-btn-secondary text-xs cursor-pointer"
                    >
                      {isDe ? `Bei ${pro.name.split(' ')[0]} buchen` : `Book with ${pro.name.split(' ')[0]}`}
                    </button>
                  </div>
                </article>
              ))}
            </EditorialCarousel>
          </div>
        </section>

        {/* E. Our Salon / Experience — Asymmetric Editorial Grid */}
        <section id="about" className="py-20 sm:py-28 bg-[#FAF9F6]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.618fr] gap-10 lg:gap-16 items-center">
              <div data-reveal className="salon-reveal space-y-6">
                <p className="text-xs uppercase tracking-[0.22em] text-[#856B4E] font-medium">
                  {isDe ? 'Unser Salon' : 'The Country Salon Experience'}
                </p>
                <h2 className="font-editorial text-3xl sm:text-[3.05rem] font-normal text-[#252522] leading-[1.12] tracking-[-0.015em]">
                  {isDe
                    ? 'Mehr als ein Salon. Ein Erlebnis.'
                    : 'More Than a Salon. An Experience.'}
                </h2>
                <p className="text-sm sm:text-base text-[#635F59] leading-relaxed max-w-md">
                  {isDe
                    ? 'Gedämpftes Tageslicht, natürliche Materialien, ruhige Behandlungsräume und ausgewählte botanische Pflege — ein Ort zum Durchatmen mitten in der Stadt.'
                    : 'Soft natural daylight, warm limestone textures, quiet treatment suites, and curated botanical care — an unhurried sanctuary crafted for modern beauty.'}
                </p>

                <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#EAE6DF]">
                  <div>
                    <p className="font-editorial text-3xl text-[#252522] tabular-nums">{data.professionals.length}+</p>
                    <p className="text-xs text-[#635F59] mt-1">{isDe ? 'Experten' : 'Specialists'}</p>
                  </div>
                  <div>
                    <p className="font-editorial text-3xl text-[#252522] tabular-nums">{activeServices.length}</p>
                    <p className="text-xs text-[#635F59] mt-1">{isDe ? 'Rituale' : 'Treatments'}</p>
                  </div>
                  <div>
                    <p className="font-editorial text-3xl text-[#252522] tabular-nums">{avgRating}★</p>
                    <p className="text-xs text-[#635F59] mt-1">{isDe ? 'Bewertung' : 'Rating'}</p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full salon-btn-primary text-sm cursor-pointer"
                  >
                    <span>{isDe ? 'Ihren Moment reservieren' : 'Reserve Your Moment'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Golden-Ratio Asymmetric Editorial Image Grid */}
              <div data-reveal className="salon-reveal salon-reveal-delay-1 grid grid-cols-[1.618fr_1fr] gap-4 sm:gap-5">
                <div className="row-span-2 rounded-2xl overflow-hidden bg-[#F1EEE8] aspect-[4/5] sm:aspect-auto sm:h-full">
                  <img
                    src={SALON_IMAGES.editorialSpa}
                    alt={isDe ? 'Ruhiger Behandlungsraum' : 'Treatment Suite'}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden bg-[#F1EEE8] aspect-[4/3]">
                  <img
                    src={SALON_IMAGES.invCottonTowels}
                    alt={isDe ? 'Naturmaterialien' : 'Natural Towels'}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-700"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden bg-[#F1EEE8] aspect-[4/3]">
                  <img
                    src={SALON_IMAGES.invHerbalTea}
                    alt={isDe ? 'Willkommens-Tee' : 'Herbal Tea Ritual'}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-700"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* F. Image Gallery — Editorial Masonry Grid with Lightbox */}
        <section id="gallery" className="py-20 sm:py-28 bg-[#F1EEE8]">
          <div data-reveal className="salon-reveal max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#856B4E] font-medium mb-3">
                  {isDe ? 'Galerie' : 'Image Gallery'}
                </p>
                <h2 className="font-editorial text-3xl sm:text-[3.05rem] font-normal text-[#252522] leading-[1.12] tracking-[-0.015em]">
                  {isDe ? 'Einblicke & Ergebnisse' : 'Moments of Craft'}
                </h2>
              </div>
              <p className="text-sm text-[#635F59] max-w-xs">
                {isDe
                  ? 'Klicken Sie auf ein Bild für die Großansicht.'
                  : 'Select any photograph to explore in full screen.'}
              </p>
            </div>

            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 sm:gap-5 space-y-4 sm:space-y-5">
              {GALLERY_ITEMS.map((item, idx) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative block w-full overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#EAE6DF] break-inside-avoid cursor-pointer text-left"
                >
                  <img
                    src={item.src}
                    alt={isDe ? item.labelDe : item.labelEn}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.05] ${
                      item.tall ? 'aspect-[3/4]' : 'aspect-[4/3]'
                    }`}
                  />
                  <div className="absolute inset-0 bg-[#252522]/0 group-hover:bg-[#252522]/32 transition-colors duration-300 flex items-end p-4">
                    <span className="text-xs font-medium text-[#FFFFFF] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      {isDe ? item.labelDe : item.labelEn}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* G. Social Media Section — Instagram Editorial Grid */}
        <section className="py-20 sm:py-28 bg-[#FAF9F6]">
          <div data-reveal className="salon-reveal max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#856B4E] font-medium mb-3">
                  @{handleSlug}
                </p>
                <h2 className="font-editorial text-3xl sm:text-[3.05rem] font-normal text-[#252522] leading-[1.12] tracking-[-0.015em]">
                  {isDe ? 'Folgen Sie unserer Reise' : 'Follow Our Beauty Journey'}
                </h2>
              </div>
              <a
                href={`https://instagram.com/${handleSlug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full salon-btn-secondary text-xs self-start sm:self-auto"
              >
                <Instagram className="w-4 h-4 text-[#A58A6A]" />
                <span>{isDe ? 'Folgen' : 'Follow Us'}</span>
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {SOCIAL_POSTS.map((post, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (post.type === 'reel' && typeof post.filmIdx === 'number') {
                      setActiveFilm(SALON_FILMS[post.filmIdx]);
                      setFilmFrameIdx(0);
                      setFilmPlaying(true);
                    } else {
                      const matchIdx = LIGHTBOX_ITEMS.findIndex((g) => g.src === post.src);
                      setLightboxIdx(matchIdx >= 0 ? matchIdx : 0);
                    }
                  }}
                  className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#F1EEE8] border border-[#EAE6DF] cursor-pointer text-left"
                >
                  <img
                    src={post.src}
                    alt={isDe ? post.captionDe : post.captionEn}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#252522]/65 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                  {post.type === 'reel' && (
                    <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF9F6]/90 text-[#252522] flex items-center justify-center shadow-sm">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </span>
                  )}
                  <div className="absolute bottom-3 left-3 right-3 text-[#FFFFFF]">
                    <p className="text-[11px] font-medium truncate">
                      {isDe ? post.captionDe : post.captionEn}
                    </p>
                    <p className="text-[11px] text-[#EAE6DF]/90">♥ {post.likes}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* H. Testimonials Carousel */}
        <section id="reviews" className="py-20 sm:py-28 bg-[#F1EEE8] overflow-x-clip">
          <div data-reveal className="salon-reveal max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <EditorialCarousel
              ariaLabel={isDe ? 'Kundenstimmen' : 'Client Reviews'}
              prevLabel={isDe ? 'Vorherige Bewertung' : 'Previous reviews'}
              nextLabel={isDe ? 'Nächste Bewertung' : 'Next reviews'}
              autoplayMs={6500}
              headerLeft={
                <div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFFFF] border border-[#EAE6DF] text-xs font-medium text-[#252522] mb-4">
                    <Star className="w-3.5 h-3.5 fill-[#A58A6A] text-[#A58A6A]" />
                    <span>
                      {avgRating} / {isDe ? '5,0 · Google-Bewertungen' : '5.0 · Google Reviews'}
                    </span>
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-[3.05rem] font-normal text-[#252522] leading-[1.12] tracking-[-0.015em]">
                    {isDe ? 'Stimmen unserer Gäste' : 'Words From Our Happy Clients'}
                  </h2>
                </div>
              }
            >
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="snap-start shrink-0 w-[300px] sm:w-[360px] lg:w-[400px] bg-[#FFFFFF] border border-[#EAE6DF] rounded-2xl p-7 flex flex-col justify-between gap-6 shadow-[0_8px_28px_-22px_rgba(37,37,34,0.22)]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating ? 'fill-[#A58A6A] text-[#A58A6A]' : 'text-[#EAE6DF]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="font-editorial-italic text-xl sm:text-[22px] text-[#252522] leading-snug">
                      “{isDe ? rev.quoteDe : rev.quoteEn}”
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#EAE6DF]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#F1EEE8] border border-[#D8C7B4] text-[#A58A6A] font-editorial text-sm font-semibold flex items-center justify-center shrink-0">
                        {getInitials(rev.author)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#252522] truncate">{rev.author}</p>
                        <p className="text-[11px] text-[#635F59] truncate">
                          {isDe ? rev.serviceDe : rev.serviceEn}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#635F59] shrink-0">
                      {isDe ? rev.dateDe : rev.dateEn}
                    </span>
                  </div>
                </article>
              ))}
            </EditorialCarousel>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="px-6 py-2.5 rounded-full salon-btn-secondary text-xs cursor-pointer"
              >
                {isDe ? 'Bewertung schreiben' : 'Write a Review'}
              </button>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-[#856B4E] hover:underline px-2 py-2"
              >
                {isDe ? 'Alle Google-Bewertungen ansehen →' : 'Read More Reviews →'}
              </a>
            </div>
          </div>
        </section>

        {/* Careers / Open Vacancies (Professional Package) */}
        {openVacancies.length > 0 && (
          <section id="careers" className="py-20 sm:py-28 bg-[#FAF9F6]">
            <div data-reveal className="salon-reveal max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
              <div className="max-w-2xl mb-12 sm:mb-14">
                <p className="text-xs uppercase tracking-[0.22em] text-[#856B4E] font-medium mb-3">
                  {isDe ? 'Karriere & Offene Stellen' : 'Careers & Vacancies'}
                </p>
                <h2 className="font-editorial text-3xl sm:text-[3.05rem] font-normal text-[#252522] leading-[1.12] tracking-[-0.015em]">
                  {isDe ? 'Werden Sie Teil unseres Handwerks.' : 'Join Our Craft.'}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#635F59] leading-relaxed">
                  {isDe
                    ? 'Wir suchen Menschen mit Leidenschaft für ruhige Ästhetik, ehrliche Beratung und erstklassige Pflege.'
                    : 'We are always pleased to meet thoughtful stylists, colourists, and therapists who share our love of calm craft.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {openVacancies.map((job) => {
                  const branch = data.branches.find((b) => b.id === job.branchId);
                  const title = isDe ? job.titleDe : job.titleEn;
                  const dept = isDe ? job.departmentDe : job.departmentEn;
                  const desc = isDe ? job.descriptionDe : job.descriptionEn;
                  const salary = isDe ? job.salaryRangeDe : job.salaryRangeEn;
                  const reqs = isDe ? job.requirementsDe : job.requirementsEn;

                  return (
                    <article
                      key={job.id}
                      className="bg-[#FFFFFF] border border-[#EAE6DF] rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6 transition-shadow hover:shadow-[0_24px_60px_-28px_rgba(37,37,34,0.14)]"
                    >
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em]">
                          <span className="text-[#856B4E] font-medium">
                            {getEmploymentLabel(job.employmentType, isDe)}
                          </span>
                          <span aria-hidden="true" className="text-[#D8C7B4]">·</span>
                          <span className="text-[#635F59]">
                            {branch ? localizeBranchName(branch.name, language) : displayTown}
                          </span>
                          {job.featured && (
                            <>
                              <span aria-hidden="true" className="text-[#D8C7B4]">·</span>
                              <span className="text-[#252522] font-medium">
                                {isDe ? 'Top-Position' : 'Featured'}
                              </span>
                            </>
                          )}
                        </div>

                        <div>
                          <h3 className="font-editorial text-2xl sm:text-[26px] font-normal text-[#252522] leading-snug">
                            {title}
                          </h3>
                          <p className="text-xs text-[#635F59] mt-1">{dept}</p>
                        </div>

                        <p className="text-sm text-[#635F59] leading-relaxed">{desc}</p>

                        {reqs.length > 0 && (
                          <ul className="space-y-1.5 pt-1">
                            {reqs.slice(0, 3).map((req) => (
                              <li
                                key={req}
                                className="flex items-start gap-2.5 text-xs text-[#252522]/85 leading-relaxed"
                              >
                                <span className="w-1 h-1 rounded-full bg-[#A58A6A] shrink-0 mt-1.5" />
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="pt-5 border-t border-[#EAE6DF] flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xs font-medium text-[#252522]">
                          {salary || (isDe ? 'Attraktive Vergütung' : 'Competitive package')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setApplyJob(job);
                            setApplyForm({ name: '', email: '', phone: '', message: '' });
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full salon-btn-primary text-xs font-medium cursor-pointer"
                        >
                          <span>{isDe ? 'Jetzt bewerben' : 'Apply Now'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* I. Prominent Appointment Booking CTA */}
        <section className="relative py-24 sm:py-32 overflow-hidden bg-[#252522]">
          <img
            src={SALON_IMAGES.ctaSanctuary}
            alt={displaySalonName}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="salon-ken-burns absolute inset-0 w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-[#252522]/48" />
          <div data-reveal className="salon-reveal relative z-10 max-w-2xl mx-auto px-6 text-center text-[#FFFFFF]">
            <p className="text-xs uppercase tracking-[0.26em] text-[#D8C7B4] mb-4">
              {displaySalonName}
            </p>
            <h2 className="font-editorial text-3xl sm:text-[3.05rem] font-normal leading-tight">
              {isDe
                ? 'Bereit für Ihre nächste Veränderung?'
                : 'Ready for Your Next Transformation?'}
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#FAF9F6]/88 leading-relaxed">
              {isDe
                ? 'Buchen Sie Ihren Wunschtermin online und überlassen Sie den Rest unserem erfahrenen Team.'
                : 'Book your appointment and let our professionals take care of the rest.'}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => openBooking()}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FFFFFF] text-[#252522] text-sm font-medium hover:bg-[#F1EEE8] transition-all cursor-pointer"
              >
                <span>{isDe ? 'Termin buchen' : 'Book an Appointment'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleNavTo('contact')}
                className="px-7 py-3.5 rounded-full border border-[#FFFFFF]/70 text-[#FFFFFF] text-sm font-medium hover:bg-[#FFFFFF]/12 transition-colors cursor-pointer"
              >
                {isDe ? 'Kontakt' : 'Contact Us'}
              </button>
            </div>
          </div>
        </section>

        {/* J. Location & Google Maps */}
        <section id="contact" className="py-20 sm:py-28 bg-[#FAF9F6]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-[1.618fr_1fr] gap-8 lg:gap-12 items-stretch">
              {/* Left: Live Embedded Google Map */}
              <div data-reveal className="salon-reveal min-h-[340px] sm:min-h-[420px] rounded-2xl overflow-hidden border border-[#EAE6DF] bg-[#F1EEE8]">
                <iframe
                  title={displaySalonName}
                  src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                  className="w-full h-full min-h-[340px] border-0 grayscale-[20%] contrast-[0.96]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Right: Address & Hours Card */}
              <div data-reveal className="salon-reveal salon-reveal-delay-1 bg-[#FFFFFF] border border-[#EAE6DF] rounded-2xl p-8 sm:p-10 flex flex-col justify-between gap-8">
                <div className="space-y-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-[#856B4E] font-medium mb-2">
                      {isDe ? 'Standort & Kontakt' : 'Visit Us'}
                    </p>
                    <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#252522]">
                      {displaySalonName}
                    </h2>
                  </div>

                  <div className="space-y-4 text-sm text-[#252522]">
                    <div className="flex items-start gap-3.5">
                      <MapPin className="w-4 h-4 text-[#A58A6A] shrink-0 mt-1" />
                      <div>
                        <p className="font-medium">{displayAddress}</p>
                        <p className="text-[#635F59]">{displayCity}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3.5">
                      <Phone className="w-4 h-4 text-[#A58A6A] shrink-0" />
                      <a href={`tel:${displayPhone}`} className="hover:text-[#856B4E] transition-colors">
                        {displayPhone}
                      </a>
                    </div>
                    <div className="flex items-center gap-3.5">
                      <Mail className="w-4 h-4 text-[#A58A6A] shrink-0" />
                      <a href={`mailto:${displayEmail}`} className="hover:text-[#856B4E] transition-colors">
                        {displayEmail}
                      </a>
                    </div>
                    <div className="flex items-start gap-3.5">
                      <Clock className="w-4 h-4 text-[#A58A6A] shrink-0 mt-1" />
                      <div>
                        <p className="font-medium">
                          {isDe ? 'Montag – Samstag' : 'Monday – Saturday'}: {data.settings.openingTime} – {data.settings.closingTime}
                        </p>
                        <p className="text-[#635F59]">{isDe ? 'Sonntag: Geschlossen' : 'Sunday: Closed'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-4 border-t border-[#EAE6DF]">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full salon-btn-primary text-xs"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{isDe ? 'Route planen' : 'Get Directions'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="px-6 py-3 rounded-full salon-btn-secondary text-xs cursor-pointer"
                  >
                    {isDe ? 'Termin buchen' : 'Book Now'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* K. Minimal Premium Footer */}
      <footer className="bg-[#F1EEE8] border-t border-[#EAE6DF] text-[#252522]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#EAE6DF]">
            <div className="lg:col-span-4 space-y-4">
              <p className="font-editorial text-3xl text-[#252522]">{displaySalonName}</p>
              <p className="text-sm text-[#635F59] leading-relaxed max-w-xs">
                {isDe ? data.settings.taglineDe : data.settings.taglineEn}
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={`https://instagram.com/${handleSlug}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full border border-[#D8C7B4] bg-[#FFFFFF] flex items-center justify-center text-[#252522] hover:border-[#A58A6A] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-full border border-[#D8C7B4] bg-[#FFFFFF] flex items-center justify-center text-[#252522] hover:border-[#A58A6A] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3 text-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-[#856B4E] font-medium">
                {isDe ? 'Navigation' : 'Explore'}
              </p>
              <div className="flex flex-col space-y-2 text-[#635F59]">
                {navLinks.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavTo(item.id)}
                    className="text-left hover:text-[#252522] transition-colors cursor-pointer"
                  >
                    {isDe ? item.de : item.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3 text-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-[#856B4E] font-medium">
                {isDe ? 'Beliebte Leistungen' : 'Services'}
              </p>
              <div className="flex flex-col space-y-2 text-[#635F59]">
                {activeServices.slice(0, 5).map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => openBooking({ serviceIds: [srv.id] })}
                    className="text-left hover:text-[#252522] transition-colors cursor-pointer"
                  >
                    {isDe ? srv.nameDe : srv.nameEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3 text-sm text-[#635F59]">
              <p className="text-xs uppercase tracking-[0.18em] text-[#856B4E] font-medium">
                {isDe ? 'Kontakt & Zeiten' : 'Contact & Hours'}
              </p>
              <p>{displayAddress}</p>
              <p>{displayCity}</p>
              <p>{displayPhone}</p>
              <p>{displayEmail}</p>
              <p className="pt-1 text-[#252522]">
                {isDe ? 'Mo–Sa' : 'Mon–Sat'}: {data.settings.openingTime} – {data.settings.closingTime}
              </p>
            </div>
          </div>

          <div className="pt-7 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[#635F59]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-[#252522] cursor-pointer">
                {isDe ? 'Datenschutz' : 'Privacy Policy'}
              </button>
              <button type="button" onClick={() => setLegalModal('impressum')} className="hover:text-[#252522] cursor-pointer">
                {isDe ? 'Impressum' : 'Legal Notice'}
              </button>
              <button type="button" onClick={() => setLegalModal('cookies')} className="hover:text-[#252522] cursor-pointer">
                {isDe ? 'Cookie-Richtlinie' : 'Cookie Policy'}
              </button>
              <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-[#252522] cursor-pointer">
                {isDe ? 'AGB' : 'Terms & Conditions'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleEnterCrm}
                className="inline-flex items-center gap-1.5 text-[#635F59] hover:text-[#252522] cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>{user ? (isDe ? 'Zum CRM' : 'Salon CRM') : isDe ? 'Team-Login' : 'Team Login'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewHome(false);
                  setAppSurface('salonos');
                }}
                className="text-[#856B4E] hover:underline cursor-pointer"
              >
                SalonOS
              </button>
              <span>© 2026 {displaySalonName}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button (desktop & tablet) */}
      <a
        href={`https://wa.me/${whatsappDigits}`}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="hidden sm:flex fixed bottom-6 right-6 z-30 w-13 h-13 rounded-full bg-[#252522] text-[#FFFFFF] shadow-xl items-center justify-center hover:bg-[#A58A6A] transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
      </a>

      {/* Mobile Sticky Book Appointment Bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF9F6]/96 backdrop-blur-md border-t border-[#EAE6DF] px-4 py-3 flex items-center gap-2.5">
        <a
          href={`tel:${displayPhone}`}
          aria-label={isDe ? 'Anrufen' : 'Call'}
          className="w-11 h-11 rounded-full border border-[#D8C7B4] bg-[#FFFFFF] flex items-center justify-center text-[#252522] shrink-0"
        >
          <Phone className="w-4 h-4" />
        </a>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={isDe ? 'Route' : 'Directions'}
          className="w-11 h-11 rounded-full border border-[#D8C7B4] bg-[#FFFFFF] flex items-center justify-center text-[#252522] shrink-0"
        >
          <MapPin className="w-4 h-4" />
        </a>
        <button
          type="button"
          onClick={() => openBooking()}
          className="flex-1 h-11 rounded-full salon-btn-primary text-sm cursor-pointer"
        >
          {isDe ? 'Termin buchen' : 'Book Appointment'}
        </button>
      </div>

      {/* Booking Drawer (Light Editorial Variant) */}
      <PublicBookingDrawer
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialServiceIds={bookingInit.serviceIds}
        initialProId={bookingInit.proId}
        initialPromoCode={bookingInit.promo}
        onEnterCrm={handleEnterCrm}
      />

      {/* Full-Screen Gallery Lightbox */}
      {lightboxIdx !== null && (
        <div
          className="salon-modal-backdrop fixed inset-0 z-50 bg-[#252522]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label={isDe ? 'Schließen' : 'Close'}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-[#FFFFFF]/12 text-[#FFFFFF] hover:bg-[#FFFFFF]/25 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx - 1 + LIGHTBOX_ITEMS.length) % LIGHTBOX_ITEMS.length);
            }}
            aria-label={isDe ? 'Vorheriges Bild' : 'Previous image'}
            className="hidden sm:flex absolute left-6 w-11 h-11 rounded-full bg-[#FFFFFF]/12 text-[#FFFFFF] hover:bg-[#FFFFFF]/25 items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % LIGHTBOX_ITEMS.length);
            }}
            aria-label={isDe ? 'Nächstes Bild' : 'Next image'}
            className="hidden sm:flex absolute right-6 w-11 h-11 rounded-full bg-[#FFFFFF]/12 text-[#FFFFFF] hover:bg-[#FFFFFF]/25 items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="salon-modal-panel max-w-4xl w-full text-center" onClick={(e) => e.stopPropagation()}>
            <img
              key={lightboxIdx}
              src={LIGHTBOX_ITEMS[lightboxIdx].src}
              alt={isDe ? LIGHTBOX_ITEMS[lightboxIdx].labelDe : LIGHTBOX_ITEMS[lightboxIdx].labelEn}
              referrerPolicy="no-referrer"
              className="salon-image-fade mx-auto max-h-[80vh] w-auto rounded-xl object-contain"
            />
            <p className="mt-4 font-editorial text-lg text-[#FAF9F6]">
              {isDe ? LIGHTBOX_ITEMS[lightboxIdx].labelDe : LIGHTBOX_ITEMS[lightboxIdx].labelEn}
            </p>
          </div>
        </div>
      )}

      {/* Reel / Film Lightbox */}
      {activeFilm && (
        <div
          className="salon-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#252522]/88 backdrop-blur-sm"
          onClick={() => setActiveFilm(null)}
        >
          <div
            className="salon-modal-panel relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#252522] text-[#FFFFFF] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveFilm(null)}
              aria-label={isDe ? 'Schließen' : 'Close'}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 hover:bg-black/75 text-white cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="relative aspect-[16/9] overflow-hidden bg-black">
              <img
                key={filmFrameIdx}
                src={activeFilm.frames[filmFrameIdx]}
                alt={isDe ? activeFilm.titleDe : activeFilm.titleEn}
                referrerPolicy="no-referrer"
                className="salon-image-fade w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-3">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#D8C7B4]">{activeFilm.duration}</p>
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#FFFFFF]">
                      {isDe ? activeFilm.titleDe : activeFilm.titleEn}
                    </h3>
                    <p className="text-xs text-white/80 mt-0.5 max-w-xl">
                      {isDe ? activeFilm.captionDe : activeFilm.captionEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFilmPlaying((p) => !p)}
                    className="w-11 h-11 rounded-full bg-[#FFFFFF] text-[#252522] flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label={
                      filmPlaying
                        ? isDe
                          ? 'Pausieren'
                          : 'Pause'
                        : isDe
                        ? 'Abspielen'
                        : 'Play'
                    }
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
                      className={`h-1 rounded-full cursor-pointer ${
                        idx === filmFrameIdx ? 'bg-[#D8C7B4]' : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Write a Review Modal (Editorial light style) */}
      {reviewModalOpen && (
        <div
          className="salon-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#252522]/55 backdrop-blur-sm"
          onClick={() => setReviewModalOpen(false)}
        >
          <div
            className="salon-modal-panel w-full max-w-md rounded-2xl bg-[#FFFFFF] border border-[#EAE6DF] p-7 text-[#252522] shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl">
                {isDe ? 'Bewertung hinterlassen' : 'Leave a Review'}
              </h3>
              <button type="button" onClick={() => setReviewModalOpen(false)} className="p-1.5 text-[#635F59] hover:text-[#252522] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setNewReview({ ...newReview, rating: n })} className="p-1 cursor-pointer">
                    <Star className={`w-6 h-6 ${n <= newReview.rating ? 'text-[#A58A6A] fill-[#A58A6A]' : 'text-[#EAE6DF]'}`} />
                  </button>
                ))}
              </div>
            </div>
            <input
              value={newReview.author}
              onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
              placeholder={isDe ? 'Ihr Name *' : 'Your Name *'}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-sm text-[#252522] outline-none focus:border-[#856B4E]"
            />
            <input
              value={newReview.service}
              onChange={(e) => setNewReview({ ...newReview, service: e.target.value })}
              placeholder={isDe ? 'Behandlung (optional)' : 'Treatment (optional)'}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-sm text-[#252522] outline-none focus:border-[#856B4E]"
            />
            <textarea
              rows={3}
              value={newReview.quote}
              onChange={(e) => setNewReview({ ...newReview, quote: e.target.value })}
              placeholder={isDe ? 'Ihre Erfahrung *' : 'Your experience *'}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-sm text-[#252522] outline-none focus:border-[#856B4E]"
            />
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setReviewModalOpen(false)} className="px-5 py-2.5 rounded-full salon-btn-secondary text-xs cursor-pointer">
                {isDe ? 'Abbrechen' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleAddReview}
                disabled={!newReview.author.trim() || !newReview.quote.trim()}
                className="px-5 py-2.5 rounded-full salon-btn-primary text-xs disabled:opacity-45 cursor-pointer"
              >
                {isDe ? 'Veröffentlichen' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Configurable Legal Modal */}
      {legalModal && (() => {
        const doc = getLegalContent(legalModal);
        return (
          <div
            className="salon-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#252522]/55 backdrop-blur-sm"
            onClick={() => setLegalModal(null)}
          >
            <div
              className="salon-modal-panel w-full max-w-lg rounded-2xl bg-[#FFFFFF] border border-[#EAE6DF] p-7 text-[#252522] shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-3">
                <h3 className="font-editorial text-2xl">{doc.title}</h3>
                <button type="button" onClick={() => setLegalModal(null)} className="p-1.5 text-[#635F59] hover:text-[#252522] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#635F59] leading-relaxed whitespace-pre-line">{doc.body}</p>
              <div className="pt-2 flex justify-end">
                <button type="button" onClick={() => setLegalModal(null)} className="px-5 py-2 rounded-full salon-btn-primary text-xs cursor-pointer">
                  {isDe ? 'Schließen' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* Job Application Modal */}
      {applyJob && (
        <div
          className="salon-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#252522]/55 backdrop-blur-sm"
          onClick={() => setApplyJob(null)}
        >
          <form
            className="salon-modal-panel w-full max-w-lg rounded-2xl bg-[#FFFFFF] border border-[#EAE6DF] p-7 text-[#252522] shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!applyForm.name.trim() || !applyForm.email.trim()) return;
              submitJobApplication({
                jobId: applyJob.id,
                name: applyForm.name.trim(),
                email: applyForm.email.trim(),
                phone: applyForm.phone.trim() || undefined,
                message: applyForm.message.trim() || undefined,
              });
              setApplyJob(null);
            }}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EAE6DF] pb-3.5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#856B4E] font-medium mb-1">
                  {isDe ? 'Kurzbewerbung' : 'Quick Application'}
                </p>
                <h3 className="font-editorial text-2xl leading-snug">
                  {isDe ? applyJob.titleDe : applyJob.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApplyJob(null)}
                className="p-1.5 text-[#635F59] hover:text-[#252522] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs text-[#635F59] mb-1">
                  {isDe ? 'Vollständiger Name *' : 'Full Name *'}
                </label>
                <input
                  required
                  value={applyForm.name}
                  onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm border border-[#EAE6DF] bg-[#FAF9F6] text-[#252522] focus:outline-none focus:border-[#856B4E]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#635F59] mb-1">
                    {isDe ? 'E-Mail-Adresse *' : 'Email Address *'}
                  </label>
                  <input
                    required
                    type="email"
                    value={applyForm.email}
                    onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm border border-[#EAE6DF] bg-[#FAF9F6] text-[#252522] focus:outline-none focus:border-[#856B4E]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#635F59] mb-1">
                    {isDe ? 'Telefon (optional)' : 'Phone (optional)'}
                  </label>
                  <input
                    value={applyForm.phone}
                    onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm border border-[#EAE6DF] bg-[#FAF9F6] text-[#252522] focus:outline-none focus:border-[#856B4E]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#635F59] mb-1">
                  {isDe
                    ? 'Kurze Vorstellung oder Portfolio-Link'
                    : 'Short note or portfolio link'}
                </label>
                <textarea
                  rows={3}
                  value={applyForm.message}
                  onChange={(e) => setApplyForm({ ...applyForm, message: e.target.value })}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm border border-[#EAE6DF] bg-[#FAF9F6] text-[#252522] focus:outline-none focus:border-[#856B4E]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setApplyJob(null)}
                className="px-5 py-2.5 rounded-full border border-[#EAE6DF] text-xs font-medium text-[#252522] hover:bg-[#F1EEE8] cursor-pointer"
              >
                {isDe ? 'Abbrechen' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={!applyForm.name.trim() || !applyForm.email.trim()}
                className="px-6 py-2.5 rounded-full salon-btn-primary text-xs font-medium disabled:opacity-45 cursor-pointer"
              >
                {isDe ? 'Bewerbung absenden' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
