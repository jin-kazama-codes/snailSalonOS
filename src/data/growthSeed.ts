import { AeoFaqItem, AutomationRule, BlogPost } from '../types';
import { SALON_IMAGES } from './assets';
import { SALONOS_ASSETS } from '../config/salonosConfig';

export const INITIAL_CUSTOM_DOMAIN = 'atelier-lumiere.de';

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    titleDe: 'Balayage-Pflegeguide: So bleibt Ihr Farbverlauf monatelang brillant',
    titleEn: 'Balayage Care Guide: Keeping Your Colour Luminous for Months',
    excerptDe:
      'Sanfte sulfatfreie Reinigung, kühle Glossing-Rituale und gezielter Hitzeschutz sorgen für weiche Übergänge ohne Gelbstich.',
    excerptEn:
      'Gentle sulphate-free cleansing, toning gloss refreshes, and heat protection keep hand-painted colour soft and luminous.',
    contentDe:
      'Eine handgemalte Balayage lebt von weichen Kontrasten und gesundem Glanz. Zwischen Ihren Salonterminen empfehlen unsere Coloristen im Atelier Lumière eine sulfatfreie Pflege, einmal wöchentlich eine tiefenwirksame Bond-Repair-Maske sowie einen leichten UV- und Hitzeschutz vor dem Föhnen. Nach acht bis zehn Wochen frischt ein schnelles Clear- oder Ton-Glossing den Glanz auf, ohne die Haarstruktur erneut aufzuhellen.',
    contentEn:
      'Hand-painted balayage thrives on soft contrast and healthy mirror shine. Between studio visits, our colourists at Atelier Lumière recommend sulphate-free cleansing, a weekly bond-repair mask, and lightweight heat and UV protection prior to styling. After eight to ten weeks, an express gloss refresh restores vibrancy without requiring full lightening.',
    categoryDe: 'Coloration & Pflege',
    categoryEn: 'Colour & Care',
    authorName: 'Sophia Richter',
    readTimeMin: 4,
    publishDate: '2026-04-12',
    status: 'published',
    imageUrl: SALON_IMAGES.serviceBalayage,
    seoKeyword: 'Balayage Pflege München',
  },
  {
    id: 'blog-2',
    titleDe: 'Hydra-Glow & Gua Sha: Wann sich ein botanisches Facial wirklich lohnt',
    titleEn: 'Hydra-Glow & Gua Sha: When a Botanical Facial Makes the Difference',
    excerptDe:
      'Wie sanfte Lymphdrainage, Rosenquarz und LED-Lichttherapie gestresste Stadthaut beruhigen und neue Ausstrahlung schenken.',
    excerptEn:
      'How gentle lymphatic drainage, rose quartz, and LED light therapy soothe stressed city skin and restore clarity.',
    contentDe:
      'Trockene Heizungsluft, Stress und Umweltbelastungen schwächen die Hautbarriere. Unser 75-minütiges Hydra-Glow Facial kombiniert eine milde Enzymreinigung mit botanischen Pflanzenölen, langsamer Gua-Sha-Lymphdrainage und beruhigender LED-Lichttherapie. Besonders vor wichtigen Anlässen oder zum Jahreszeitenwechsel wirkt das Hautbild sichtbar entspannter und ausgeglichener.',
    contentEn:
      'Seasonal shifts, urban air, and daily stress can deplete the skin barrier. Our 75-minute Hydra-Glow Facial pairs gentle enzyme cleansing with cold-pressed botanical oils, slow rose-quartz Gua Sha drainage, and soothing LED light therapy. Ideal ahead of special occasions or as a monthly restorative reset.',
    categoryDe: 'Skincare & Spa',
    categoryEn: 'Skincare & Spa',
    authorName: 'Amélie Laurent',
    readTimeMin: 3,
    publishDate: '2026-04-06',
    status: 'published',
    imageUrl: SALON_IMAGES.serviceSpa,
    seoKeyword: 'Botanical Facial München',
  },
  {
    id: 'blog-3',
    titleDe: 'Die richtige Schnitttechnik für feines Haar: Volumen ohne tägliches Styling',
    titleEn: 'Precision Cutting for Fine Hair: Effortless Volume Every Morning',
    excerptDe:
      'Warum saubere Linien und feine Innenstufen mehr Fülle erzeugen als starkes Ausdünnen.',
    excerptEn:
      'Why clean perimeter geometry and subtle internal layering create fuller movement than heavy texturizing.',
    contentDe:
      'Bei feinem Haar zählt jeder Millimeter der Schnittlinie. Statt die Spitzen übermäßig auszudünnen, arbeiten unsere Stylisten mit einer stabilen Grundlinie und gezielt platzierten Innenstufen. So entsteht natürliche Bewegung direkt nach dem Lufttrocknen – und der Schnitt behält auch nach sechs bis acht Wochen seine klare Form.',
    contentEn:
      'Fine hair responds best to architectural precision. Instead of over-thinning the ends, our stylists build a soft, dense baseline paired with discreet internal layering. The result moves naturally even when air-dried and grows out cleanly over six to eight weeks.',
    categoryDe: 'Haarschnitt',
    categoryEn: 'Haircut',
    authorName: 'Lukas Schneider',
    readTimeMin: 3,
    publishDate: '2026-04-18',
    status: 'scheduled',
    imageUrl: SALON_IMAGES.serviceHair,
    seoKeyword: 'Haarschnitt feines Haar München',
  },
];

