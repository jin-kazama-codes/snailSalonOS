import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Send,
  X,
  RotateCcw,
  Check,
  XCircle,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useSalon } from '../../context/SalonContext';
import { ChatMessage, PendingAIAction } from '../../types';
import { addDaysISO, formatCurrency, formatDate, getTodayISO, hasTimeOverlap, localizeUnit } from '../../utils/format';
import { SparklesCore } from '../common/AceternityEffects';
import { GlassCard, InputClass } from '../common/UI';

const MINI_COLORS = ['#20D995', '#FFB020', '#B7FF4A', '#4FD1C5', '#A78BFA'];

function daysUntilBday(iso: string): number {
  const [, m, d] = iso.split('-').map(Number);
  const now = new Date();
  const target = new Date(now.getFullYear(), m - 1, d);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (target < todayStart) target.setFullYear(now.getFullYear() + 1);
  return Math.round((target.getTime() - todayStart.getTime()) / 86400000);
}

const AssistantBody: React.FC<{ compact?: boolean; onClose?: () => void }> = ({
  compact = false,
  onClose,
}) => {
  const {
    data,
    language,
    t,
    theme,
    addAppointment,
    updateAppointmentStatus,
    updateAppointment,
    addCustomer,
    addExpense,
    adjustInventoryStock,
  } = useSalon();

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'msg-welcome',
      role: 'assistant',
      content: t.assistant.greeting,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'msg-welcome' ? { ...m, content: t.assistant.greeting } : m))
    );
  }, [language, t.assistant.greeting]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const buildResponse = (prompt: string): Omit<ChatMessage, 'id' | 'role' | 'timestamp'> => {
    const q = prompt.toLowerCase();
    const today = getTodayISO();
    const tomorrow = addDaysISO(today, 1);
    const de = language === 'de';

    // 1. Action: Create booking
    if (
      (q.includes('create') || q.includes('book') || q.includes('erstelle') || q.includes('buche') || q.includes('neuen termin')) &&
      (q.includes('booking') || q.includes('appointment') || q.includes('termin'))
    ) {
      const cust = data.customers[0];
      const pro = data.professionals[1] || data.professionals[0];
      const srv = data.services[0];
      const targetDate = q.includes('today') || q.includes('heute') ? today : tomorrow;
      const timeMatch = prompt.match(/\b(\d{1,2}:\d{2})\b/);
      const time = timeMatch ? timeMatch[1].padStart(5, '0') : '14:00';
      return {
        content: de
          ? 'Gerne! Ich habe folgenden Termin vorbereitet. Bitte bestätigen Sie vor der Anlage:'
          : 'Certainly! I prepared this booking. Please confirm before I add it to the calendar:',
        action: {
          id: `act-${Date.now()}`,
          type: 'create_booking',
          summaryDe: `${cust.name} · ${srv.nameDe} bei ${pro.name} am ${formatDate(targetDate, 'de', 'medium')} um ${time} (${formatCurrency(srv.price, 'de')})`,
          summaryEn: `${cust.name} · ${srv.nameEn} with ${pro.name} on ${formatDate(targetDate, 'en', 'medium')} at ${time} (${formatCurrency(srv.price, 'en')})`,
          payload: {
            customerId: cust.id,
            professionalId: pro.id,
            serviceIds: [srv.id],
            workstationId: pro.assignedWorkstationId,
            date: targetDate,
            startTime: time,
            durationMin: srv.durationMin,
            price: srv.price,
          },
          status: 'pending',
        },
      };
    }

    // 2. Action: Cancel appointment
    if (q.includes('cancel') && (q.includes('next') || q.includes('last') || q.includes('latest')) || q.includes('storniere')) {
      const candidate = data.appointments.find(
        (a) => a.date >= today && (a.status === 'new_request' || a.status === 'confirmed')
      );
      if (candidate) {
        const c = data.customers.find((x) => x.id === candidate.customerId);
        return {
          content: de
            ? 'Ich habe den folgenden anstehenden Termin zum Stornieren ausgewählt:'
            : 'I found this upcoming appointment to cancel:',
          action: {
            id: `act-${Date.now()}`,
            type: 'cancel_booking',
            summaryDe: `Termin stornieren: ${c?.name} am ${formatDate(candidate.date, 'de', 'medium')} um ${candidate.startTime}`,
            summaryEn: `Cancel appointment: ${c?.name} on ${formatDate(candidate.date, 'en', 'medium')} at ${candidate.startTime}`,
            payload: { appointmentId: candidate.id },
            status: 'pending',
          },
        };
      }
    }

    // 3. Action: Reschedule appointment
    if (q.includes('reschedule') || q.includes('verschiebe')) {
      const candidate = data.appointments.find((a) => a.date === today && a.status === 'confirmed');
      if (candidate) {
        const c = data.customers.find((x) => x.id === candidate.customerId);
        return {
          content: de
            ? 'Bitte bestätigen Sie die Verschiebung auf morgen um 15:00 Uhr:'
            : 'Please confirm rescheduling this appointment to tomorrow at 15:00:',
          action: {
            id: `act-${Date.now()}`,
            type: 'reschedule_booking',
            summaryDe: `${c?.name}: ${candidate.startTime} heute → 15:00 morgen`,
            summaryEn: `${c?.name}: ${candidate.startTime} today → 15:00 tomorrow`,
            payload: { appointmentId: candidate.id, date: tomorrow, startTime: '15:00' },
            status: 'pending',
          },
        };
      }
    }

    // 4. Action: Add expense
    if ((q.includes('add') || q.includes('record') || q.includes('erfasse')) && (q.includes('expense') || q.includes('ausgabe'))) {
      const numMatch = prompt.match(/\b(\d{2,4})\b/);
      const amount = numMatch ? Number(numMatch[1]) : 120;
      return {
        content: de
          ? 'Bitte bestätigen Sie die Buchung dieser Ausgabe:'
          : 'Please confirm recording this expense:',
        action: {
          id: `act-${Date.now()}`,
          type: 'add_expense',
          summaryDe: `Ausgabe erfassen: Studio-Material · ${formatCurrency(amount, 'de')}`,
          summaryEn: `Record expense: Studio supplies · ${formatCurrency(amount, 'en')}`,
          payload: { amount, title: de ? 'Studio-Material' : 'Studio Supplies' },
          status: 'pending',
        },
      };
    }

    // 5. Action: Add customer
    if ((q.includes('add') || q.includes('create') || q.includes('erstelle') || q.includes('neue')) && (q.includes('customer') || q.includes('kund'))) {
      return {
        content: de
          ? 'Soll ich diese neue Kundin im Verzeichnis anlegen?'
          : 'Would you like me to add this new customer profile?',
        action: {
          id: `act-${Date.now()}`,
          type: 'create_customer',
          summaryDe: 'Neue Kundin: Sophie Lindemann · +49 170 9821445',
          summaryEn: 'New customer: Sophie Lindemann · +49 170 9821445',
          payload: { name: 'Sophie Lindemann', phone: '+49 170 9821445', email: 'sophie.l@web.de' },
          status: 'pending',
        },
      };
    }

    // 6. Action: Restock inventory
    if (q.includes('restock') || q.includes('nachbestell') || q.includes('lager auffüll')) {
      const outItem = data.inventory.find((p) => p.stock <= p.minStock);
      if (outItem) {
        return {
          content: de
            ? 'Ich kann den Bestand für den kritischsten Artikel sofort erhöhen:'
            : 'I can immediately log a restock delivery for the lowest-stock item:',
          action: {
            id: `act-${Date.now()}`,
            type: 'update_inventory',
            summaryDe: `+10 ${outItem.unit} für ${outItem.nameDe} (aktuell ${outItem.stock})`,
            summaryEn: `+10 ${outItem.unit} for ${outItem.nameEn} (current ${outItem.stock})`,
            payload: { productId: outItem.id, quantity: 10 },
            status: 'pending',
          },
        };
      }
    }

    // 7. Query: Today's appointments / summary
    if (
      q.includes('today') && (q.includes('appointment') || q.includes('many') || q.includes('performance') || q.includes('summary')) ||
      q.includes('heute') && (q.includes('termin') || q.includes('wie viele') || q.includes('zusammen') || q.includes('leistung'))
    ) {
      const tApts = data.appointments.filter((a) => a.date === today && a.status !== 'cancelled');
      const done = tApts.filter((a) => a.status === 'completed').length;
      const inProg = tApts.filter((a) => a.status === 'in_progress').length;
      const rev = data.payments
        .filter((p) => p.date === today && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);
      const lowCount = data.inventory.filter((p) => p.stock <= p.minStock).length;
      return {
        content: de
          ? `Heute sind ${tApts.length} Termine geplant (${done} abgeschlossen, ${inProg} aktiv in Behandlung). Der bisherige Tagesumsatz liegt bei ${formatCurrency(rev, 'de')}.`
          : `You have ${tApts.length} appointments scheduled today (${done} completed, ${inProg} currently in progress). Recorded revenue today is ${formatCurrency(rev, 'en')}.`,
        cards: [
          {
            title: de ? 'Termine heute' : 'Today’s Bookings',
            subtitle: `${done} ${t.status.booking.completed} · ${inProg} ${t.status.booking.in_progress}`,
            meta: String(tApts.length),
            tone: 'neutral',
          },
          {
            title: t.dashboard.todayRevenue,
            subtitle: formatDate(today, language, 'medium'),
            meta: formatCurrency(rev, language),
            tone: 'good',
          },
          {
            title: t.inventory.lowStock,
            subtitle: de ? 'Artikel unter Mindestbestand' : 'Items below min stock',
            meta: String(lowCount),
            tone: lowCount > 0 ? 'warn' : 'good',
          },
        ],
      };
    }

    // 8. Query: Revenue / month comparison
    if (q.includes('revenue') || q.includes('umsatz') || q.includes('month') || q.includes('monat')) {
      const last30 = data.payments
        .filter((p) => p.date >= addDaysISO(today, -30) && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);
      const recent14 = data.payments
        .filter((p) => p.date >= addDaysISO(today, -14) && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);
      const prev14 = data.payments
        .filter((p) => p.date >= addDaysISO(today, -29) && p.date < addDaysISO(today, -14) && p.type !== 'refund')
        .reduce((s, p) => s + p.amount, 0);
      const diff = prev14 > 0 ? Math.round(((recent14 - prev14) / prev14) * 100) : 8;

      const byPro = data.professionals
        .map((p) => ({
          name: p.name.split(' ')[0],
          value: data.payments
            .filter((x) => x.professionalId === p.id && x.type !== 'refund')
            .reduce((s, x) => s + x.amount, 0),
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);

      return {
        content: de
          ? `In den letzten 30 Tagen hat ${data.settings.salonName} ${formatCurrency(last30, 'de')} Umsatz generiert (${diff >= 0 ? '+' : ''}${diff}% in den letzten 14 Tagen ggü. Vorzeitraum). Spitzenreiter ist ${byPro[0]?.name} mit ${formatCurrency(byPro[0]?.value || 0, 'de')}.`
          : `Over the last 30 days, ${data.settings.salonName} generated ${formatCurrency(last30, 'en')} (${diff >= 0 ? '+' : ''}${diff}% trend vs the prior two weeks). Top earner is ${byPro[0]?.name} with ${formatCurrency(byPro[0]?.value || 0, 'en')}.`,
        chartTitle: t.cashflow.revenueByPro,
        chartUnit: '€',
        chartData: byPro,
      };
    }

    // 9. Query: Top professional / service
    if (q.includes('professional') || q.includes('fachkraft') || q.includes('best') || q.includes('service') || q.includes('leistung')) {
      const byPro = data.professionals
        .map((p) => ({
          name: p.name.split(' ')[0],
          value: data.payments
            .filter((x) => x.professionalId === p.id && x.type !== 'refund')
            .reduce((s, x) => s + x.amount, 0),
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);
      return {
        content: de
          ? `Aktuell führt ${byPro[0]?.name} das Team beim Umsatz an (${formatCurrency(byPro[0]?.value || 0, 'de')}), dicht gefolgt von ${byPro[1]?.name}.`
          : `${byPro[0]?.name} currently leads team revenue at ${formatCurrency(byPro[0]?.value || 0, 'en')}, followed closely by ${byPro[1]?.name}.`,
        chartTitle: t.cashflow.revenueByPro,
        chartUnit: '€',
        chartData: byPro,
      };
    }

    // 10. Query: Low inventory
    if (q.includes('low') || q.includes('inventory') || q.includes('product') || q.includes('lager') || q.includes('bestand') || q.includes('reorder')) {
      const lowItems = data.inventory
        .filter((p) => p.stock <= p.minStock)
        .sort((a, b) => a.stock - b.stock);
      const val = data.inventory.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
      return {
        content: de
          ? `${lowItems.length} Produkte liegen auf oder unter dem Mindestbestand. Der aktuelle Gesamtlagerwert beträgt ${formatCurrency(Math.round(val), 'de')}.`
          : `${lowItems.length} products are at or below minimum stock. Total current inventory value is ${formatCurrency(Math.round(val), 'en')}.`,
        cards: lowItems.slice(0, 5).map((p) => ({
          title: de ? p.nameDe : p.nameEn,
          subtitle: `${p.supplier} · Min: ${p.minStock}`,
          meta: `${p.stock} ${localizeUnit(p.unit, language)}`,
          tone: p.stock === 0 ? 'danger' : 'warn',
        })),
      };
    }

    // 11. Query: Birthdays
    if (q.includes('birthday') || q.includes('geburtstag')) {
      const upcoming = data.customers
        .filter((c) => daysUntilBday(c.birthday) <= 30)
        .sort((a, b) => daysUntilBday(a.birthday) - daysUntilBday(b.birthday))
        .slice(0, 5);
      return {
        content: de
          ? `Diese ${upcoming.length} Kundinnen und Kunden feiern in den nächsten 30 Tagen Geburtstag:`
          : `Here are the ${upcoming.length} customers celebrating birthdays in the next 30 days:`,
        cards: upcoming.map((c) => ({
          title: c.name,
          subtitle: c.email,
          meta: formatDate(c.birthday, language, 'short'),
          tone: 'neutral',
        })),
      };
    }

    // 12. Query: Free slots today
    if (q.includes('free') || q.includes('slot') || q.includes('frei') || q.includes('zeitfenster') || q.includes('available')) {
      const checkSlots = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'];
      const freeCards = checkSlots.map((tm) => {
        const freePros = data.professionals.filter(
          (p) =>
            !data.appointments.some(
              (a) =>
                a.date === today &&
                a.professionalId === p.id &&
                a.status !== 'cancelled' &&
                hasTimeOverlap(a.startTime, a.durationMin, tm, 45)
            )
        );
        return {
          title: tm,
          subtitle: freePros.map((p) => p.name.split(' ')[0]).slice(0, 4).join(', ') || '—',
          meta: `${freePros.length} ${de ? 'frei' : 'free'}`,
          tone: (freePros.length > 0 ? 'good' : 'danger') as 'good' | 'danger',
        };
      });
      return {
        content: de
          ? 'Hier ist die Übersicht freier 45-Minuten-Zeitfenster für heute:'
          : 'Here is today’s availability snapshot for 45-minute appointment slots:',
        cards: freeCards,
      };
    }

    // 13. Query: Inactive / frequent customers
    if (q.includes('60') || q.includes('inactive') || q.includes('nicht besucht')) {
      const cutoff = addDaysISO(today, -60);
      const inactive = data.customers.filter((c) => (c.lastVisit || '') <= cutoff).slice(0, 5);
      return {
        content: de
          ? `Ich habe ${inactive.length} Kontakte gefunden, die seit über 60 Tagen nicht mehr im Salon waren:`
          : `I found ${inactive.length} customers who haven’t visited in over 60 days:`,
        cards: inactive.map((c) => ({
          title: c.name,
          subtitle: c.phone,
          meta: c.lastVisit ? formatDate(c.lastVisit, language, 'short') : '—',
          tone: 'warn',
        })),
      };
    }

    if (q.includes('frequent') || q.includes('stamm') || q.includes('cancel') || q.includes('stornier')) {
      const cancels = data.appointments.filter((a) => a.status === 'cancelled').length;
      const topCust = data.customers
        .map((c) => ({
          c,
          count: data.appointments.filter((a) => a.customerId === c.id && a.status !== 'cancelled').length,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 4);
      return {
        content: de
          ? `Insgesamt wurden ${cancels} Stornierungen erfasst. Hier sind unsere aktivsten Stammgäste:`
          : `There are ${cancels} cancelled appointments recorded. Here are your most frequent guests:`,
        cards: topCust.map((x) => ({
          title: x.c.name,
          subtitle: x.c.phone,
          meta: `${x.count} ${t.customers.visits}`,
          tone: 'good',
        })),
      };
    }

    // Default helpful response
    return {
      content: de
        ? 'Ich habe das notiert. Fragen Sie mich gern direkt nach heutigen Terminen, Umsatzvergleichen, freien Zeitfenstern, Geburtstagen, Lagerwarnungen – oder starten Sie eine Aktion wie „Erstelle einen Termin für morgen um 14:00“.'
        : 'Got it! Ask me about today’s bookings, revenue trends, free time slots, upcoming birthdays, low inventory alerts — or run an action like “Create a booking for tomorrow at 14:00”.',
    };
  };

  const handleSend = (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      },
    ]);
    if (!overrideText) setInput('');
    setTyping(true);
    window.setTimeout(() => {
      const reply = buildResponse(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          timestamp: new Date().toISOString(),
          ...reply,
        },
      ]);
      setTyping(false);
    }, 520);
  };

  const executeAction = (msgId: string, action: PendingAIAction) => {
    const p = action.payload;
    let succeeded = true;
    if (action.type === 'create_booking') {
      const created = addAppointment({
        customerId: String(p.customerId),
        professionalId: String(p.professionalId),
        serviceIds: p.serviceIds as string[],
        workstationId: String(p.workstationId),
        date: String(p.date),
        startTime: String(p.startTime),
        durationMin: Number(p.durationMin),
        price: Number(p.price),
        discount: 0,
        status: 'confirmed',
        paymentStatus: 'pending',
        notes: 'Created via Atelier AI Assistant',
      });
      succeeded = Boolean(created);
    } else if (action.type === 'cancel_booking') {
      updateAppointmentStatus(String(p.appointmentId), 'cancelled');
    } else if (action.type === 'reschedule_booking') {
      succeeded = updateAppointment(String(p.appointmentId), {
        date: String(p.date),
        startTime: String(p.startTime),
      });
    } else if (action.type === 'create_customer') {
      addCustomer({
        name: String(p.name),
        phone: String(p.phone),
        email: String(p.email),
        address: language === 'de' ? 'München' : 'Munich',
        birthday: '1993-04-12',
        preferredLanguage: language,
        favoriteServiceIds: [],
        notes: '',
      });
    } else if (action.type === 'add_expense') {
      addExpense({
        titleDe: String(p.title),
        titleEn: String(p.title),
        category: 'supplies',
        amount: Number(p.amount),
        method: 'card',
        vendor: 'Salon Partner DE',
        date: getTodayISO(),
      });
    } else if (action.type === 'update_inventory') {
      adjustInventoryStock(
        String(p.productId),
        'in',
        Number(p.quantity),
        'Nachbestellung via KI-Assistent',
        'Restock via AI Assistant'
      );
    }

    if (!succeeded) return;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.action
          ? { ...m, action: { ...m.action, status: 'executed' } }
          : m
      )
    );
  };

  const dismissAction = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.action
          ? { ...m, action: { ...m.action, status: 'dismissed' } }
          : m
      )
    );
  };

  const axisColor = theme === 'dark' ? '#9BAFA2' : '#718078';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="relative overflow-hidden flex items-center justify-between gap-3 px-5 py-4 border-b border-[#DFE8DF] dark:border-[#294438] bg-gradient-to-r from-[#E6F7F0]/60 via-transparent to-[#FFF6E0]/50 dark:from-[#20D995]/10 dark:via-transparent dark:to-[#FFB020]/10 shrink-0">
        <SparklesCore className="opacity-45" />
        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl ai-gradient-badge ai-glow-ring flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-[#080D0B]" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold text-[#17251D] dark:text-[#F4F7F3] truncate">
              {t.assistant.title}
            </h2>
            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
              {t.assistant.subtitle}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() =>
              setMessages([
                {
                  id: `msg-${Date.now()}`,
                  role: 'assistant',
                  content: t.assistant.greeting,
                  timestamp: new Date().toISOString(),
                },
              ])
            }
            className="p-2 rounded-xl text-[#718078] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/10"
            title={t.assistant.newChat}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#718078] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/10"
              aria-label={t.common.close}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Stream */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] glass-subtle rounded-xl px-3.5 py-2">
          {t.assistant.demoNotice}
        </p>

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[90%] sm:max-w-[82%] rounded-[16px] px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                  : 'glass-subtle text-[#17251D] dark:text-[#F4F7F3]'
              }`}
            >
              {msg.content}
            </div>

            {/* Rich Cards */}
            {msg.cards && (
              <div className="w-full max-w-[92%] mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {msg.cards.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl glass-panel flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                        {c.title}
                      </p>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                        {c.subtitle}
                      </p>
                    </div>
                    <span
                      className={`font-mono-num font-semibold shrink-0 ${
                        c.tone === 'danger'
                          ? 'text-[#B4434B] dark:text-[#E06C75]'
                          : c.tone === 'warn'
                          ? 'text-[#9A6B0A] dark:text-[#FFB020]'
                          : c.tone === 'good'
                          ? 'text-[#4D7A22] dark:text-[#B7FF4A]'
                          : 'text-[#17251D] dark:text-[#F4F7F3]'
                      }`}
                    >
                      {c.meta}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Mini Chart */}
            {msg.chartData && (
              <div className="w-full max-w-[92%] mt-2 p-4 rounded-xl glass-panel">
                {msg.chartTitle && (
                  <p className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
                    {msg.chartTitle}
                  </p>
                )}
                <div className="h-[150px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={msg.chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                      <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme === 'dark' ? '#101B16' : '#FFFFFF',
                          borderColor: theme === 'dark' ? '#294438' : '#DFE8DF',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: theme === 'dark' ? '#F4F7F3' : '#17251D',
                        }}
                        formatter={(v: unknown) =>
                          msg.chartUnit === '€' ? formatCurrency(Number(v), language) : String(v)
                        }
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={24}>
                        {msg.chartData.map((_, i) => (
                          <Cell key={i} fill={MINI_COLORS[i % MINI_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Action Confirmation Card */}
            {msg.action && (
              <div className="w-full max-w-[92%] mt-2 p-4 rounded-[14px] glass-panel border border-[#D99A18]/45 space-y-3">
                <div>
                  <p className="text-[11px] font-medium text-[#9A6B0A] dark:text-[#FFB020]">
                    {t.assistant.confirmationRequired}
                  </p>
                  <p className="text-xs font-medium text-[#17251D] dark:text-[#F4F7F3] mt-1">
                    {language === 'de' ? msg.action.summaryDe : msg.action.summaryEn}
                  </p>
                </div>
                {msg.action.status === 'pending' ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => executeAction(msg.id, msg.action!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {t.assistant.confirmAction}
                    </button>
                    <button
                      onClick={() => dismissAction(msg.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium glass-subtle text-[#4A5A51] dark:text-[#9BAFA2]"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {t.assistant.dismissAction}
                    </button>
                  </div>
                ) : (
                  <p className="text-xs font-medium text-[#4D7A22] dark:text-[#B7FF4A]">
                    {msg.action.status === 'executed'
                      ? t.assistant.actionExecuted
                      : t.assistant.actionDismissed}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}

        {typing && (
          <div className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl glass-subtle">
            <span className="w-1.5 h-1.5 rounded-full bg-[#718078] typing-dot" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#718078] typing-dot" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#718078] typing-dot" />
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggested Prompts + Input */}
      <div className="p-4 border-t border-[#294438]/15 dark:border-white/10 space-y-3 shrink-0">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {t.assistant.prompts.slice(0, compact ? 4 : 8).map((pr) => (
            <button
              key={pr}
              onClick={() => handleSend(pr)}
              className="px-3 py-1.5 rounded-xl text-[11px] font-medium glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-white/90 dark:hover:bg-white/10 whitespace-nowrap shrink-0 transition-colors"
            >
              {pr}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.assistant.placeholder}
            className={InputClass}
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            className="p-2.5 rounded-xl bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B] disabled:opacity-40 transition-opacity shrink-0"
            aria-label={t.assistant.send}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export const AIAssistantDrawer: React.FC = () => {
  const { assistantOpen, setAssistantOpen, user } = useSalon();
  if (!assistantOpen || user?.role !== 'admin') return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#080D0B]/30 dark:bg-black/55 backdrop-blur-[2px]"
        onClick={() => setAssistantOpen(false)}
      />
      <aside className="relative w-full max-w-md h-full glass-panel-strong animate-fade-in border-l border-[#294438]/20 dark:border-white/10">
        <AssistantBody compact onClose={() => setAssistantOpen(false)} />
      </aside>
    </div>
  );
};

export const AIAssistantPage: React.FC = () => (
  <div className="h-[calc(100vh-140px)] min-h-[560px] animate-fade-in">
    <GlassCard className="h-full overflow-hidden">
      <AssistantBody />
    </GlassCard>
  </div>
);
