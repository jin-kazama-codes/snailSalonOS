import {
  Appointment,
  AuthUser,
  BookingStatus,
  Customer,
  ExpenseCategory,
  ExpenseRecord,
  InventoryMovement,
  InventoryProduct,
  NotificationItem,
  PaymentMethod,
  PaymentTransaction,
  Professional,
  SalonDataState,
  ServiceItem,
  Workstation,
} from '../types';
import { AVATAR_PALETTES, SALON_IMAGES } from './assets';
import {
  INITIAL_AEO_FAQS,
  INITIAL_AUTOMATIONS,
  INITIAL_BLOG_POSTS,
  INITIAL_CUSTOM_DOMAIN,
  createInitialOffers,
} from './growthSeed';
import { addDaysISO, getTodayISO, hasTimeOverlap } from '../utils/format';
import { DEFAULT_BRANCHES, ensureBranchData } from '../utils/branches';

export const DEMO_USERS: AuthUser[] = [
  {
    id: 'user-admin-1',
    name: 'Elena Bergmann',
    email: 'elena@atelier-lumiere.de',
    role: 'admin',
    titleDe: 'Inhaberin & Creative Director',
    titleEn: 'Owner & Creative Director',
    avatar: SALON_IMAGES.avatarAdmin,
    avatarColor: '#8A799A',
  },
  {
    id: 'user-admin-2',
    name: 'Marcus Lindner',
    email: 'marcus@atelier-lumiere.de',
    role: 'admin',
    titleDe: 'Salonleitung & Operations',
    titleEn: 'Studio Manager & Operations',
    avatarColor: '#9A8A78',
  },
  {
    id: 'user-pro-1',
    name: 'Lukas Schneider',
    email: 'lukas@atelier-lumiere.de',
    role: 'professional',
    titleDe: 'Master Stylist',
    titleEn: 'Master Stylist',
    avatar: SALON_IMAGES.avatarStylist,
    avatarColor: '#7D869B',
    professionalId: 'pro-1',
  },
];

function createStandardHours(start = '09:00', end = '18:30', breakStart = '13:00', breakEnd = '13:45', offDays: number[] = [7]) {
  return [1, 2, 3, 4, 5, 6, 7].map((day) => ({
    day,
    active: !offDays.includes(day),
    start: day === 6 ? '09:00' : start,
    end: day === 6 ? '16:30' : end,
    breakStart,
    breakEnd,
  }));
}