export const INITIAL_AUTOMATIONS: AutomationRule[] = [
  {
    id: 'auto-reminder',
    agentFirstName: 'Lina',
    agentAvatar: SALONOS_ASSETS.agentReminder,
    channel: 'whatsapp',
    titleDe: 'KI-Terminerinnerungen (48h vorher)',
    titleEn: 'AI Appointment Reminders (48h prior)',
    descriptionDe:
      'Sendet 48 Stunden vor jedem bestätigten Termin eine freundliche Erinnerung mit Bestätigungs- oder Umbuchungslink.',
    descriptionEn:
      'Sends a polite reminder 48 hours before every confirmed booking with quick confirm or reschedule options.',
    triggerLabelDe: '48 h vor Termin',
    triggerLabelEn: '48 h before booking',
    enabled: true,
    sentCount: 142,
    lastRunAt: '2026-04-14T08:15:00.000Z',
  },
  {
    id: 'auto-wa-followup',
    agentFirstName: 'Mila',
    agentAvatar: SALONOS_ASSETS.agentFollowup,
    channel: 'whatsapp',
    titleDe: 'WhatsApp Follow-up nach dem Besuch',
    titleEn: 'WhatsApp Post-Visit Follow-up',
    descriptionDe:
      'Bedankt sich automatisch nach Abschluss der Behandlung und teilt passende Pflegetipps per WhatsApp.',
    descriptionEn:
      'Follows up warmly after completed appointments with tailored aftercare notes via WhatsApp.',
    triggerLabelDe: '24 h nach Abschluss',
    triggerLabelEn: '24 h after visit',
    enabled: true,
    sentCount: 89,
    lastRunAt: '2026-04-14T09:05:00.000Z',
  },
  {
    id: 'auto-email-followup',
    agentFirstName: 'Mila',
    agentAvatar: SALONOS_ASSETS.agentFollowup,
    channel: 'email',
    titleDe: 'E-Mail Follow-up & Pflegeguide',
    titleEn: 'Email Follow-up & Aftercare Guide',
    descriptionDe:
      'Versendet eine stilvolle Nachfass-E-Mail mit Zahlungsbeleg, Pflegehinweisen und direktem Folgebuchungs-Link.',
    descriptionEn:
      'Delivers a refined follow-up email with receipt summary, care tips, and a direct rebooking link.',
    triggerLabelDe: 'Nach Check-out',
    triggerLabelEn: 'Post checkout',
    enabled: true,
    sentCount: 118,
    lastRunAt: '2026-04-13T18:40:00.000Z',
  },
  {
    id: 'auto-review',
    agentFirstName: 'Mila',
    agentAvatar: SALONOS_ASSETS.agentFollowup,
    channel: 'review',
    titleDe: 'Automatisierte Google-Bewertungsanfragen',
    titleEn: 'Automated Google Review Requests',
    descriptionDe:
      'Lädt zufriedene Kundinnen und Kunden nach abgeschlossenen Besuchen höflich zu einer Google-Bewertung ein.',
    descriptionEn:
      'Politely invites satisfied guests after completed visits to leave a verified Google review.',
    triggerLabelDe: '3 Tage nach Besuch',
    triggerLabelEn: '3 days post-visit',
    enabled: true,
    sentCount: 64,
    lastRunAt: '2026-04-13T15:00:00.000Z',
  },
  {
    id: 'auto-reengage',
    agentFirstName: 'Mila',
    agentAvatar: SALONOS_ASSETS.agentFollowup,
    channel: 'email',
    titleDe: 'Kunden-Reaktivierung (60+ Tage)',
    titleEn: 'Client Re-engagement (60+ days)',
    descriptionDe:
      'Erkennt inaktive Stammgäste nach mehr als 60 Tagen und sendet eine persönliche Einladung zurück ins Studio.',
    descriptionEn:
      'Detects clients who have not visited in over 60 days and invites them back with a tailored note.',
    triggerLabelDe: '> 60 Tage ohne Besuch',
    triggerLabelEn: '> 60 days inactive',
    enabled: false,
    sentCount: 27,
    lastRunAt: '2026-04-10T10:00:00.000Z',
  },
];

