export type Language = 'de' | 'en';
export type ThemeMode = 'light' | 'dark';
export type UserRole = 'admin' | 'professional';
export type PlanTier = 'starter' | 'growth' | 'professional';

export const PLAN_BRANCH_LIMITS: Record<PlanTier, number> = {
  starter: 1,
  growth: 3,
  professional: 7,
};

export interface SalonBranch {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  openingTime: string;
  closingTime: string;
  managerName?: string;
  active: boolean;
  isMain?: boolean;
  accentColor?: string;
  createdAt: string;
}

export type BookingStatus =
  | 'new_request'
  | 'confirmed'
  | 'checked_in'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type PaymentStatus = 'pending' | 'paid' | 'partial' | 'refunded';
export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'other';

export type ProAvailabilityStatus = 'available' | 'busy' | 'on_break' | 'off_duty';
export type WorkstationStatus = 'available' | 'occupied' | 'reserved' | 'unavailable';
export type SalaryType = 'monthly' | 'hourly' | 'commission_only';
export type AttendanceStatus =
  | 'present'
  | 'on_break'
  | 'checked_out'
  | 'late'
  | 'absent'
  | 'on_leave';

export interface AttendanceBreak {
  id: string;
  start: string; // HH:mm
  end?: string; // HH:mm
  note?: string;
}

export interface AttendanceRecord {
  id: string;
  professionalId: string;
  branchId?: string;
  date: string; // YYYY-MM-DD
  clockIn?: string; // HH:mm
  clockOut?: string; // HH:mm
  breaks: AttendanceBreak[];
  status: AttendanceStatus;
  notes?: string;
}

export type ServiceCategory =
  | 'haircut'
  | 'coloring'
  | 'styling'
  | 'facial'
  | 'skincare'
  | 'manicure'
  | 'pedicure'
  | 'massage'
  | 'beauty';

export type InventoryCategory =
  | 'hair_products'
  | 'skincare'
  | 'beauty_products'
  | 'consumables'
  | 'equipment';

export type ExpenseCategory =
  | 'rent'
  | 'supplies'
  | 'utilities'
  | 'marketing'
  | 'equipment'
  | 'team'
  | 'maintenance'
  | 'other';

export type NavRoute =
  | 'dashboard'
  | 'bookings'
  | 'calendar'
  | 'professionals'
  | 'vacancies'
  | 'customers'
  | 'services'
  | 'offers'
  | 'inventory'
  | 'pos'
  | 'cashflow'
  | 'insights'
  | 'automations'
  | 'growth'
  | 'assistant'
  | 'settings'
  | 'my_dashboard'
  | 'my_calendar'
  | 'my_appointments'
  | 'my_customers'
  | 'my_availability'
  | 'my_profile';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  titleDe: string;
  titleEn: string;
  avatar?: string;
  avatarColor: string;
  professionalId?: string;
}

export interface WorkingHours {
  day: number; // 1 = Mon ... 7 = Sun
  active: boolean;
  start: string; // HH:mm
  end: string;
  breakStart: string;
  breakEnd: string;
}

export interface Professional {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobTitleDe: string;
  jobTitleEn: string;
  specializations: ServiceCategory[];
  avatar?: string;
  avatarColor: string;
  status: ProAvailabilityStatus;
  assignedWorkstationId: string;
  workingHours: WorkingHours[];
  holidays: string[]; // ISO YYYY-MM-DD
  bioDe: string;
  bioEn: string;
  rating: number;
  yearsExperience: number;
  commissionRate?: number; // percentage 0..100
  salaryType?: SalaryType;
  baseSalary?: number; // EUR/month for 'monthly', EUR/hour for 'hourly'
  bonus?: number; // monthly fixed bonus EUR
  customSkills?: string[];
  branchId?: string;
}

