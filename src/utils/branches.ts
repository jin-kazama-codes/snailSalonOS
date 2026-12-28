import {
  AttendanceRecord,
  Customer,
  CustomerMembership,
  GiftCard,
  JobApplication,
  JobVacancy,
  LoyaltyTransaction,
  MembershipPlan,
  PLAN_BRANCH_LIMITS,
  PlanTier,
  SalaryType,
  SalonBranch,
  SalonDataState,
} from '../types';
import { addDaysISO, getTodayISO } from './format';

export const DEFAULT_BRANCH_COLORS = [
  '#087D57', // Emerald
  '#D99A18', // Electric Amber
  '#6A9D35', // Lime
  '#0F766E', // Soft Teal
  '#6D28D9', // Violet
  '#B4434B', // Muted Rose
  '#2563EB', // Cobalt
];

export const DEFAULT_BRANCHES: SalonBranch[] = [
  {
    id: 'branch-1',
    name: 'Maximilianstraße',
    city: '80538 München',
    address: 'Maximilianstraße 42',
    phone: '+49 89 2429 8100',
    email: 'maximilianstrasse@atelier-lumiere.de',
    openingTime: '09:00',
    closingTime: '20:00',
    managerName: 'Elena Bergmann',
    active: true,
    isMain: true,
    accentColor: '#087D57',
    createdAt: '2023-03-15',
  },
  {
    id: 'branch-2',
    name: 'Schwabing',
    city: '80802 München',
    address: 'Leopoldstraße 78',
    phone: '+49 89 2429 8200',
    email: 'schwabing@atelier-lumiere.de',
    openingTime: '09:30',
    closingTime: '19:30',
    managerName: 'Marcus Lindner',
    active: true,
    isMain: false,
    accentColor: '#D99A18',
    createdAt: '2024-01-10',
  },
  {
    id: 'branch-3',
    name: 'Glockenbach',
    city: '80469 München',
    address: 'Fraunhoferstraße 19',
    phone: '+49 89 2429 8300',
    email: 'glockenbach@atelier-lumiere.de',
    openingTime: '10:00',
    closingTime: '20:00',
    managerName: 'Clara Hoffmann',
    active: true,
    isMain: false,
    accentColor: '#6A9D35',
    createdAt: '2024-09-01',
  },
];

const SEED_PRO_BRANCH_MAP: Record<string, string> = {
  'pro-1': 'branch-1',
  'pro-2': 'branch-1',
  'pro-4': 'branch-1',
  'pro-3': 'branch-2',
  'pro-5': 'branch-2',
  'pro-6': 'branch-2',
  'pro-7': 'branch-3',
  'pro-8': 'branch-3',
};

const SEED_WS_BRANCH_MAP: Record<string, string> = {
  'ws-1': 'branch-1',
  'ws-2': 'branch-1',
  'ws-4': 'branch-1',
  'ws-3': 'branch-2',
  'ws-5': 'branch-2',
  'ws-6': 'branch-2',
  'ws-7': 'branch-3',
  'ws-8': 'branch-3',
};

const SEED_PRO_SALARY: Record<
  string,
  { salaryType: SalaryType; baseSalary: number; bonus: number; customSkills: string[] }
> = {
  'pro-1': {
    salaryType: 'monthly',
    baseSalary: 3200,
    bonus: 250,
    customSkills: ['Trockenschnitt', 'Editorial Styling', 'Bridal'],
  },
  'pro-2': {
    salaryType: 'monthly',
    baseSalary: 2950,
    bonus: 200,
    customSkills: ['Balayage', 'Gloss Toning', 'AirTouch'],
  },
  'pro-3': {
    salaryType: 'hourly',
    baseSalary: 22,
    bonus: 0,
    customSkills: ['Fade Cut', 'Blowout', 'Beard Trim'],
  },
  'pro-4': {
    salaryType: 'monthly',
    baseSalary: 2800,
    bonus: 150,
    customSkills: ['Babylights', 'Color Correction', 'Keratin'],
  },
  'pro-5': {
    salaryType: 'hourly',
    baseSalary: 24,
    bonus: 100,
    customSkills: ['Curly Cuts', 'Botanical Gloss', 'Waves'],
  },
  'pro-6': {
    salaryType: 'monthly',
    baseSalary: 3100,
    bonus: 200,
    customSkills: ['HydraFacial', 'LED Therapy', 'Lymphatic'],
  },
  'pro-7': {
    salaryType: 'commission_only',
    baseSalary: 0,
    bonus: 150,
    customSkills: ['Aromatherapy', 'Deep Tissue', 'Head Spa'],
  },
  'pro-8': {
    salaryType: 'hourly',
    baseSalary: 20,
    bonus: 0,
    customSkills: ['Russian Manicure', 'Gel BIAB', 'Spa Pedicure'],
  },
};