export const INITIAL_AEO_FAQS: AeoFaqItem[] = [
  {
    id: 'aeo-1',
    questionDe: 'Wie kann ich im Atelier Lumière online buchen und bezahlen?',
    questionEn: 'How can I book and pay online at Atelier Lumière?',
    answerDe:
      'Wählen Sie direkt auf unserer Website Ihre gewünschten Behandlungen, Ihren Wunschtermin und optional Ihren Stylisten. Sie können sicher per Karte, Apple/Google Pay, SEPA oder erst im Salon bezahlen.',
    answerEn:
      'Select your treatments, preferred specialist, and live available time slot directly on our website. Pay securely by card, Apple/Google Pay, SEPA transfer, or in person at the salon.',
  },
  {
    id: 'aeo-2',
    questionDe: 'Wie weit im Voraus erhalte ich eine Terminerinnerung?',
    questionEn: 'When do I receive an appointment reminder?',
    answerDe:
      'Auf Wunsch erhalten Sie 48 Stunden vor Ihrem Termin eine automatische Erinnerung per WhatsApp oder E-Mail, sodass Sie ganz entspannt bestätigen oder umbuchen können.',
    answerEn:
      'When opted in, you receive an automatic reminder 48 hours prior to your visit via WhatsApp or email, making it effortless to confirm or reschedule.',
  },
  {
    id: 'aeo-3',
    questionDe: 'Bietet das Studio Rabatte für Neukunden oder Pakete an?',
    questionEn: 'Do you offer first-visit discounts or treatment bundles?',
    answerDe:
      'Ja. Mit dem Code LUMIERE15 erhalten Neukunden 15% auf den ersten Besuch. Zusätzlich bieten unsere kuratierten Glow-Pakete einen transparenten Preisvorteil gegenüber Einzelbuchungen.',
    answerEn:
      'Yes. New guests enjoy 15% off with code LUMIERE15. Our curated multi-treatment bundles also include built-in savings compared to booking treatments separately.',
  },
  {
    id: 'aeo-4',
    questionDe: 'Wo befindet sich Atelier Lumière und wie sind die Öffnungszeiten?',
    questionEn: 'Where is Atelier Lumière located and what are your hours?',
    answerDe:
      'Sie finden uns in der Maximilianstraße 42, München. Wir haben Montag bis Samstag von 09:00 bis 20:00 Uhr geöffnet.',
    answerEn:
      'You will find us at Maximilianstraße 42, Munich. We are open Monday through Saturday from 09:00 to 20:00.',
  },
];