export interface Workstation {
  id: string;
  name: string;
  zone: 'hair' | 'color' | 'spa';
  status: WorkstationStatus;
  assignedProfessionalId?: string;
  notes?: string;
  branchId?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  birthday: string; // YYYY-MM-DD
  preferredLanguage: Language;
  favoriteServiceIds: string[];
  notes: string;
  avatarColor: string;
  createdAt: string; // YYYY-MM-DD
  lastVisit?: string; // YYYY-MM-DD
  loyaltyPoints?: number;
}

export interface ServiceItem {
  id: string;
  nameDe: string;
  nameEn: string;
  category: ServiceCategory;
  descriptionDe: string;
  descriptionEn: string;
  price: number;
  durationMin: number;
  professionalIds: string[];
  active: boolean;
  isBundle?: boolean;
  bundleServiceIds?: string[];
  imageKey?: 'hair' | 'spa' | 'product';
}

export interface Appointment {
  id: string;
  customerId: string;
  professionalId: string;
  serviceIds: string[];
  workstationId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMin: number;
  price: number;
  discount: number;
  promoCode?: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  notes: string;
  createdAt: string;
  branchId?: string;
}

export type OfferType = 'percent' | 'fixed';
export type OfferAudience = 'all' | 'new_clients' | 'returning' | 'vip';

export interface OfferItem {
  id: string;
  code: string;
  titleDe: string;
  titleEn: string;
  descriptionDe: string;
  descriptionEn: string;
  type: OfferType;
  value: number;
  minSpend: number;
  maxDiscount?: number;
  audience: OfferAudience;
  serviceIds: string[];
  startDate: string;
  endDate: string;
  usageLimit?: number;
  usedCount: number;
  revenueGenerated: number;
  totalDiscountGiven: number;
  active: boolean;
  featuredOnWebsite: boolean;
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  reasonDe: string;
  reasonEn: string;
  date: string; // ISO
  actorName: string;
}

export interface InventoryProduct {
  id: string;
  nameDe: string;
  nameEn: string;
  sku: string;
  category: InventoryCategory;
  stock: number;
  minStock: number;
  purchasePrice: number;
  sellingPrice: number;
  supplier: string;
  unit: string;
  hasPhoto?: boolean;
}

export interface PaymentTransaction {
  id: string;
  appointmentId?: string;
  customerId?: string;
  descriptionDe: string;
  descriptionEn: string;
  amount: number;
  discount: number;
  type: 'payment' | 'income' | 'refund';
  method: PaymentMethod;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  professionalId?: string;
  branchId?: string;
}

export interface ExpenseRecord {
  id: string;
  titleDe: string;
  titleEn: string;
  category: ExpenseCategory;
  amount: number;
  method: PaymentMethod;
  date: string; // YYYY-MM-DD
  vendor: string;
  notes?: string;
  branchId?: string;
}

export interface NotificationItem {
  id: string;
  type: 'booking' | 'cancel' | 'reminder' | 'reschedule' | 'inventory' | 'customer';
  titleDe: string;
  titleEn: string;
  messageDe: string;
  messageEn: string;
  timestamp: string; // ISO
  read: boolean;
  linkRoute?: NavRoute;
}

export interface SalonSettings {
  salonName: string;
  taglineDe: string;
  taglineEn: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  openingTime: string;
  closingTime: string;
  vatRate: number;
  currency: 'EUR';
  defaultLanguage: Language;
  bookingBufferMin: number;
  autoConfirmBookings: boolean;
}

export interface PendingAIAction {
  id: string;
  type:
    | 'create_booking'
    | 'reschedule_booking'
    | 'cancel_booking'
    | 'create_customer'
    | 'add_expense'
    | 'update_inventory';
  summaryDe: string;
  summaryEn: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'executed' | 'dismissed';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  chartData?: Array<{ name: string; value: number; color?: string }>;
  chartTitle?: string;
  chartUnit?: '€' | '';
  cards?: Array<{
    title: string;
    subtitle: string;
    meta: string;
    tone?: 'neutral' | 'warn' | 'good' | 'danger';
  }>;
  action?: PendingAIAction;
}