export function parseTimeToMinutes(hhmm?: string): number | null {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

export function getNowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function calcAttendanceMinutes(record?: AttendanceRecord | null): {
  workedMin: number;
  breakMin: number;
} {
  if (!record || !record.clockIn) return { workedMin: 0, breakMin: 0 };
  const inMin = parseTimeToMinutes(record.clockIn);
  if (inMin === null) return { workedMin: 0, breakMin: 0 };
  const nowMin = parseTimeToMinutes(getNowHHMM()) ?? inMin;
  const outMin = record.clockOut
    ? parseTimeToMinutes(record.clockOut) ?? nowMin
    : Math.max(inMin, nowMin);
  const gross = Math.max(0, outMin - inMin);
  const breakMin = (record.breaks || []).reduce((sum, br) => {
    const bs = parseTimeToMinutes(br.start);
    if (bs === null) return sum;
    const be = br.end
      ? parseTimeToMinutes(br.end) ?? bs
      : Math.max(bs, Math.min(outMin, nowMin));
    return sum + Math.max(0, be - bs);
  }, 0);
  return {
    workedMin: Math.max(0, gross - breakMin),
    breakMin,
  };
}

export function formatMinutesHM(totalMin: number): string {
  const safe = Math.max(0, Math.round(totalMin));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function createSeedAttendance(
  professionals: Array<{ id: string; branchId?: string }>
): AttendanceRecord[] {
  const today = getTodayISO();
  const records: AttendanceRecord[] = [];
  const todayTemplates: Array<{
    clockIn?: string;
    clockOut?: string;
    breaks: AttendanceRecord['breaks'];
    status: AttendanceRecord['status'];
    notes?: string;
  }> = [
    {
      clockIn: '08:55',
      breaks: [{ id: 'br-t1', start: '13:00', end: '13:40', note: 'Lunch' }],
      status: 'present',
    },
    {
      clockIn: '09:28',
      breaks: [{ id: 'br-t2', start: '13:20', note: 'Lunch break' }],
      status: 'on_break',
    },
    {
      clockIn: '09:52',
      breaks: [],
      status: 'late',
      notes: 'S-Bahn delay (22 min)',
    },
    {
      clockIn: '08:58',
      breaks: [{ id: 'br-t4', start: '12:45', end: '13:25', note: 'Lunch' }],
      status: 'present',
    },
    {
      clockIn: '09:30',
      clockOut: '14:15',
      breaks: [{ id: 'br-t5', start: '12:00', end: '12:20', note: 'Coffee' }],
      status: 'checked_out',
    },
    {
      clockIn: '09:05',
      breaks: [{ id: 'br-t6', start: '13:05', end: '13:45', note: 'Lunch' }],
      status: 'present',
    },
    {
      breaks: [],
      status: 'on_leave',
      notes: 'Approved day off',
    },
    {
      clockIn: '10:02',
      breaks: [],
      status: 'present',
    },
  ];

  professionals.forEach((pro, idx) => {
    const tpl = todayTemplates[idx % todayTemplates.length];
    records.push({
      id: `att-${today}-${pro.id}`,
      professionalId: pro.id,
      branchId: pro.branchId,
      date: today,
      clockIn: tpl.clockIn,
      clockOut: tpl.clockOut,
      breaks: tpl.breaks,
      status: tpl.status,
      notes: tpl.notes,
    });

    // Seed previous 4 working days with clean completed logs
    for (let d = 1; d <= 4; d++) {
      const iso = addDaysISO(today, -d);
      const startHour = idx % 2 === 0 ? 9 : 10;
      const inMin = (idx * 3 + d) % 7;
      const endHour = startHour + 9;
      records.push({
        id: `att-${iso}-${pro.id}`,
        professionalId: pro.id,
        branchId: pro.branchId,
        date: iso,
        clockIn: `${String(startHour).padStart(2, '0')}:${String(inMin).padStart(2, '0')}`,
        clockOut: `${String(endHour).padStart(2, '0')}:${String((idx * 5) % 25).padStart(2, '0')}`,
        breaks: [
          {
            id: `br-${iso}-${pro.id}`,
            start: '13:00',
            end: '13:45',
            note: 'Lunch',
          },
        ],
        status: 'checked_out',
      });
    }
  });

  return records;
}

export function createSeedVacancies(branches: SalonBranch[]): JobVacancy[] {
  const today = getTodayISO();
  const b1 = branches[0]?.id || 'branch-1';
  const b2 = branches[1]?.id || b1;
  const b3 = branches[2]?.id || b1;

  return [
    {
      id: 'job-1',
      titleDe: 'Senior Colorist / Balayage-Spezialist (m/w/d)',
      titleEn: 'Senior Colourist / Balayage Specialist',
      departmentDe: 'Haar & Coloration',
      departmentEn: 'Hair & Colour',
      branchId: b1,
      employmentType: 'full_time',
      salaryRangeDe: '3.400 – 4.200 € / Monat + Provision',
      salaryRangeEn: '£36,000 – £44,000 / year + commission',
      descriptionDe:
        'Für unseren Hauptsalon an der Maximilianstraße suchen wir eine leidenschaftliche Farbexpertin bzw. einen Farbexperten mit Auge für weiche Übergänge, Glossings und gesunde Haarstruktur.',
      descriptionEn:
        'Join our flagship Burford house to craft soft, lived-in balayage, bespoke glossing, and restorative colour rituals in a calm, sunlit setting.',
      requirementsDe: [
        'Mindestens 4 Jahre Berufserfahrung in Balayage & Blond-Techniken',
        'Sicheres Beratungsgespür und gepflegtes Auftreten',
        'Teamgeist sowie Freude an regelmäßigen Masterclasses',
      ],
      requirementsEn: [
        '4+ years experience in freehand balayage & dimensional colour',
        'Warm, unhurried consultation style',
        'Passion for continuing education and botanical hair care',
      ],
      status: 'open',
      postedAt: addDaysISO(today, -6),
      applicantCount: 2,
      featured: true,
    },
    {
      id: 'job-2',
      titleDe: 'Stylist/in für Schnitt & Braut-Styling (m/w/d)',
      titleEn: 'Salon Stylist — Cuts & Bridal',
      departmentDe: 'Styling & Events',
      departmentEn: 'Styling & Bridal',
      branchId: b2,
      employmentType: 'part_time',
      salaryRangeDe: '22 – 26 € / Std. + Trinkgeld & Bonus',
      salaryRangeEn: '£18 – £22 / hour + tips & bonus',
      descriptionDe:
        'Unterstützen Sie unser Team in Schwabing an 3–4 Tagen pro Woche mit präzisen Damen- und Herrenschnitten sowie zeitlosen Braut- und Event-Stylings.',
      descriptionEn:
        'Support our Stow-on-the-Wold salon 3–4 days a week delivering effortless tailored cuts, signature blowouts, and timeless countryside bridal styling.',
      requirementsDe: [
        'Abgeschlossene Friseurausbildung oder gleichwertige Erfahrung',
        'Gefühl für moderne Trocken- und Stufenschnitte',
        'Flexibilität an ausgewählten Samstagen',
      ],
      requirementsEn: [
        'NVQ Level 3 or equivalent salon experience',
        'Confidence with precision cuts and soft bridal waves',
        'Availability for selected Saturday bookings',
      ],
      status: 'open',
      postedAt: addDaysISO(today, -11),
      applicantCount: 1,
      featured: false,
    },
    {
      id: 'job-3',
      titleDe: 'Kosmetiker/in & Spa-Therapeut/in (m/w/d)',
      titleEn: 'Botanical Facialist & Spa Therapist',
      departmentDe: 'Spa & Hautpflege',
      departmentEn: 'Spa & Skincare',
      branchId: b3,
      employmentType: 'full_time',
      salaryRangeDe: '3.000 – 3.500 € / Monat + Bonus',
      salaryRangeEn: '£29,000 – £34,000 / year + bonus',
      descriptionDe:
        'Leiten Sie entspannende Gesichtsbehandlungen, Gua-Sha-Rituale und Aromatherapie-Massagen in unserer ruhigen Spa-Suite im Glockenbachviertel.',
      descriptionEn:
        'Lead restorative facials, lymphatic gua sha rituals, and aromatherapy treatments inside our peaceful Chipping Norton garden spa suite.',
      requirementsDe: [
        'Ausbildung in Kosmetik, Dermatologie-Assistenz oder Spa-Therapie',
        'Erfahrung mit empfindlicher Haut und botanischen Wirkstoffen',
        'Ruhige, achtsame Arbeitsweise',
      ],
      requirementsEn: [
        'CIDESCO, CIBTAC, or Level 3/4 beauty therapy qualification',
        'Experience with sensitive skin and botanical formulations',
        'Calm, attentive guest presence',
      ],
      status: 'open',
      postedAt: addDaysISO(today, -4),
      applicantCount: 0,
      featured: true,
    },
    {
      id: 'job-4',
      titleDe: 'Auszubildende/r im Friseurhandwerk (m/w/d)',
      titleEn: 'Apprentice Hair Stylist',
      departmentDe: 'Ausbildung',
      departmentEn: 'Apprenticeship',
      branchId: b1,
      employmentType: 'apprenticeship',
      salaryRangeDe: '1.100 – 1.350 € / Monat + Weiterbildung',
      salaryRangeEn: 'Paid apprenticeship + weekly academy training',
      descriptionDe:
        'Starten Sie Ihre Karriere mit individueller Begleitung durch unsere Master-Stylisten, festen Trainingstagen und echtem Kundenkontakt vom ersten Monat an.',
      descriptionEn:
        'Launch your hairdressing career alongside our senior stylists with dedicated weekly model training, mentorship, and hands-on salon experience from day one.',
      requirementsDe: [
        'Begeisterung für Ästhetik, Handwerk und Gastfreundschaft',
        'Zuverlässigkeit und Lernbereitschaft',
        'Kein Vorwissen erforderlich — wir bilden Sie umfassend aus',
      ],
      requirementsEn: [
        'Enthusiasm for craft, style, and hospitality',
        'Reliability and eagerness to learn every week',
        'No prior salon experience required',
      ],
      status: 'open',
      postedAt: addDaysISO(today, -2),
      applicantCount: 0,
      featured: false,
    },
  ];
}

export function createSeedJobApplications(): JobApplication[] {
  const today = getTodayISO();
  return [
    {
      id: 'app-1',
      jobId: 'job-1',
      name: 'Charlotte Hayes',
      email: 'charlotte.hayes@example.co.uk',
      phone: '+44 7700 900182',
      message:
        'Five years specialising in lived-in blondes and botanical glosses. Would love to visit the salon and share my portfolio.',
      submittedAt: `${addDaysISO(today, -3)}T11:20:00`,
    },
    {
      id: 'app-2',
      jobId: 'job-1',
      name: 'Hannah Lindemann',
      email: 'hannah.l@example.de',
      phone: '+49 172 4489012',
      message:
        'Sehr begeistert von eurer ruhigen Ästhetik und der Arbeit mit sanften Farbtechniken.',
      submittedAt: `${addDaysISO(today, -1)}T15:45:00`,
    },
    {
      id: 'app-3',
      jobId: 'job-2',
      name: 'Sophie Bennett',
      email: 'sophie.bennett@example.co.uk',
      phone: '+44 7700 900419',
      message:
        'Experienced bridal and editorial stylist relocating to the Cotswolds this spring.',
      submittedAt: `${addDaysISO(today, -2)}T09:10:00`,
    },
  ];
}

export function createSeedMembershipPlans(): MembershipPlan[] {
  return [
    {
      id: 'mp-1',
      nameDe: 'Blowout Club',
      nameEn: 'Blowout Club',
      priceMonthly: 119,
      includedVisits: 2,
      discountPercent: 10,
      descriptionDe: '2 Luxury Blowouts pro Monat + 10% Rabatt auf Haarpflege-Produkte.',
      descriptionEn: '2 luxury blowouts per month + 10% off retail haircare.',
    },
    {
      id: 'mp-2',
      nameDe: 'Botanical Glow Abo',
      nameEn: 'Botanical Glow Membership',
      priceMonthly: 159,
      includedVisits: 1,
      discountPercent: 15,
      descriptionDe: '1 Hydra-Glow Facial monatlich + 15% auf weitere Spa-Behandlungen.',
      descriptionEn: '1 Hydra-Glow facial every month + 15% off extra spa rituals.',
    },
    {
      id: 'mp-3',
      nameDe: 'Gentlemen Grooming Pass',
      nameEn: 'Gentlemen Grooming Pass',
      priceMonthly: 79,
      includedVisits: 1,
      discountPercent: 10,
      descriptionDe: '1 Herrenschnitt & Finish monatlich inklusive Styling-Beratung.',
      descriptionEn: '1 tailored men’s cut & finish each month with complimentary styling.',
    },
  ];
}

export function createSeedGiftCards(branches: SalonBranch[]): GiftCard[] {
  const today = getTodayISO();
  const b1 = branches[0]?.id || 'branch-1';
  const b2 = branches[1]?.id || b1;
  const b3 = branches[2]?.id || b1;
  return [
    {
      id: 'gc-1',
      code: 'GC-2026-4821',
      recipientName: 'Claire Thornton',
      recipientEmail: 'claire.t@example.co.uk',
      senderName: 'Oliver Thornton',
      message: 'Happy birthday — enjoy a peaceful morning at the salon.',
      initialValue: 150,
      balance: 150,
      currency: 'EUR',
      branchId: b1,
      status: 'active',
      issuedAt: addDaysISO(today, -12),
      expiresAt: addDaysISO(today, 353),
    },
    {
      id: 'gc-2',
      code: 'GC-2026-7390',
      recipientName: 'Anna-Lena Maier',
      recipientEmail: 'anna.maier@example.de',
      senderName: 'Jonas Maier',
      message: 'Für deine wohlverdiente Auszeit.',
      initialValue: 120,
      balance: 45,
      currency: 'EUR',
      branchId: b2,
      status: 'active',
      issuedAt: addDaysISO(today, -34),
      expiresAt: addDaysISO(today, 331),
    },
    {
      id: 'gc-3',
      code: 'GC-2026-1104',
      recipientName: 'Johanna Berger',
      recipientEmail: 'j.berger@example.de',
      senderName: 'Marieke Lindner',
      initialValue: 80,
      balance: 0,
      currency: 'EUR',
      branchId: b3,
      status: 'redeemed',
      issuedAt: addDaysISO(today, -65),
      expiresAt: addDaysISO(today, 300),
    },
    {
      id: 'gc-4',
      code: 'GC-2026-9512',
      recipientName: 'Amelia Whitaker',
      recipientEmail: 'amelia.w@example.co.uk',
      senderName: 'Sarah Whitaker',
      initialValue: 200,
      balance: 200,
      currency: 'EUR',
      branchId: b1,
      status: 'active',
      issuedAt: addDaysISO(today, -5),
      expiresAt: addDaysISO(today, 360),
    },
  ];
}

export function createSeedCustomerMemberships(
  customers: Customer[],
  branches: SalonBranch[]
): CustomerMembership[] {
  const today = getTodayISO();
  const b1 = branches[0]?.id || 'branch-1';
  const b2 = branches[1]?.id || b1;
  const pick = (i: number) => customers[i]?.id || customers[0]?.id || 'cust-1';
  return [
    {
      id: 'cm-1',
      planId: 'mp-1',
      customerId: pick(0),
      branchId: b1,
      status: 'active',
      startedAt: addDaysISO(today, -95),
      nextBillingDate: addDaysISO(today, 12),
      usedVisitsThisMonth: 1,
    },
    {
      id: 'cm-2',
      planId: 'mp-2',
      customerId: pick(1),
      branchId: b1,
      status: 'active',
      startedAt: addDaysISO(today, -62),
      nextBillingDate: addDaysISO(today, 18),
      usedVisitsThisMonth: 0,
    },
    {
      id: 'cm-3',
      planId: 'mp-3',
      customerId: pick(3),
      branchId: b2,
      status: 'active',
      startedAt: addDaysISO(today, -45),
      nextBillingDate: addDaysISO(today, 5),
      usedVisitsThisMonth: 1,
    },
  ];
}

export function createSeedLoyaltyTransactions(
  customers: Customer[]
): LoyaltyTransaction[] {
  const today = getTodayISO();
  const out: LoyaltyTransaction[] = [];
  customers.slice(0, 8).forEach((c, idx) => {
    out.push({
      id: `loy-${c.id}-1`,
      customerId: c.id,
      points: 180 + idx * 35,
      reasonDe: 'Besuch & Pflegeprodukte',
      reasonEn: 'Salon visit & retail care',
      date: addDaysISO(today, -(idx * 4 + 3)),
    });
    if (idx % 2 === 0) {
      out.push({
        id: `loy-${c.id}-2`,
        customerId: c.id,
        points: -100,
        reasonDe: 'Eingelöst: 10 € Rabatt auf Service',
        reasonEn: 'Redeemed: €10 off service',
        date: addDaysISO(today, -(idx * 2 + 1)),
      });
    }
  });
  return out;
}

export function getMainBranchId(branches: SalonBranch[]): string {
  return branches.find((b) => b.isMain)?.id || branches[0]?.id || 'branch-1';
}

export function getPlanBranchLimit(plan?: PlanTier): number {
  if (!plan || !(plan in PLAN_BRANCH_LIMITS)) {
    return PLAN_BRANCH_LIMITS.professional;
  }
  return PLAN_BRANCH_LIMITS[plan];
}

export function getPlanLabel(plan: PlanTier): string {
  if (plan === 'starter') return 'Starter';
  if (plan === 'growth') return 'Growth';
  return 'Professional';
}

/**
 * Ensures any fresh or localStorage-restored SalonDataState has valid branches,
 * activePlan, branchId links, salary/skills profiles, and attendance logs.
 */
export function ensureBranchData(state: SalonDataState): SalonDataState {
  const branches: SalonBranch[] =
    Array.isArray(state.branches) && state.branches.length > 0
      ? state.branches
      : DEFAULT_BRANCHES;

  const activePlan: PlanTier =
    state.activePlan === 'starter' ||
    state.activePlan === 'growth' ||
    state.activePlan === 'professional'
      ? state.activePlan
      : 'professional';

  const branchIds = new Set(branches.map((b) => b.id));
  const fallbackBranchId = getMainBranchId(branches);
  const pickBranch = (candidate?: string, fallback?: string): string => {
    if (candidate && branchIds.has(candidate)) return candidate;
    if (fallback && branchIds.has(fallback)) return fallback;
    return fallbackBranchId;
  };

  const workstations = state.workstations.map((ws) => ({
    ...ws,
    branchId: pickBranch(ws.branchId, SEED_WS_BRANCH_MAP[ws.id]),
  }));

  const professionals = state.professionals.map((pro) => {
    const seedProfile = SEED_PRO_SALARY[pro.id];
    return {
      ...pro,
      branchId: pickBranch(pro.branchId, SEED_PRO_BRANCH_MAP[pro.id]),
      salaryType: pro.salaryType || seedProfile?.salaryType || 'monthly',
      baseSalary:
        typeof pro.baseSalary === 'number'
          ? pro.baseSalary
          : seedProfile?.baseSalary ?? 2600,
      bonus: typeof pro.bonus === 'number' ? pro.bonus : seedProfile?.bonus ?? 0,
      customSkills: Array.isArray(pro.customSkills)
        ? pro.customSkills
        : seedProfile?.customSkills || [],
    };
  });

  const proBranchMap = new Map(professionals.map((p) => [p.id, p.branchId || fallbackBranchId]));

  const appointments = state.appointments.map((apt) => ({
    ...apt,
    branchId: pickBranch(apt.branchId, proBranchMap.get(apt.professionalId)),
  }));

  const aptBranchMap = new Map(appointments.map((a) => [a.id, a.branchId || fallbackBranchId]));

  const payments = state.payments.map((pay) => ({
    ...pay,
    branchId: pickBranch(
      pay.branchId,
      (pay.appointmentId ? aptBranchMap.get(pay.appointmentId) : undefined) ||
        (pay.professionalId ? proBranchMap.get(pay.professionalId) : undefined)
    ),
  }));

  const expenseBranchIds = branches.map((b) => b.id);
  const expenses = state.expenses.map((exp, idx) => ({
    ...exp,
    branchId: pickBranch(exp.branchId, expenseBranchIds[idx % expenseBranchIds.length]),
  }));

  const attendance: AttendanceRecord[] =
    Array.isArray(state.attendance) && state.attendance.length > 0
      ? state.attendance.map((rec) => ({
          ...rec,
          branchId: pickBranch(rec.branchId, proBranchMap.get(rec.professionalId)),
          breaks: Array.isArray(rec.breaks) ? rec.breaks : [],
        }))
      : createSeedAttendance(professionals);

  const vacancies: JobVacancy[] =
    Array.isArray(state.vacancies) && state.vacancies.length > 0
      ? state.vacancies.map((v) => ({
          ...v,
          branchId: pickBranch(v.branchId),
          requirementsDe: Array.isArray(v.requirementsDe) ? v.requirementsDe : [],
          requirementsEn: Array.isArray(v.requirementsEn) ? v.requirementsEn : [],
          applicantCount: typeof v.applicantCount === 'number' ? v.applicantCount : 0,
        }))
      : createSeedVacancies(branches);

  const jobApplications: JobApplication[] = Array.isArray(state.jobApplications)
    ? state.jobApplications
    : createSeedJobApplications();

  const customers: Customer[] = state.customers.map((c, idx) => ({
    ...c,
    loyaltyPoints:
      typeof c.loyaltyPoints === 'number'
        ? c.loyaltyPoints
        : idx < 8
        ? idx % 2 === 0
          ? 80 + idx * 35
          : 180 + idx * 35
        : (idx * 25) % 240,
  }));

  const giftCards: GiftCard[] =
    Array.isArray(state.giftCards) && state.giftCards.length > 0
      ? state.giftCards.map((g) => ({ ...g, branchId: pickBranch(g.branchId) }))
      : createSeedGiftCards(branches);

  const membershipPlans: MembershipPlan[] =
    Array.isArray(state.membershipPlans) && state.membershipPlans.length > 0
      ? state.membershipPlans
      : createSeedMembershipPlans();

  const customerMemberships: CustomerMembership[] = Array.isArray(
    state.customerMemberships
  )
    ? state.customerMemberships.map((m) => ({
        ...m,
        branchId: pickBranch(m.branchId),
      }))
    : createSeedCustomerMemberships(customers, branches);

  const loyaltyTransactions: LoyaltyTransaction[] = Array.isArray(
    state.loyaltyTransactions
  )
    ? state.loyaltyTransactions
    : createSeedLoyaltyTransactions(customers);

  return {
    ...state,
    branches,
    activePlan,
    workstations,
    professionals,
    customers,
    appointments,
    payments,
    expenses,
    attendance,
    vacancies,
    jobApplications,
    giftCards,
    membershipPlans,
    customerMemberships,
    loyaltyTransactions,
  };
}
