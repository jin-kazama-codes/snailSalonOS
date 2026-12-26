import { Language } from '../types';

export function getTodayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}

export function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatCurrency(amount: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCurrencyExact(amount: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(isoDate: string, lang: Language, style: 'short' | 'medium' | 'long' = 'medium'): string {
  if (!isoDate) return '';
  const parts = isoDate.split('T')[0].split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  const locale = lang === 'de' ? 'de-DE' : 'en-GB';
  if (style === 'short') {
    return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(dt);
  }
  if (style === 'long') {
    return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(dt);
  }
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(dt);
}

export function formatWeekdayShort(isoDate: string, lang: Language): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { weekday: 'short' }).format(dt);
}

export function formatMonthYear(isoDate: string, lang: Language): string {
  const [y, m] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { month: 'long', year: 'numeric' }).format(dt);
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function hasTimeOverlap(
  aStart: string,
  aDuration: number,
  bStart: string,
  bDuration: number
): boolean {
  const as = timeToMinutes(aStart);
  const ae = as + aDuration;
  const bs = timeToMinutes(bStart);
  const be = bs + bDuration;
  return as < be && bs < ae;
}

const UNIT_EN_MAP: Record<string, string> = {
  Flasche: 'Bottle',
  Tiegel: 'Jar',
  Tube: 'Tube',
  Liter: 'Liter',
  Dose: 'Tin',
  Pipette: 'Dropper',
  Stück: 'pcs',
  Box: 'Box',
  Rolle: 'Roll',
  Gerät: 'Unit',
  Set: 'Set',
};

export function localizeUnit(unit: string, lang: Language): string {
  if (lang === 'de') return unit;
  return UNIT_EN_MAP[unit] || unit;
}

export function localizeWorkstationName(name: string, lang: Language): string {
  if (lang === 'de') return name;
  return name.replace('Atelier Stuhl', 'Atelier Chair').replace('Stuhl', 'Chair');
}

const WS_NOTES_EN_MAP: Record<string, string> = {
  'Fensterplatz Süd': 'South Window Seat',
  'Lichtbogen-Spiegel': 'Arched Brass Mirror',
  'Ruhige Ecke': 'Quiet Corner',
  'Balayage-Bar': 'Balayage Bar',
  'Tageslichtlampen': 'Daylight Lighting',
  'Facial & LED': 'Facial & LED',
  'Massage & Aromatherapie': 'Massage & Aromatherapy',
  'Maniküre & Pediküre': 'Manicure & Pedicure',
};

export function localizeWorkstationNotes(notes: string | undefined, lang: Language): string {
  if (!notes) return '';
  if (lang === 'de') return notes;
  return WS_NOTES_EN_MAP[notes] || notes;
}

export function localizeCity(city: string, lang: Language): string {
  if (lang === 'de') return city;
  return city.replace(/München/g, 'Munich');
}