export interface BlogPost {
  id: string;
  titleDe: string;
  titleEn: string;
  excerptDe: string;
  excerptEn: string;
  contentDe: string;
  contentEn: string;
  categoryDe: string;
  categoryEn: string;
  authorName: string;
  readTimeMin: number;
  publishDate: string; // YYYY-MM-DD
  status: 'published' | 'scheduled' | 'draft';
  imageUrl: string;
  seoKeyword: string;
}

export interface AutomationRule {
  id: string;
  agentFirstName: string;
  agentAvatar: string;
  channel: 'whatsapp' | 'email' | 'calendar' | 'planner' | 'review';
  titleDe: string;
  titleEn: string;
  descriptionDe: string;
  descriptionEn: string;
  triggerLabelDe: string;
  triggerLabelEn: string;
  enabled: boolean;
  sentCount: number;
  lastRunAt?: string;
}

export interface AeoFaqItem {
  id: string;
  questionDe: string;
  questionEn: string;
  answerDe: string;
  answerEn: string;
}

export type JobEmploymentType =
  | 'full_time'
  | 'part_time'
  | 'freelance'
  | 'apprenticeship';

export type JobStatus = 'open' | 'paused' | 'closed';

export interface JobVacancy {
  id: string;
  titleDe: string;
  titleEn: string;
  departmentDe: string;
  departmentEn: string;
  branchId: string;
  employmentType: JobEmploymentType;
  salaryRangeDe?: string;
  salaryRangeEn?: string;
  descriptionDe: string;
  descriptionEn: string;
  requirementsDe: string[];
  requirementsEn: string[];
  status: JobStatus;
  postedAt: string; // YYYY-MM-DD
  applicantCount: number;
  featured?: boolean;
}

export interface JobApplication {
  id: string;
  jobId: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  submittedAt: string; // ISO string
}

export type GiftCardStatus = 'active' | 'redeemed' | 'expired';

export interface GiftCard {
  id: string;
  code: string;
  recipientName: string;
  recipientEmail: string;
  senderName?: string;
  message?: string;
  initialValue: number;
  balance: number;
  currency: 'EUR' | 'GBP';
  branchId: string;
  status: GiftCardStatus;
  issuedAt: string; // YYYY-MM-DD
  expiresAt: string; // YYYY-MM-DD
}

export interface MembershipPlan {
  id: string;
  nameDe: string;
  nameEn: string;
  priceMonthly: number;
  includedVisits: number;
  discountPercent: number;
  descriptionDe: string;
  descriptionEn: string;
}

export type MembershipStatus = 'active' | 'paused' | 'cancelled';

export interface CustomerMembership {
  id: string;
  planId: string;
  customerId: string;
  branchId: string;
  status: MembershipStatus;
  startedAt: string; // YYYY-MM-DD
  nextBillingDate: string; // YYYY-MM-DD
  usedVisitsThisMonth: number;
}

export interface LoyaltyTransaction {
  id: string;
  customerId: string;
  points: number; // positive = earned, negative = redeemed
  reasonDe: string;
  reasonEn: string;
  date: string; // YYYY-MM-DD
  serviceId?: string;
  appointmentId?: string;
}

export interface SalonDataState {
  professionals: Professional[];
  workstations: Workstation[];
  customers: Customer[];
  services: ServiceItem[];
  appointments: Appointment[];
  inventory: InventoryProduct[];
  inventoryMovements: InventoryMovement[];
  payments: PaymentTransaction[];
  expenses: ExpenseRecord[];
  notifications: NotificationItem[];
  settings: SalonSettings;
  blogPosts: BlogPost[];
  automations: AutomationRule[];
  aeoFaqs: AeoFaqItem[];
  offers: OfferItem[];
  branches: SalonBranch[];
  activePlan: PlanTier;
  attendance: AttendanceRecord[];
  vacancies: JobVacancy[];
  jobApplications: JobApplication[];
  giftCards: GiftCard[];
  membershipPlans: MembershipPlan[];
  customerMemberships: CustomerMembership[];
  loyaltyTransactions: LoyaltyTransaction[];
  customDomain: string;
  googleCalendarConnected: boolean;
  googleLastSyncAt?: string;
}
