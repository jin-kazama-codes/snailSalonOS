import {
  AttendanceRecord,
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

  return {
    ...state,
    branches,
    activePlan,
    workstations,
    professionals,
    appointments,
    payments,
    expenses,
    attendance,
  };
}