export function createInitialSalonData(): SalonDataState {
  const today = getTodayISO();

  const workstations: Workstation[] = [
    { id: 'ws-1', name: 'Atelier Stuhl 01', zone: 'hair', status: 'occupied', assignedProfessionalId: 'pro-1', notes: 'Fensterplatz Süd' },
    { id: 'ws-2', name: 'Atelier Stuhl 02', zone: 'hair', status: 'available', assignedProfessionalId: 'pro-2', notes: 'Lichtbogen-Spiegel' },
    { id: 'ws-3', name: 'Atelier Stuhl 03', zone: 'hair', status: 'occupied', assignedProfessionalId: 'pro-3', notes: 'Ruhige Ecke' },
    { id: 'ws-4', name: 'Color Lounge A', zone: 'color', status: 'occupied', assignedProfessionalId: 'pro-4', notes: 'Balayage-Bar' },
    { id: 'ws-5', name: 'Color Lounge B', zone: 'color', status: 'reserved', assignedProfessionalId: 'pro-5', notes: 'Tageslichtlampen' },
    { id: 'ws-6', name: 'Spa Suite I', zone: 'spa', status: 'occupied', assignedProfessionalId: 'pro-6', notes: 'Facial & LED' },
    { id: 'ws-7', name: 'Spa Suite II', zone: 'spa', status: 'available', assignedProfessionalId: 'pro-7', notes: 'Massage & Aromatherapie' },
    { id: 'ws-8', name: 'Beauty & Nail Bar', zone: 'spa', status: 'reserved', assignedProfessionalId: 'pro-8', notes: 'Maniküre & Pediküre' },
  ];

  const professionals: Professional[] = [
    {
      id: 'pro-1',
      name: 'Lukas Schneider',
      email: 'lukas@atelier-lumiere.de',
      phone: '+49 170 4829101',
      jobTitleDe: 'Master Stylist',
      jobTitleEn: 'Master Stylist',
      specializations: ['haircut', 'styling', 'coloring'],
      avatar: SALON_IMAGES.avatarStylist,
      avatarColor: '#7D869B',
      status: 'busy',
      assignedWorkstationId: 'ws-1',
      workingHours: createStandardHours('09:00', '18:30', '13:00', '13:45', [7]),
      holidays: [addDaysISO(today, 18), addDaysISO(today, 19)],
      bioDe: 'Spezialisiert auf präzise Trockenschnitte, architektonische Formen und müheloses Styling.',
      bioEn: 'Specializing in precision dry cuts, architectural shapes, and effortless European styling.',
      rating: 4.9,
      yearsExperience: 11,
      commissionRate: 42,
    },
    {
      id: 'pro-2',
      name: 'Clara Hoffmann',
      email: 'clara@atelier-lumiere.de',
      phone: '+49 171 5839202',
      jobTitleDe: 'Senior Coloristin',
      jobTitleEn: 'Senior Colorist',
      specializations: ['coloring', 'styling', 'haircut'],
      avatar: SALON_IMAGES.avatarClara,
      avatarColor: '#BD8D94',
      status: 'available',
      assignedWorkstationId: 'ws-2',
      workingHours: createStandardHours('09:30', '19:00', '13:30', '14:15', [1, 7]),
      holidays: [addDaysISO(today, 25)],
      bioDe: 'Bekannt für sonnengeküsste Balayage-Verläufe und glossige Naturtöne.',
      bioEn: 'Known for lived-in balayage blends and luminous glossy natural tones.',
      rating: 5.0,
      yearsExperience: 9,
      commissionRate: 40,
    },
    {
      id: 'pro-3',
      name: 'Hannah Weber',
      email: 'hannah@atelier-lumiere.de',
      phone: '+49 160 3928411',
      jobTitleDe: 'Top Stylistin',
      jobTitleEn: 'Top Stylist',
      specializations: ['haircut', 'styling'],
      avatar: SALON_IMAGES.avatarHannah,
      avatarColor: '#8A799A',
      status: 'busy',
      assignedWorkstationId: 'ws-3',
      workingHours: createStandardHours('09:00', '18:00', '12:30', '13:15', [7]),
      holidays: [],
      bioDe: 'Feines Gespür für Bob-Varianten, Textur und elegante Event-Stylings.',
      bioEn: 'Refined eye for modern bobs, soft texture, and editorial event styling.',
      rating: 4.8,
      yearsExperience: 7,
      commissionRate: 36,
    },
    {
      id: 'pro-4',
      name: 'Sophia Richter',
      email: 'sophia@atelier-lumiere.de',
      phone: '+49 172 9912404',
      jobTitleDe: 'Balayage & Blond Expertin',
      jobTitleEn: 'Balayage & Blonde Specialist',
      specializations: ['coloring', 'styling'],
      avatar: SALON_IMAGES.avatarSophia,
      avatarColor: '#C29F74',
      status: 'busy',
      assignedWorkstationId: 'ws-4',
      workingHours: createStandardHours('10:00', '19:30', '14:00', '14:30', [7]),
      holidays: [addDaysISO(today, 12)],
      bioDe: 'Meisterin kühler Blondnuancen und haarstärkender Bond-Building-Treatments.',
      bioEn: 'Master of luminous cool blondes and restorative bond-building rituals.',
      rating: 4.9,
      yearsExperience: 8,
      commissionRate: 40,
    },
    {
      id: 'pro-5',
      name: 'Maximilian Becker',
      email: 'max@atelier-lumiere.de',
      phone: '+49 175 6728105',
      jobTitleDe: 'Herren- & Schnitt-Spezialist',
      jobTitleEn: 'Grooming & Cut Specialist',
      specializations: ['haircut', 'coloring', 'styling'],
      avatar: SALON_IMAGES.avatarMax,
      avatarColor: '#9A8A78',
      status: 'on_break',
      assignedWorkstationId: 'ws-5',
      workingHours: createStandardHours('09:00', '18:00', '13:00', '13:45', [2, 7]),
      holidays: [],
      bioDe: 'Verbindet klassisches Handwerk mit zeitgemäßen, pflegeleichten Schnitten.',
      bioEn: 'Blends classic craft with modern, effortless cuts.',
      rating: 4.8,
      yearsExperience: 10,
      commissionRate: 38,
    },
    {
      id: 'pro-6',
      name: 'Amélie Laurent',
      email: 'amelie@atelier-lumiere.de',
      phone: '+49 176 4419206',
      jobTitleDe: 'Leitende Kosmetikerin',
      jobTitleEn: 'Lead Esthetician',
      specializations: ['facial', 'skincare', 'beauty'],
      avatar: SALON_IMAGES.avatarAmelie,
      avatarColor: '#7B9183',
      status: 'busy',
      assignedWorkstationId: 'ws-6',
      workingHours: createStandardHours('09:30', '18:30', '13:00', '13:30', [7]),
      holidays: [],
      bioDe: 'Ganzheitliche Hautpflege mit Fokus auf Barriere-Aufbau, Hydra-Glow und Gua Sha.',
      bioEn: 'Holistic skincare focused on barrier repair, hydra-glow, and lymphatic sculpting.',
      rating: 5.0,
      yearsExperience: 12,
      commissionRate: 45,
    },
    {
      id: 'pro-7',
      name: 'Miriam Vogel',
      email: 'miriam@atelier-lumiere.de',
      phone: '+49 151 2298307',
      jobTitleDe: 'Wellness- & Massagetherapeutin',
      jobTitleEn: 'Wellness & Massage Therapist',
      specializations: ['massage', 'skincare', 'facial'],
      avatar: SALON_IMAGES.avatarMiriam,
      avatarColor: '#A88A80',
      status: 'available',
      assignedWorkstationId: 'ws-7',
      workingHours: createStandardHours('10:00', '19:00', '13:30', '14:15', [7]),
      holidays: [addDaysISO(today, 9), addDaysISO(today, 10)],
      bioDe: 'Aromatherapie, Tiefenentspannung und gezielte Nacken- & Schulterlösung.',
      bioEn: 'Aromatherapy, deep relaxation, and restorative neck and shoulder therapy.',
      rating: 4.9,
      yearsExperience: 8,
      commissionRate: 38,
    },
    {
      id: 'pro-8',
      name: 'Nina Krämer',
      email: 'nina@atelier-lumiere.de',
      phone: '+49 179 8827108',
      jobTitleDe: 'Nail & Beauty Artist',
      jobTitleEn: 'Nail & Beauty Artist',
      specializations: ['manicure', 'pedicure', 'beauty'],
      avatar: SALON_IMAGES.avatarNina,
      avatarColor: '#897E73',
      status: 'available',
      assignedWorkstationId: 'ws-8',
      workingHours: createStandardHours('09:00', '18:00', '12:45', '13:30', [7]),
      holidays: [],
      bioDe: 'Minimalistische Shellac-Maniküre, Spa-Pediküre und natürliches Brow-Lifting.',
      bioEn: 'Minimalist gel manicures, botanical pedicures, and natural brow lifting.',
      rating: 4.9,
      yearsExperience: 6,
      commissionRate: 35,
    },
  ];

  const services: ServiceItem[] = [
    {
      id: 'srv-1',
      nameDe: 'Damen-Signaturschnitt & Styling',
      nameEn: 'Signature Women’s Cut & Style',
      category: 'haircut',
      descriptionDe: 'Typgerechte Beratung, entspannende Kopfmassage, Präzisionsschnitt und Föhn-Styling.',
      descriptionEn: 'Tailored consultation, relaxing scalp massage, precision cut, and blowout finish.',
      price: 92,
      durationMin: 60,
      professionalIds: ['pro-1', 'pro-2', 'pro-3', 'pro-5'],
      active: true,
      imageKey: 'hair',
    },
    {
      id: 'srv-2',
      nameDe: 'Herrenschnitt & Finish',
      nameEn: 'Men’s Tailored Cut & Finish',
      category: 'haircut',
      descriptionDe: 'Sauberer Schnitt mit Schere oder Maschine, Haarwäsche und leichtes Styling.',
      descriptionEn: 'Clean tailored cut, soothing wash, and refined finish.',
      price: 58,
      durationMin: 45,
      professionalIds: ['pro-1', 'pro-5'],
      active: true,
      imageKey: 'hair',
    },
    {
      id: 'srv-3',
      nameDe: 'Atelier Balayage & Glossing',
      nameEn: 'Meadow Balayage & Gloss',
      category: 'coloring',
      descriptionDe: 'Handgemalte Farbverläufe für natürliche Tiefe, inklusive Glossing und Pflege.',
      descriptionEn: 'Hand-painted dimensional color for natural warmth, gloss toner, and treatment.',
      price: 235,
      durationMin: 150,
      professionalIds: ['pro-2', 'pro-4'],
      active: true,
      imageKey: 'hair',
    },
    {
      id: 'srv-4',
      nameDe: 'Ansatzfarbe & Pflege',
      nameEn: 'Root Color & Care',
      category: 'coloring',
      descriptionDe: 'Schonende Grauabdeckung oder Auffrischung mit brillantem Glanz.',
      descriptionEn: 'Gentle root touch-up with radiant natural shine.',
      price: 98,
      durationMin: 90,
      professionalIds: ['pro-1', 'pro-2', 'pro-4'],
      active: true,
    },
    {
      id: 'srv-5',
      nameDe: 'Glossing & Bond-Repair',
      nameEn: 'Gloss Toner & Bond Repair',
      category: 'coloring',
      descriptionDe: 'Veredelt den Farbton und stärkt die Haarstruktur spürbar von innen.',
      descriptionEn: 'Refreshes tone while deeply strengthening internal hair bonds.',
      price: 78,
      durationMin: 60,
      professionalIds: ['pro-2', 'pro-4', 'pro-1'],
      active: true,
    },
    {
      id: 'srv-6',
      nameDe: 'Luxury Blowout & Wellen',
      nameEn: 'Luxury Blowout & Soft Waves',
      category: 'styling',
      descriptionDe: 'Volumenreiches Föhnen oder sanfte Hollywood-Wellen für einen perfekten Auftritt.',
      descriptionEn: 'Voluminous salon blowout or soft luminous waves.',
      price: 62,
      durationMin: 45,
      professionalIds: ['pro-1', 'pro-2', 'pro-3', 'pro-5'],
      active: true,
      imageKey: 'hair',
    },
    {
      id: 'srv-7',
      nameDe: 'Event- & Braut-Hochsteckfrisur',
      nameEn: 'Editorial & Bridal Updo',
      category: 'styling',
      descriptionDe: 'Elegante Steckfrisur inklusive Probeberatung und langanhaltendem Finish.',
      descriptionEn: 'Timeless pinned styling designed for all-day elegance.',
      price: 125,
      durationMin: 75,
      professionalIds: ['pro-1', 'pro-3'],
      active: true,
    },
    {
      id: 'srv-8',
      nameDe: 'Hydra-Glow Facial (75 Min.)',
      nameEn: 'Hydra-Glow Facial (75 min)',
      category: 'facial',
      descriptionDe: 'Tiefenreinigung, sanftes Enzympeeling, Wirkstoffserum und beruhigende Maske.',
      descriptionEn: 'Deep cleanse, enzymatic polish, hydrating infusion, and calming mask.',
      price: 145,
      durationMin: 75,
      professionalIds: ['pro-6', 'pro-7'],
      active: true,
      imageKey: 'spa',
    },
    {
      id: 'srv-9',
      nameDe: 'Gua Sha Lifting Ritual',
      nameEn: 'Gua Sha Sculpting Ritual',
      category: 'facial',
      descriptionDe: 'Lymphdrainage mit Rosenquarz für sofort definierte Konturen und Entspannung.',
      descriptionEn: 'Rose quartz lymphatic drainage for visibly lifted contours.',
      price: 118,
      durationMin: 60,
      professionalIds: ['pro-6'],
      active: true,
      imageKey: 'spa',
    },
    {
      id: 'srv-10',
      nameDe: 'Mikrodermabrasion & Serum',
      nameEn: 'Microdermabrasion & Infusion',
      category: 'skincare',
      descriptionDe: 'Verfeinert das Hautbild sanft und steigert die Aufnahme hochkonzentrierter Seren.',
      descriptionEn: 'Refines skin texture and boosts active serum absorption.',
      price: 132,
      durationMin: 60,
      professionalIds: ['pro-6'],
      active: true,
    },
    {
      id: 'srv-11',
      nameDe: 'Beruhigende Barrier-Pflege',
      nameEn: 'Calming Barrier Recovery',
      category: 'skincare',
      descriptionDe: 'Speziell für empfindliche Haut mit Ceramiden und kühler LED-Therapie.',
      descriptionEn: 'Soothing ceramide protocol paired with restorative LED therapy.',
      price: 110,
      durationMin: 60,
      professionalIds: ['pro-6', 'pro-7'],
      active: true,
    },
    {
      id: 'srv-12',
      nameDe: 'Shellac Maniküre',
      nameEn: 'Gel Polish Manicure',
      category: 'manicure',
      descriptionDe: 'Präzise Nagelhautpflege, Formgebung und hochglänzender Shellac bis zu 14 Tage.',
      descriptionEn: 'Detailed cuticle care, shaping, and long-wear glossy gel finish.',
      price: 54,
      durationMin: 45,
      professionalIds: ['pro-8'],
      active: true,
    },
    {
      id: 'srv-13',
      nameDe: 'Klassische Spa-Maniküre',
      nameEn: 'Classic Botanical Manicure',
      category: 'manicure',
      descriptionDe: 'Handpeeling, Pflegeöl-Massage, Nagelformung und auf Wunsch Klarlack.',
      descriptionEn: 'Botanical scrub, nourishing oil massage, and neat natural polish.',
      price: 42,
      durationMin: 45,
      professionalIds: ['pro-8'],
      active: true,
    },
    {
      id: 'srv-14',
      nameDe: 'Luxus Spa-Pediküre',
      nameEn: 'Luxury Spa Pedicure',
      category: 'pedicure',
      descriptionDe: 'Aromatisches Fußbad, sanfte Hornhautpflege, Maske und Fußmassage.',
      descriptionEn: 'Aromatic soak, gentle smoothing, hydrating mask, and foot massage.',
      price: 68,
      durationMin: 60,
      professionalIds: ['pro-8'],
      active: true,
    },
    {
      id: 'srv-15',
      nameDe: 'Aroma-Ganzkörpermassage',
      nameEn: 'Aromatherapy Full Body Massage',
      category: 'massage',
      descriptionDe: 'Sanfte fließende Griffe mit warmen biologischen Essenzen für tiefe Ruhe.',
      descriptionEn: 'Flowing restorative strokes using warm organic botanical oils.',
      price: 108,
      durationMin: 60,
      professionalIds: ['pro-7'],
      active: true,
      imageKey: 'spa',
    },
    {
      id: 'srv-16',
      nameDe: 'Nacken- & Rücken-Intensiv',
      nameEn: 'Neck & Back Tension Relief',
      category: 'massage',
      descriptionDe: 'Gezielte Lockerung bei Verspannungen mit warmem Johanniskrautöl.',
      descriptionEn: 'Targeted deep release for shoulder and back tension.',
      price: 76,
      durationMin: 45,
      professionalIds: ['pro-7'],
      active: true,
    },
    {
      id: 'srv-17',
      nameDe: 'Brow Lifting & Färben',
      nameEn: 'Brow Lamination & Tint',
      category: 'beauty',
      descriptionDe: 'Formt und definiert die Brauen für ein natürlich volles Ergebnis.',
      descriptionEn: 'Shapes and softly defines brows for a fuller natural look.',
      price: 59,
      durationMin: 45,
      professionalIds: ['pro-6', 'pro-8'],
      active: true,
    },
    {
      id: 'srv-18',
      nameDe: 'Wimpernlifting inkl. Keratin',
      nameEn: 'Lash Lift & Keratin Boost',
      category: 'beauty',
      descriptionDe: 'Sanfter Schwung für natürliche Wimpern mit stärkender Keratinpflege.',
      descriptionEn: 'Natural curl lift enhanced with nourishing keratin serum.',
      price: 72,
      durationMin: 60,
      professionalIds: ['pro-6', 'pro-8'],
      active: true,
    },
    {
      id: 'srv-bundle-1',
      nameDe: 'Paket: Lumière Glow Day',
      nameEn: 'Bundle: Cotswold Glow Day',
      category: 'facial',
      descriptionDe: 'Hydra-Glow Facial + Luxury Blowout + Shellac Maniküre im abgestimmten Wohlfühl-Zeitfenster.',
      descriptionEn: 'Hydra-Glow Facial + Luxury Blowout + Gel Manicure in one serene session.',
      price: 230,
      durationMin: 165,
      professionalIds: ['pro-1', 'pro-6', 'pro-8'],
      active: true,
      isBundle: true,
      bundleServiceIds: ['srv-8', 'srv-6', 'srv-12'],
      imageKey: 'spa',
    },
    {
      id: 'srv-bundle-2',
      nameDe: 'Paket: Balayage & Schnitt',
      nameEn: 'Bundle: Balayage & Cut',
      category: 'coloring',
      descriptionDe: 'Atelier Balayage & Glossing kombiniert mit unserem Damen-Signaturschnitt.',
      descriptionEn: 'Meadow Balayage & Gloss paired with our Signature Women’s Cut.',
      price: 295,
      durationMin: 180,
      professionalIds: ['pro-2', 'pro-4'],
      active: true,
      isBundle: true,
      bundleServiceIds: ['srv-3', 'srv-1'],
      imageKey: 'hair',
    },
    {
      id: 'srv-bundle-3',
      nameDe: 'Paket: Pure Balance Spa',
      nameEn: 'Bundle: Pure Balance Spa',
      category: 'massage',
      descriptionDe: 'Aroma-Ganzkörpermassage + Gua Sha Lifting Ritual für vollkommene Regeneration.',
      descriptionEn: 'Aromatherapy Full Body Massage + Gua Sha Sculpting Ritual.',
      price: 199,
      durationMin: 120,
      professionalIds: ['pro-6', 'pro-7'],
      active: true,
      isBundle: true,
      bundleServiceIds: ['srv-15', 'srv-9'],
      imageKey: 'spa',
    },
  ];

  const rawCustomers: Array<[string, string, string, string, string, 'de' | 'en', string[], string]> = [
    ['Marieke Lindner', 'marieke.lindner@web.de', '+49 170 2314501', 'Leopoldstraße 54, München', '1991-12-29', 'de', ['srv-3', 'srv-1'], 'Bevorzugt kühles Blond, trinkt Hafer-Cappuccino.'],
    ['Katharina Fuchs', 'k.fuchs@gmx.de', '+49 171 3928102', 'Bavariaring 18, München', '1988-04-14', 'de', ['srv-8', 'srv-12'], 'Empfindliche Haut, keine Duftstoffe im Gesicht.'],
    ['Johanna Berger', 'johanna.berger@icloud.com', '+49 160 7782303', 'Hohenzollernstr. 82, München', '1994-01-04', 'de', ['srv-1', 'srv-6'], 'Stammkundin seit 2022.'],
    ['Franziska Wolf', 'f.wolf@t-online.de', '+49 172 4421904', 'Ismaninger Str. 29, München', '1985-08-22', 'de', ['srv-15', 'srv-14'], 'Mag warmen Ingwertee vor der Massage.'],
    ['Sarah König', 'sarah.koenig@gmail.com', '+49 176 5512805', 'Schellingstraße 102, München', '1996-12-30', 'en', ['srv-9', 'srv-17'], 'Prefers English consultations.'],
    ['Laura Zimmermann', 'laura.z@web.de', '+49 175 6123906', 'Prinzregentenstr. 68, München', '1990-06-11', 'de', ['srv-3', 'srv-5'], 'Wünscht weiche Übergänge ohne harte Linien.'],
    ['Anna-Lena Maier', 'annalena.maier@gmx.de', '+49 151 8932107', 'Theresienstraße 41, München', '1993-01-02', 'de', ['srv-12', 'srv-14'], 'Nude-Töne bevorzugt (Rosewood 04).'],
    ['Julia Hartwig', 'j.hartwig@outlook.de', '+49 179 4412308', 'Sendlinger Str. 14, München', '1987-03-19', 'de', ['srv-4', 'srv-1'], 'Alle 6 Wochen Ansatzfarbe.'],
    ['Lena Schwarz', 'lena.schwarz@web.de', '+49 170 9823109', 'Brienner Straße 33, München', '1995-07-08', 'de', ['srv-6', 'srv-18'], 'Bucht häufig freitags vor Events.'],
    ['Theresa Braun', 'theresa.braun@gmail.com', '+49 171 6623410', 'Maximiliansplatz 7, München', '1984-11-27', 'de', ['srv-8', 'srv-10'], 'Interessiert an Retinol-Pflegeserie.'],
    ['Viktoria Seidel', 'v.seidel@icloud.com', '+49 160 3319811', 'Nymphenburger Str. 95, München', '1992-01-09', 'en', ['srv-1', 'srv-12'], 'Loves quiet morning appointments.'],
    ['Carolin Richter', 'carolin.richter@gmx.de', '+49 172 7781212', 'Barer Straße 51, München', '1989-09-15', 'de', ['srv-15', 'srv-16'], 'Schulterverspannung links beachten.'],
    ['Miriam Keller', 'miriam.keller@web.de', '+49 176 2291313', 'Tal 24, München', '1997-02-21', 'de', ['srv-3', 'srv-6'], 'Balayage Auffrischung ca. alle 4 Monate.'],
    ['Isabel Lange', 'isabel.lange@gmail.com', '+49 175 1192414', 'Widenmayerstr. 44, München', '1986-05-03', 'en', ['srv-bundle-1'], 'Bucht regelmäßig Kombi-Pakete.'],
    ['Sebastian Koch', 's.koch@t-online.de', '+49 151 7723515', 'Gabelsbergerstr. 62, München', '1983-10-12', 'de', ['srv-2'], 'Kurz an den Seiten, oben etwas Länge.'],
    ['Daniel Schuster', 'daniel.schuster@gmx.de', '+49 179 6612616', 'Reichenbachstr. 19, München', '1990-01-17', 'de', ['srv-2', 'srv-16'], 'Kommt immer ab 16:30 Uhr.'],
    ['Janine Hartmann', 'janine.h@web.de', '+49 170 4123717', 'Rumfordstraße 31, München', '1994-12-28', 'de', ['srv-17', 'srv-18'], 'Allergisch auf stark parfümierte Öle.'],
    ['Melanie Neumann', 'melanie.neumann@icloud.com', '+49 171 5123818', 'Tengstraße 22, München', '1988-08-30', 'de', ['srv-1', 'srv-4'], 'Warmer Schokoladenton Rezeptur #4B.'],
    ['Svenja Bauer', 'svenja.bauer@gmail.com', '+49 160 8123919', 'Türkenstraße 74, München', '1991-04-05', 'de', ['srv-11', 'srv-9'], 'Kombiniert gern mit Fußmassage.'],
    ['Florian Albrecht', 'f.albrecht@web.de', '+49 172 9123020', 'Kardinal-Faulhaber-Str. 9, München', '1985-06-25', 'de', ['srv-2'], 'Stammkunde bei Maximilian.'],
    ['Eva-Maria Horn', 'eva.horn@gmx.de', '+49 176 3123121', 'Mariahilfplatz 12, München', '1982-03-04', 'de', ['srv-8', 'srv-15'], 'Geschenkgutschein-Liebhaberin.'],
    ['Paulina Sommer', 'paulina.sommer@gmail.com', '+49 175 4123222', 'Auenstraße 16, München', '1995-11-11', 'en', ['srv-bundle-2'], 'Travels frequently between Zurich and Munich.'],
    ['Tanja Krämer', 'tanja.kraemer@web.de', '+49 151 5123323', 'Lindwurmstraße 88, München', '1987-07-19', 'de', ['srv-12', 'srv-13'], 'Bevorzugt kurze eckige Form.'],
    ['Christian Möller', 'c.moeller@outlook.de', '+49 179 6123424', 'Fraunhoferstraße 27, München', '1989-12-03', 'de', ['srv-2', 'srv-16'], 'Keine Duftwachse beim Finish.'],
    ['Katrin Frank', 'katrin.frank@gmx.de', '+49 170 7123525', 'Amalienstraße 65, München', '1993-02-14', 'de', ['srv-1', 'srv-5'], 'Lockiges Haar — nur trocken schneiden.'],
    ['Nadine Schröder', 'nadine.s@web.de', '+49 171 8123626', 'Schwabinger Landstr. 11, München', '1990-05-28', 'de', ['srv-14', 'srv-12'], 'Bucht vor Urlaubsreisen.'],
    ['Lisa-Marie Brandt', 'lisa.brandt@icloud.com', '+49 160 9123727', 'Odeonsplatz 6, München', '1998-01-06', 'de', ['srv-6', 'srv-17'], 'Mag sanfte Beach Waves.'],
    ['Tobias Werner', 'tobias.werner@gmail.com', '+49 172 1223828', 'Luisenstraße 49, München', '1986-09-09', 'de', ['srv-2'], 'Alle 4 Wochen fest eingeplant.'],
    ['Verena Roth', 'verena.roth@web.de', '+49 176 2223929', 'Gärtnerplatz 5, München', '1984-04-21', 'de', ['srv-10', 'srv-8'], 'Fokus auf Pigmentflecken-Reduktion.'],
    ['Antonia Pohl', 'antonia.pohl@gmx.de', '+49 175 3223030', 'Klenzestraße 38, München', '1996-08-12', 'de', ['srv-7', 'srv-6'], 'Braut-Termin im Sommer geplant.'],
    ['Sabine Lorenz', 'sabine.lorenz@t-online.de', '+49 151 4223131', 'Pestalozzistraße 14, München', '1979-10-30', 'de', ['srv-4', 'srv-1'], 'Sehr dankbar für pünktliche Termine.'],
    ['Jasmin Vogt', 'jasmin.vogt@gmail.com', '+49 179 5223232', 'Baaderstraße 45, München', '1992-06-07', 'en', ['srv-15', 'srv-9'], 'Prefers evening relaxation slots.'],
    ['Dominik Seifert', 'd.seifert@web.de', '+49 170 6223333', 'Corneliusstraße 21, München', '1991-03-17', 'de', ['srv-2'], 'Kurzes Beratungsgespräch vorab.'],
    ['Stephanie Graf', 's.graf@gmx.de', '+49 171 7223434', 'Möhlstraße 15, München', '1985-11-23', 'de', ['srv-bundle-3'], 'Kommt gern sonnabends vormittags.'],
    ['Helena Busch', 'helena.busch@icloud.com', '+49 160 8223535', 'Martiusstraße 8, München', '1994-07-31', 'de', ['srv-3', 'srv-1'], 'Wünscht vegane Farbprodukte.'],
    ['Alina Otto', 'alina.otto@web.de', '+49 172 9223636', 'Schraudolphstraße 30, München', '1997-04-02', 'de', ['srv-12', 'srv-18'], 'Mag minimalistisches Nageldesign.'],
    ['Moritz Schuster', 'm.schuster@gmail.com', '+49 176 1323737', 'Augustenstraße 72, München', '1988-02-26', 'de', ['srv-2', 'srv-16'], 'Regelmäßiger Business-Kunde.'],
    ['Birgit Engel', 'birgit.engel@t-online.de', '+49 175 2323838', 'Mauerkircherstr. 24, München', '1976-09-18', 'de', ['srv-4', 'srv-8'], 'Seit Eröffnung im Salon.'],
    ['Clara-Sophie Dietz', 'c.dietz@web.de', '+49 151 3323939', 'Georgenstraße 59, München', '1999-05-14', 'de', ['srv-1', 'srv-6'], 'Studentin, liebt curtain bangs.'],
    ['Rebecca Jung', 'rebecca.jung@gmx.de', '+49 179 4323040', 'Kurfürstenstraße 12, München', '1987-12-31', 'en', ['srv-10', 'srv-14'], 'Always books 2 treatments back-to-back.'],
    ['Stefan Ziegler', 'stefan.ziegler@web.de', '+49 170 5323141', 'Hiltenspergerstr. 34, München', '1981-08-05', 'de', ['srv-2'], 'Schneller Termin zur Mittagszeit.'],
    ['Maren Scholz', 'maren.scholz@icloud.com', '+49 171 6323242', 'Kaiserstraße 46, München', '1993-10-09', 'de', ['srv-5', 'srv-1'], 'Reagiert empfindlich auf Hitze.'],
    ['Beatrice Krüger', 'b.krueger@gmail.com', '+49 160 7323343', 'Bogenhauser Kirchpl. 3, München', '1983-01-22', 'de', ['srv-8', 'srv-11'], 'Lässt sich gern neue Seren zeigen.'],
    ['Oliver Beck', 'oliver.beck@gmx.de', '+49 172 8323444', 'Pariser Straße 17, München', '1986-06-16', 'de', ['srv-2', 'srv-15'], 'Geschenk-Abo für Partnerin gebucht.'],
  ];

  const customers: Customer[] = rawCustomers.map((c, idx) => ({
    id: `cust-${idx + 1}`,
    name: c[0],
    email: c[1],
    phone: c[2],
    address: c[3],
    birthday: c[4],
    preferredLanguage: c[5],
    favoriteServiceIds: c[6],
    notes: c[7],
    avatarColor: AVATAR_PALETTES[idx % AVATAR_PALETTES.length],
    createdAt: addDaysISO(today, -120 - (idx * 7) % 300),
    // Ensure a few haven't visited in 60+ days for the AI assistant query
    lastVisit: idx >= 39 ? addDaysISO(today, -72 - (idx - 39) * 9) : addDaysISO(today, -(idx % 34)),
  }));

  // Helper to build conflict-free appointments
  const appointments: Appointment[] = [];
  const payments: PaymentTransaction[] = [];
  let aptCounter = 1;
  let payCounter = 1;

  const canPlace = (proId: string, wsId: string, date: string, start: string, duration: number) => {
    return !appointments.some(
      (a) =>
        a.date === date &&
        a.status !== 'cancelled' &&
        (a.professionalId === proId || a.workstationId === wsId) &&
        hasTimeOverlap(a.startTime, a.durationMin, start, duration)
    );
  };

  const serviceById = new Map(services.map((s) => [s.id, s]));
  const proById = new Map(professionals.map((p) => [p.id, p]));
  const paymentMethods: PaymentMethod[] = ['card', 'card', 'card', 'cash', 'bank_transfer'];

  const addApt = (
    date: string,
    proId: string,
    custIdx: number,
    serviceIds: string[],
    startTime: string,
    status: BookingStatus,
    forcePay = false
  ) => {
    const pro = proById.get(proId)!;
    const customer = customers[custIdx % customers.length];
    const durationMin = serviceIds.reduce((sum, sid) => sum + (serviceById.get(sid)?.durationMin || 45), 0);
    const price = serviceIds.reduce((sum, sid) => sum + (serviceById.get(sid)?.price || 60), 0);
    if (!canPlace(proId, pro.assignedWorkstationId, date, startTime, durationMin)) return false;

    const discount = aptCounter % 11 === 0 ? 15 : 0;
    const method = paymentMethods[aptCounter % paymentMethods.length];
    const paid = status === 'completed' || forcePay;
    const id = `apt-${aptCounter++}`;

    appointments.push({
      id,
      customerId: customer.id,
      professionalId: proId,
      serviceIds,
      workstationId: pro.assignedWorkstationId,
      date,
      startTime,
      durationMin,
      price,
      discount,
      status,
      paymentStatus: paid ? 'paid' : status === 'cancelled' ? 'refunded' : 'pending',
      paymentMethod: paid ? method : undefined,
      notes: aptCounter % 5 === 0 ? customer.notes : '',
      createdAt: addDaysISO(date, -4),
    });

    if (paid) {
      const mainSrv = serviceById.get(serviceIds[0]);
      payments.push({
        id: `pay-${payCounter++}`,
        appointmentId: id,
        customerId: customer.id,
        descriptionDe: `${mainSrv?.nameDe || 'Leistung'} · ${customer.name}`,
        descriptionEn: `${mainSrv?.nameEn || 'Service'} · ${customer.name}`,
        amount: Math.max(0, price - discount),
        discount,
        type: 'payment',
        method,
        date,
        time: startTime,
        professionalId: proId,
      });
    }
    return true;
  };

  // RICH TODAY SCHEDULE (across all 8 pros so the Schedule Board & Kanban shine!)
  const todayPlan: Array<[string, number, string[], string, BookingStatus]> = [
    ['pro-1', 0, ['srv-1'], '09:30', 'completed'],
    ['pro-1', 7, ['srv-2'], '11:00', 'in_progress'],
    ['pro-1', 14, ['srv-1'], '12:30', 'confirmed'],
    ['pro-1', 2, ['srv-6'], '14:30', 'confirmed'],
    ['pro-1', 24, ['srv-1'], '16:00', 'new_request'],

    ['pro-2', 5, ['srv-3'], '09:30', 'in_progress'],
    ['pro-2', 12, ['srv-5'], '12:30', 'checked_in'],
    ['pro-2', 34, ['srv-4'], '14:30', 'confirmed'],

    ['pro-3', 8, ['srv-6'], '09:30', 'completed'],
    ['pro-3', 26, ['srv-1'], '10:30', 'completed'],
    ['pro-3', 29, ['srv-7'], '12:00', 'in_progress'],
    ['pro-3', 38, ['srv-1'], '15:00', 'confirmed'],
    ['pro-3', 18, ['srv-6'], '16:30', 'new_request'],

    ['pro-4', 17, ['srv-4'], '10:00', 'completed'],
    ['pro-4', 21, ['srv-3'], '12:00', 'checked_in'],
    ['pro-4', 41, ['srv-5'], '15:30', 'confirmed'],

    ['pro-5', 15, ['srv-2'], '09:30', 'completed'],
    ['pro-5', 19, ['srv-2'], '10:30', 'completed'],
    ['pro-5', 23, ['srv-2'], '11:45', 'checked_in'],
    ['pro-5', 27, ['srv-2'], '14:15', 'confirmed'],
    ['pro-5', 32, ['srv-2'], '15:30', 'new_request'],
    ['pro-5', 36, ['srv-2'], '17:00', 'confirmed'],

    ['pro-6', 1, ['srv-8'], '09:30', 'completed'],
    ['pro-6', 4, ['srv-9'], '11:15', 'in_progress'],
    ['pro-6', 9, ['srv-10'], '13:30', 'confirmed'],
    ['pro-6', 28, ['srv-11'], '15:00', 'confirmed'],
    ['pro-6', 37, ['srv-18'], '16:30', 'new_request'],

    ['pro-7', 3, ['srv-15'], '10:00', 'completed'],
    ['pro-7', 11, ['srv-16'], '11:30', 'checked_in'],
    ['pro-7', 31, ['srv-15'], '14:00', 'confirmed'],
    ['pro-7', 33, ['srv-16'], '16:00', 'confirmed'],

    ['pro-8', 6, ['srv-12'], '09:30', 'completed'],
    ['pro-8', 10, ['srv-14'], '10:30', 'in_progress'],
    ['pro-8', 16, ['srv-17'], '12:00', 'checked_in'],
    ['pro-8', 22, ['srv-13'], '14:00', 'confirmed'],
    ['pro-8', 25, ['srv-14'], '15:15', 'confirmed'],
    ['pro-8', 35, ['srv-12'], '16:45', 'new_request'],
  ];

  todayPlan.forEach(([proId, custIdx, sIds, time, status]) => {
    addApt(today, proId, custIdx, sIds, time, status);
  });

  // PAST 35 DAYS (creates realistic revenue trends & comparisons vs previous month!)
  const slots = ['09:30', '11:15', '13:30', '15:15', '16:45'];
  const proServiceMap: Record<string, string[][]> = {
    'pro-1': [['srv-1'], ['srv-6'], ['srv-2'], ['srv-4']],
    'pro-2': [['srv-3'], ['srv-4'], ['srv-5'], ['srv-1']],
    'pro-3': [['srv-1'], ['srv-6'], ['srv-7']],
    'pro-4': [['srv-3'], ['srv-4'], ['srv-5']],
    'pro-5': [['srv-2'], ['srv-1'], ['srv-6']],
    'pro-6': [['srv-8'], ['srv-9'], ['srv-10'], ['srv-11']],
    'pro-7': [['srv-15'], ['srv-16'], ['srv-8']],
    'pro-8': [['srv-12'], ['srv-13'], ['srv-14'], ['srv-17'], ['srv-18']],
  };
  const proIds = professionals.map((p) => p.id);

  for (let dOffset = -35; dOffset <= -1; dOffset++) {
    const date = addDaysISO(today, dOffset);
    const dayIdx = Math.abs(dOffset);
    const count = 3 + (dayIdx % 3); // 3 to 5 per past day -> ~140 appointments total!
    for (let k = 0; k < count; k++) {
      const proId = proIds[(dayIdx * 3 + k) % proIds.length];
      const opts = proServiceMap[proId];
      const sIds = opts[(dayIdx + k) % opts.length];
      const time = slots[(k + (dayIdx % 2)) % slots.length];
      const custIdx = (dayIdx * 5 + k * 7) % 39; // keep last 5 customers inactive >60 days
      const statusRoll = (dayIdx + k) % 19;
      const status: BookingStatus =
        statusRoll === 0 ? 'cancelled' : statusRoll === 1 ? 'no_show' : 'completed';
      addApt(date, proId, custIdx, sIds, time, status);
    }
  }

  // FUTURE 10 DAYS
  for (let dOffset = 1; dOffset <= 10; dOffset++) {
    const date = addDaysISO(today, dOffset);
    const count = dOffset <= 3 ? 6 : 4;
    for (let k = 0; k < count; k++) {
      const proId = proIds[(dOffset * 2 + k) % proIds.length];
      const opts = proServiceMap[proId];
      const sIds = opts[(dOffset + k) % opts.length];
      const time = slots[k % slots.length];
      const custIdx = (dOffset * 4 + k * 3) % customers.length;
      const status: BookingStatus = (dOffset + k) % 4 === 0 ? 'new_request' : 'confirmed';
      addApt(date, proId, custIdx, sIds, time, status);
    }
  }

  // Extra retail product income records for cashflow realism
  for (let i = 0; i < 6; i++) {
    payments.push({
      id: `pay-retail-${i + 1}`,
      descriptionDe: `Salon-Produktverkauf (${['Haaröl', 'Serum', 'Shampoo Set', 'Maske', 'Keratin-Pflege', 'Handcreme'][i]})`,
      descriptionEn: `Retail Product Sale (${['Hair Oil', 'Serum', 'Shampoo Set', 'Hair Mask', 'Keratin Care', 'Hand Cream'][i]})`,
      amount: [54, 78, 86, 62, 94, 38][i],
      discount: 0,
      type: 'income',
      method: i % 2 === 0 ? 'card' : 'cash',
      date: addDaysISO(today, -(i * 4 + 1)),
      time: '15:30',
    });
  }

  // Inventory Products (32 items)
  const inventoryRaw: Array<[string, string, string, InventoryProduct['category'], number, number, number, number, string, string, boolean?]> = [
    ['Botanical Haaröl 100ml', 'Botanical Hair Oil 100ml', 'AL-HP-001', 'hair_products', 18, 6, 18.5, 46, 'Maison Botanica GmbH', 'Flasche', true],
    ['Keratin Repair Shampoo 500ml', 'Keratin Repair Shampoo 500ml', 'AL-HP-002', 'hair_products', 4, 8, 16.0, 38, 'Véra Hair Lab', 'Flasche', true],
    ['Seidenglanz Conditioner 500ml', 'Silk Shine Conditioner 500ml', 'AL-HP-003', 'hair_products', 14, 6, 16.5, 39, 'Véra Hair Lab', 'Flasche', true],
    ['Bond-Repair Maske 250ml', 'Bond Repair Mask 250ml', 'AL-HP-004', 'hair_products', 3, 6, 22.0, 52, 'Véra Hair Lab', 'Tiegel'],
    ['Farbschutz Glossing Clear', 'Color Shield Clear Gloss', 'AL-HP-005', 'hair_products', 9, 5, 24.0, 58, 'Lumina Color DE', 'Flasche'],
    ['Blond-Nuancierer Pearl 10.1', 'Blonde Toner Pearl 10.1', 'AL-HP-006', 'hair_products', 2, 6, 11.5, 28, 'Lumina Color DE', 'Tube'],
    ['Entwickler Emulsion 6%', 'Developer Emulsion 6%', 'AL-HP-007', 'hair_products', 12, 4, 9.0, 22, 'Lumina Color DE', 'Liter'],
    ['Volumen Föhnspray 200ml', 'Volume Blowout Spray 200ml', 'AL-HP-008', 'hair_products', 11, 5, 13.0, 32, 'Maison Botanica GmbH', 'Flasche'],
    ['Salzwasser Texturspray', 'Sea Salt Texture Spray', 'AL-HP-009', 'hair_products', 7, 4, 12.0, 29, 'Maison Botanica GmbH', 'Flasche'],
    ['Hitzeschutz Serum 150ml', 'Heat Shield Serum 150ml', 'AL-HP-010', 'hair_products', 0, 5, 14.5, 35, 'Véra Hair Lab', 'Flasche'],
    ['Balayage Blondierung 500g', 'Balayage Clay Lightener 500g', 'AL-HP-011', 'hair_products', 6, 3, 28.0, 62, 'Lumina Color DE', 'Dose'],
    ['Hyaluron Glow Serum 30ml', 'Hyaluronic Glow Serum 30ml', 'AL-SK-001', 'skincare', 10, 5, 26.0, 68, 'Alpen Derm Kosmetik', 'Pipette', true],
    ['Ceramid Barrier Creme 50ml', 'Ceramide Barrier Cream 50ml', 'AL-SK-002', 'skincare', 3, 5, 29.0, 74, 'Alpen Derm Kosmetik', 'Tiegel'],
    ['Enzym Peeling Puder 75g', 'Enzyme Polish Powder 75g', 'AL-SK-003', 'skincare', 8, 4, 19.0, 48, 'Alpen Derm Kosmetik', 'Dose'],
    ['Beruhigendes Rosenwasser', 'Calming Rosewater Mist', 'AL-SK-004', 'skincare', 15, 6, 11.0, 28, 'Maison Botanica GmbH', 'Flasche'],
    ['Gua Sha Massageöl 50ml', 'Gua Sha Facial Oil 50ml', 'AL-SK-005', 'skincare', 9, 4, 17.5, 44, 'Alpen Derm Kosmetik', 'Flasche'],
    ['LED Beruhigungsmaske', 'LED Soothing Hydro Mask', 'AL-SK-006', 'skincare', 22, 10, 4.5, 14, 'Alpen Derm Kosmetik', 'Stück'],
    ['Retinol Night Elixir', 'Retinol Night Elixir', 'AL-SK-007', 'skincare', 5, 4, 34.0, 86, 'Alpen Derm Kosmetik', 'Flasche'],
    ['Shellac Rosewood 04', 'Gel Polish Rosewood 04', 'AL-BP-001', 'beauty_products', 7, 3, 14.0, 32, 'Atelier Nails Berlin', 'Flasche'],
    ['Shellac Ivory Sheer 01', 'Gel Polish Ivory Sheer 01', 'AL-BP-002', 'beauty_products', 2, 4, 14.0, 32, 'Atelier Nails Berlin', 'Flasche'],
    ['Shellac Base Coat 15ml', 'Gel Base Coat 15ml', 'AL-BP-003', 'beauty_products', 6, 3, 13.5, 30, 'Atelier Nails Berlin', 'Flasche'],
    ['Keratin Lash Lift Kit', 'Keratin Lash Lift Kit', 'AL-BP-004', 'beauty_products', 4, 3, 38.0, 85, 'BeauLash Europe', 'Set'],
    ['Brow Tint Warm Brown', 'Brow Tint Warm Brown', 'AL-BP-005', 'beauty_products', 8, 3, 9.5, 22, 'BeauLash Europe', 'Tube'],
    ['Nagelöl Mandel & Zitrone', 'Almond Cuticle Oil', 'AL-BP-006', 'beauty_products', 0, 5, 7.0, 18, 'Atelier Nails Berlin', 'Flasche'],
    ['Bio-Baumwollhandtücher Weiß', 'Organic Cotton Towels White', 'AL-CO-001', 'consumables', 48, 20, 6.5, 0, 'Textilwerk Bayern', 'Stück'],
    ['Einmal-Färbehandschuhe M', 'Nitrile Color Gloves M', 'AL-CO-002', 'consumables', 6, 4, 8.2, 0, 'MedCare Supplies', 'Box'],
    ['Strähnenfolie Premium', 'Balayage Foil Roll Premium', 'AL-CO-003', 'consumables', 10, 4, 12.5, 0, 'Lumina Color DE', 'Rolle'],
    ['Aroma-Kräutertee Bio', 'Organic Herbal Tea Blend', 'AL-CO-004', 'consumables', 5, 3, 14.0, 0, 'Teehaus München', 'Dose'],
    ['Kopfbedeckungen & Umhänge', 'Styling Capes Ivory', 'AL-CO-005', 'consumables', 16, 8, 18.0, 0, 'Textilwerk Bayern', 'Stück'],
    ['Profi Ionen-Haartrockner', 'Pro Ionic Hair Dryer', 'AL-EQ-001', 'equipment', 5, 2, 195.0, 0, 'SalonTech EU', 'Gerät'],
    ['Keramik Lockenstab 32mm', 'Ceramic Curling Wand 32mm', 'AL-EQ-002', 'equipment', 4, 2, 118.0, 0, 'SalonTech EU', 'Gerät'],
    ['LED Skin Therapy Panel', 'LED Skin Therapy Panel', 'AL-EQ-003', 'equipment', 2, 1, 640.0, 0, 'DermTech GmbH', 'Gerät'],
  ];

  const inventory: InventoryProduct[] = inventoryRaw.map((p, idx) => ({
    id: `inv-${idx + 1}`,
    nameDe: p[0],
    nameEn: p[1],
    sku: p[2],
    category: p[3],
    stock: p[4],
    minStock: p[5],
    purchasePrice: p[6],
    sellingPrice: p[7],
    supplier: p[8],
    unit: p[9],
    hasPhoto: p[10],
  }));

  const inventoryMovements: InventoryMovement[] = [
    {
      id: 'mov-1',
      productId: 'inv-1',
      type: 'in',
      quantity: 12,
      reasonDe: 'Reguläre Lieferung Maison Botanica',
      reasonEn: 'Scheduled delivery from Maison Botanica',
      date: addDaysISO(today, -2),
      actorName: 'Elena Bergmann',
    },
    {
      id: 'mov-2',
      productId: 'inv-2',
      type: 'out',
      quantity: 4,
      reasonDe: 'Verbrauch im Haar-Atelier',
      reasonEn: 'Backbar usage in Hair Studio',
      date: addDaysISO(today, -1),
      actorName: 'Lukas Schneider',
    },
    {
      id: 'mov-3',
      productId: 'inv-12',
      type: 'in',
      quantity: 6,
      reasonDe: 'Nachbestellung Spa Suite',
      reasonEn: 'Restock for Spa Suite',
      date: addDaysISO(today, -4),
      actorName: 'Amélie Laurent',
    },
    {
      id: 'mov-4',
      productId: 'inv-10',
      type: 'out',
      quantity: 3,
      reasonDe: 'Kundenverkauf an der Rezeption',
      reasonEn: 'Retail sale at reception',
      date: addDaysISO(today, -3),
      actorName: 'Marcus Lindner',
    },
    {
      id: 'mov-5',
      productId: 'inv-6',
      type: 'out',
      quantity: 4,
      reasonDe: 'Balayage-Sessions diese Woche',
      reasonEn: 'Used in balayage sessions this week',
      date: today,
      actorName: 'Sophia Richter',
    },
  ];

  // Expenses (22 records across past 35 days)
  const expenseSeeds: Array<[string, string, ExpenseCategory, number, PaymentMethod, string, number]> = [
    ['Salonmiete Maximilianstraße', 'Studio Rent Burford High Street', 'rent', 4850, 'bank_transfer', 'Bavaria Gewerbe AG', -26],
    ['Wareneinkauf Lumina Color', 'Color Supply Restock Lumina', 'supplies', 1120, 'bank_transfer', 'Lumina Color DE', -21],
    ['Strom & Fernwärme', 'Electricity & District Heating', 'utilities', 640, 'bank_transfer', 'Stadtwerke München', -18],
    ['Social Media Kampagne', 'Instagram Editorial Campaign', 'marketing', 490, 'card', 'Meta Ads Europe', -16],
    ['Wäschereiservice Handtücher', 'Organic Towel Laundry Service', 'maintenance', 320, 'bank_transfer', 'CleanTextil München', -14],
    ['Wareneinkauf Alpen Derm', 'Skincare Restock Alpen Derm', 'supplies', 890, 'bank_transfer', 'Alpen Derm Kosmetik', -11],
    ['Bio-Kaffee & Tee Sortiment', 'Guest Refreshments & Tea', 'other', 185, 'cash', 'Teehaus München', -9],
    ['Weiterbildung Balayage-Masterclass', 'Team Balayage Masterclass', 'team', 780, 'card', 'Atelier Academy', -8],
    ['Reinigungsservice Atelier', 'Evening Studio Cleaning', 'maintenance', 540, 'bank_transfer', 'Glanzwerk GmbH', -6],
    ['SalonTech Wartung Haartrockner', 'Dryer Calibration & Service', 'equipment', 210, 'card', 'SalonTech EU', -5],
    ['Floristik & Trockenblumen', 'Botanical Studio Arrangements', 'other', 145, 'cash', 'Blütenhaus Schwabing', -4],
    ['Wareneinkauf Véra Hair Lab', 'Shampoo & Care Restock', 'supplies', 760, 'bank_transfer', 'Véra Hair Lab', -3],
    ['Internet & Telefonie', 'Fiber Internet & Phone', 'utilities', 95, 'bank_transfer', 'Telekom Business', -2],
    ['Drucksachen & Terminkarten', 'Printed Appointment Cards', 'marketing', 165, 'card', 'Druckerei Lindner', -1],
    ['Schnittblumen Empfang', 'Fresh Reception Florals', 'other', 68, 'cash', 'Blütenhaus Schwabing', 0],
    ['Frische Früchte & Gebäck Team', 'Team Morning Refreshments', 'team', 54, 'cash', 'Bäckerei Neulinger', 0],
    ['Textilpflege Umhänge', 'Styling Cape Cleaning', 'maintenance', 92, 'cash', 'CleanTextil München', -12],
    ['Newsletter Software', 'Email Studio Tool', 'marketing', 49, 'card', 'MailTool EU', -15],
    ['Versicherung Betriebshaftpflicht', 'Salon Liability Insurance', 'other', 280, 'bank_transfer', 'Allianz Gewerbe', -24],
    ['Hygiene- & Einmalartikel', 'Hygiene & Gloves Order', 'supplies', 240, 'card', 'MedCare Supplies', -7],
    ['Spiegel-Beleuchtung Austausch', 'Mirror Warm LED Bulbs', 'maintenance', 128, 'card', 'Lichtwerk München', -19],
    ['Team-Meeting Mittagessen', 'Monthly Team Lunch', 'team', 195, 'card', 'Café Frischhut', -28],
  ];

  const expenses: ExpenseRecord[] = expenseSeeds.map((e, idx) => ({
    id: `exp-${idx + 1}`,
    titleDe: e[0],
    titleEn: e[1],
    category: e[2],
    amount: e[3],
    method: e[4],
    vendor: e[5],
    date: addDaysISO(today, e[6]),
  }));

  const notifications: NotificationItem[] = [
    {
      id: 'notif-1',
      type: 'booking',
      titleDe: 'Neue Buchungsanfrage',
      titleEn: 'New Booking Request',
      messageDe: 'Katrin Frank wünscht Damen-Signaturschnitt bei Lukas um 16:00 Uhr.',
      messageEn: 'Katrin Frank requested Signature Cut with Lukas at 16:00.',
      timestamp: new Date(Date.now() - 18 * 60000).toISOString(),
      read: false,
      linkRoute: 'bookings',
    },
    {
      id: 'notif-2',
      type: 'inventory',
      titleDe: 'Artikel ausverkauft',
      titleEn: 'Product Out of Stock',
      messageDe: 'Hitzeschutz Serum 150ml & Nagelöl Mandel & Zitrone haben Bestand 0.',
      messageEn: 'Heat Shield Serum 150ml & Almond Cuticle Oil reached 0 stock.',
      timestamp: new Date(Date.now() - 62 * 60000).toISOString(),
      read: false,
      linkRoute: 'inventory',
    },
    {
      id: 'notif-3',
      type: 'reminder',
      titleDe: 'Nächster Balayage-Termin',
      titleEn: 'Upcoming Balayage Session',
      messageDe: 'Paulina Sommer trifft um 12:00 Uhr bei Sophia in Color Lounge A ein.',
      messageEn: 'Paulina Sommer arrives at 12:00 with Sophia in Color Lounge A.',
      timestamp: new Date(Date.now() - 110 * 60000).toISOString(),
      read: false,
      linkRoute: 'calendar',
    },
    {
      id: 'notif-4',
      type: 'reschedule',
      titleDe: 'Termin verschoben',
      titleEn: 'Appointment Rescheduled',
      messageDe: 'Sarah König wurde von 10:30 auf 11:15 Uhr in Spa Suite I verlegt.',
      messageEn: 'Sarah König moved from 10:30 to 11:15 in Spa Suite I.',
      timestamp: new Date(Date.now() - 190 * 60000).toISOString(),
      read: true,
      linkRoute: 'calendar',
    },
    {
      id: 'notif-5',
      type: 'customer',
      titleDe: 'Neue Kundin angelegt',
      titleEn: 'New Customer Added',
      messageDe: 'Clara-Sophie Dietz hat sich für ihren ersten Besuch registriert.',
      messageEn: 'Clara-Sophie Dietz registered for her first salon visit.',
      timestamp: new Date(Date.now() - 320 * 60000).toISOString(),
      read: true,
      linkRoute: 'customers',
    },
    {
      id: 'notif-6',
      type: 'cancel',
      titleDe: 'Stornierung eingegangen',
      titleEn: 'Booking Cancelled',
      messageDe: 'Ein Termin für gestern Nachmittag wurde rechtzeitig storniert.',
      messageEn: 'An appointment from yesterday afternoon was cancelled in time.',
      timestamp: new Date(Date.now() - 920 * 60000).toISOString(),
      read: true,
      linkRoute: 'bookings',
    },
  ];

  const initial: SalonDataState = {
    professionals,
    workstations,
    customers,
    services,
    appointments,
    inventory,
    inventoryMovements,
    payments,
    expenses,
    notifications,
    settings: {
      salonName: 'Atelier Lumière',
      taglineDe: 'Haar, Beauty & Wellness · München',
      taglineEn: 'Hair, Beauty & Wellness · Munich',
      address: 'Maximilianstraße 42',
      city: '80538 München',
      phone: '+49 89 2429 8100',
      email: 'bonjour@atelier-lumiere.de',
      openingTime: '09:00',
      closingTime: '20:00',
      vatRate: 19,
      currency: 'EUR',
      defaultLanguage: 'de',
      bookingBufferMin: 10,
      autoConfirmBookings: false,
    },
    blogPosts: INITIAL_BLOG_POSTS,
    automations: INITIAL_AUTOMATIONS,
    aeoFaqs: INITIAL_AEO_FAQS,
    offers: createInitialOffers(),
    branches: DEFAULT_BRANCHES,
    activePlan: 'professional',
    attendance: [],
    vacancies: [],
    jobApplications: [],
    giftCards: [],
    membershipPlans: [],
    customerMemberships: [],
    loyaltyTransactions: [],
    customDomain: INITIAL_CUSTOM_DOMAIN,
    googleCalendarConnected: true,
    googleLastSyncAt: new Date(Date.now() - 8 * 60000).toISOString(),
  };
  return ensureBranchData(initial);
}