const CUSTOMER_NOTES_PAIRS: Array<[string, string]> = [
  ['Bevorzugt kühles Blond, trinkt Hafer-Cappuccino.', 'Prefers cool blonde tones, drinks oat cappuccino.'],
  ['Empfindliche Haut, keine Duftstoffe im Gesicht.', 'Sensitive skin, fragrance-free facial products only.'],
  ['Stammkundin seit 2022.', 'Regular guest since 2022.'],
  ['Mag warmen Ingwertee vor der Massage.', 'Enjoys warm ginger tea before massage.'],
  ['Bevorzugt Beratung auf Englisch.', 'Prefers English consultations.'],
  ['Wünscht weiche Übergänge ohne harte Linien.', 'Prefers soft blends without harsh lines.'],
  ['Nude-Töne bevorzugt (Rosewood 04).', 'Prefers nude nail tones (Rosewood 04).'],
  ['Alle 6 Wochen Ansatzfarbe.', 'Root touch-up every 6 weeks.'],
  ['Bucht häufig freitags vor Events.', 'Often books Fridays ahead of events.'],
  ['Interessiert an Retinol-Pflegeserie.', 'Interested in the retinol skincare line.'],
  ['Liebt ruhige Termine am Vormittag.', 'Loves quiet morning appointments.'],
  ['Schulterverspannung links beachten.', 'Note tension in left shoulder.'],
  ['Balayage Auffrischung ca. alle 4 Monate.', 'Balayage refresh roughly every 4 months.'],
  ['Bucht regelmäßig Kombi-Pakete.', 'Regularly books treatment bundles.'],
  ['Kurz an den Seiten, oben etwas Länge.', 'Short on the sides, a bit of length on top.'],
  ['Kommt immer ab 16:30 Uhr.', 'Always visits from 16:30 onwards.'],
  ['Allergisch auf stark parfümierte Öle.', 'Allergic to heavily scented oils.'],
  ['Warmer Schokoladenton Rezeptur #4B.', 'Warm chocolate tone formula #4B.'],
  ['Kombiniert gern mit Fußmassage.', 'Likes to add a foot massage.'],
  ['Stammkunde bei Maximilian.', 'Regular client of Maximilian.'],
  ['Geschenkgutschein-Liebhaberin.', 'Frequent gift voucher buyer.'],
  ['Reist häufig zwischen Zürich und München.', 'Travels frequently between Zurich and Munich.'],
  ['Bevorzugt kurze eckige Form.', 'Prefers short square nail shape.'],
  ['Keine Duftwachse beim Finish.', 'No scented waxes during finishing.'],
  ['Lockiges Haar — nur trocken schneiden.', 'Curly hair — dry cut only.'],
  ['Bucht vor Urlaubsreisen.', 'Books ahead of holidays.'],
  ['Mag sanfte Beach Waves.', 'Loves soft beach waves.'],
  ['Alle 4 Wochen fest eingeplant.', 'Scheduled regularly every 4 weeks.'],
  ['Fokus auf Pigmentflecken-Reduktion.', 'Focus on pigmentation reduction.'],
  ['Braut-Termin im Sommer geplant.', 'Bridal appointment planned for summer.'],
  ['Sehr dankbar für pünktliche Termine.', 'Very appreciative of on-time appointments.'],
  ['Bevorzugt entspannte Abendtermine.', 'Prefers evening relaxation slots.'],
  ['Kurzes Beratungsgespräch vorab.', 'Brief consultation beforehand.'],
  ['Kommt gern sonnabends vormittags.', 'Likes Saturday morning slots.'],
  ['Wünscht vegane Farbprodukte.', 'Requests vegan colour products.'],
  ['Mag minimalistisches Nageldesign.', 'Likes minimalist nail design.'],
  ['Regelmäßiger Business-Kunde.', 'Regular business client.'],
  ['Seit Eröffnung im Salon.', 'Client since opening day.'],
  ['Studentin, liebt curtain bangs.', 'Student, loves curtain bangs.'],
  ['Bucht immer 2 Behandlungen direkt hintereinander.', 'Always books 2 treatments back-to-back.'],
  ['Schneller Termin zur Mittagszeit.', 'Quick appointment around lunchtime.'],
  ['Reagiert empfindlich auf Hitze.', 'Sensitive to high heat.'],
  ['Lässt sich gern neue Seren zeigen.', 'Enjoys discovering new serums.'],
  ['Geschenk-Abo für Partnerin gebucht.', 'Booked a gift subscription for his partner.'],
];

const CUSTOMER_NOTES_DE_TO_EN = new Map(CUSTOMER_NOTES_PAIRS);
const CUSTOMER_NOTES_EN_TO_DE = new Map(CUSTOMER_NOTES_PAIRS.map(([de, en]) => [en, de]));

export function localizeCustomerNotes(notes: string | undefined, lang: Language): string {
  if (!notes) return '';
  if (lang === 'en') return CUSTOMER_NOTES_DE_TO_EN.get(notes) || notes;
  return CUSTOMER_NOTES_EN_TO_DE.get(notes) || notes;
}

export function downloadCSV(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (v: string | number) => {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
