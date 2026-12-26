import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  formatDateLocalized,
  formatEur,
  Locale,
  MONTHLY_SERVICES,
  PackageId,
  PACKAGES,
  UI_COPY,
} from '../../config/salonosConfig';

interface DemoRequestModalProps {
  open: boolean;
  locale: Locale;
  initialPackage: PackageId;
  onClose: () => void;
}

const STORAGE_KEY = 'salonos_demo_requests_v1';

export const DemoRequestModal: React.FC<DemoRequestModalProps> = ({
  open,
  locale,
  initialPackage,
  onClose,
}) => {
  const [selectedPkg, setSelectedPkg] = useState<PackageId>(initialPackage);
  const [name, setName] = useState('');
  const [salonName, setSalonName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [teamSize, setTeamSize] = useState('2–5');
  const [message, setMessage] = useState('');
  const [selectedMonthly, setSelectedMonthly] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [submittedAt, setSubmittedAt] = useState<Date | null>(null);

  useEffect(() => {
    setSelectedPkg(initialPackage);
    setSubmittedAt(null);
    setError('');
  }, [initialPackage, open]);

  if (!open) return null;

  const pkg = PACKAGES.find((p) => p.id === selectedPkg) || PACKAGES[2];

  const toggleMonthly = (id: string) => {
    setSelectedMonthly((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!name.trim() || !salonName.trim() || !emailValid) {
      setError(UI_COPY.demoModal.validationError[locale]);
      return;
    }

    setError('');
    const now = new Date();
    const payload = {
      id: `demo-${Date.now()}`,
      packageId: selectedPkg,
      name: name.trim(),
      salonName: salonName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      teamSize,
      message: message.trim(),
      optionalMonthlyInterest: selectedMonthly,
      locale,
      createdAt: now.toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      localStorage.setItem(STORAGE_KEY, JSON.stringify([payload, ...existing]));
    } catch {
      // ignore storage errors in restricted contexts
    }

    setSubmittedAt(now);
  };

  const fieldCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#080D0B] border border-[#DFE8DF] dark:border-[#294438] text-sm text-[#17251D] dark:text-[#F4F7F3] placeholder:text-[#718078]/70 dark:placeholder:text-[#9BAFA2]/60 focus:outline-none focus:ring-2 focus:ring-[#D99A18]/40 dark:focus:ring-[#FFB020]/40';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080D0B]/65 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-xl my-auto rounded-[24px] glass-panel-strong p-6 sm:p-8 animate-fade-up max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#17251D] dark:text-[#F4F7F3] leading-tight">
              {submittedAt
                ? UI_COPY.demoModal.successTitle[locale]
                : UI_COPY.demoModal.title[locale]}
            </h3>
            {!submittedAt && (
              <p className="mt-1.5 text-xs sm:text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
                {UI_COPY.demoModal.subtitle[locale]}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'de' ? 'Schließen' : 'Close'}
            className="p-2 rounded-xl hover:bg-[#EAF0E6] dark:hover:bg-[#17271F] text-[#4A5A51] dark:text-[#9BAFA2] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedAt ? (
          <div className="mt-6 space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#EFF7E6] dark:bg-[#B7FF4A]/15 text-[#4D7A22] dark:text-[#B7FF4A] flex items-center justify-center border border-[#6A9D35]/25 dark:border-[#B7FF4A]/30">
              <Check className="w-6 h-6" />
            </div>
            <p className="text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
              {UI_COPY.demoModal.successBody[locale]}
            </p>
            <div className="rounded-2xl bg-[#F4F7F1] dark:bg-[#080D0B] border border-[#DFE8DF] dark:border-[#294438] p-4 space-y-1.5 text-xs text-[#17251D] dark:text-[#F4F7F3]">
              <p>
                <span className="text-[#718078] dark:text-[#9BAFA2]">{UI_COPY.demoModal.packageLabel[locale]}: </span>
                <strong className="font-semibold">
                  {pkg.name} ({formatEur(pkg.priceEur, locale)})
                </strong>
              </p>
              <p>
                <span className="text-[#718078] dark:text-[#9BAFA2]">{UI_COPY.demoModal.salonLabel[locale]}: </span>
                <span>{salonName}</span>
              </p>
              <p>
                <span className="text-[#718078] dark:text-[#9BAFA2]">{locale === 'de' ? 'Datum' : 'Date'}: </span>
                <span>{formatDateLocalized(submittedAt, locale)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-2xl text-sm font-semibold btn-amber-glow transition-all cursor-pointer"
            >
              {UI_COPY.demoModal.done[locale]}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
                {UI_COPY.demoModal.packageLabel[locale]}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PACKAGES.map((item) => {
                  const active = item.id === selectedPkg;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPkg(item.id)}
                      className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#087D57] text-white border-[#087D57] dark:bg-[#20D995]/20 dark:text-[#F4F7F3] dark:border-[#20D995]'
                          : 'bg-[#F4F7F1] text-[#17251D] border-[#DFE8DF] hover:border-[#087D57]/40 dark:bg-[#080D0B] dark:text-[#F4F7F3] dark:border-[#294438] dark:hover:border-[#20D995]/40'
                      }`}
                    >
                      <p className="text-xs font-semibold leading-tight">{item.name}</p>
                      <p
                        className={`font-mono-num text-[11px] mt-1 font-medium ${
                          active
                            ? 'text-[#FFE099] dark:text-[#FFB020]'
                            : 'text-[#D99A18] dark:text-[#FFB020]'
                        }`}
                      >
                        {formatEur(item.priceEur, locale)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                  {UI_COPY.demoModal.nameLabel[locale]} *
                </label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={fieldCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                  {UI_COPY.demoModal.salonLabel[locale]} *
                </label>
                <input type="text" value={salonName} onChange={(e) => setSalonName(e.target.value)} className={fieldCls} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                  {UI_COPY.demoModal.emailLabel[locale]} *
                </label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldCls} />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                  {UI_COPY.demoModal.phoneLabel[locale]}
                </label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldCls} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {UI_COPY.demoModal.teamSizeLabel[locale]}
              </label>
              <div className="flex flex-wrap gap-2">
                {['1', '2–5', '6–12', '13+'].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setTeamSize(size)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors ${
                      teamSize === size
                        ? 'bg-[#087D57] text-white border-[#087D57] dark:bg-[#20D995] dark:text-[#080D0B] dark:border-[#20D995]'
                        : 'bg-white dark:bg-[#080D0B] text-[#4A5A51] dark:text-[#9BAFA2] border-[#DFE8DF] dark:border-[#294438]'
                    }`}
                  >
                    {size}{' '}
                    {size === '1'
                      ? locale === 'de'
                        ? 'Person'
                        : 'person'
                      : locale === 'de'
                        ? 'Personen'
                        : 'staff'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {UI_COPY.demoModal.optionalAddonsLabel[locale]}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {MONTHLY_SERVICES.map((svc) => {
                  const checked = selectedMonthly.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleMonthly(svc.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#E6F7F0] text-[#087D57] border-[#087D57]/35 dark:bg-[#20D995]/16 dark:text-[#20D995] dark:border-[#20D995]/40'
                          : 'bg-white dark:bg-[#080D0B] text-[#4A5A51] dark:text-[#9BAFA2] border-[#DFE8DF] dark:border-[#294438]'
                      }`}
                    >
                      {svc.title[locale]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {UI_COPY.demoModal.messageLabel[locale]}
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`${fieldCls} resize-none`}
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-[#B4434B] dark:text-[#F09299] bg-[#FCECEE] dark:bg-[#E06C75]/14 border border-[#B4434B]/25 dark:border-[#E06C75]/35 rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}

            <div className="pt-2 border-t border-[#DFE8DF] dark:border-[#294438]">
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="text-[#718078] dark:text-[#9BAFA2]">
                  {UI_COPY.demoModal.oneTimeSummary[locale]}{' '}
                  <strong className="text-[#17251D] dark:text-[#F4F7F3]">{pkg.name}</strong>
                </span>
                <span className="font-display text-base font-bold tabular-nums text-[#D99A18] dark:text-[#FFB020]">
                  {formatEur(pkg.priceEur, locale)}
                </span>
              </div>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] mb-3.5">
                {UI_COPY.demoModal.notAddedNote[locale]}
              </p>
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl text-sm font-semibold btn-amber-glow transition-all cursor-pointer"
              >
                {UI_COPY.demoModal.submit[locale]}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
