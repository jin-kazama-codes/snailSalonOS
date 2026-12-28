import React, { useMemo, useState } from 'react';
import { Plus, Clock, Layers, Trash2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { ServiceCategory, ServiceItem } from '../../types';
import { formatCurrency } from '../../utils/format';
import { getExactServiceImage, isPortraitServiceImage } from '../../utils/serviceImages';
import {
  EmptyState,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
} from '../common/UI';

export const ServicesModule: React.FC = () => {
  const {
    data,
    language,
    t,
    addService,
    updateService,
    deleteService,
    openNewBookingWithDefaults,
  } = useSalon();

  const [category, setCategory] = useState<'all' | 'bundles' | ServiceCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [form, setForm] = useState({
    nameDe: '',
    nameEn: '',
    category: 'haircut' as ServiceCategory,
    descriptionDe: '',
    descriptionEn: '',
    price: 85,
    durationMin: 60,
    active: true,
    isBundle: false,
    professionalIds: [] as string[],
  });

  const filtered = useMemo(() => {
    if (category === 'all') return data.services;
    if (category === 'bundles') return data.services.filter((s) => s.isBundle);
    return data.services.filter((s) => s.category === category);
  }, [data.services, category]);

  const openModal = (srv?: ServiceItem) => {
    if (srv) {
      setEditing(srv);
      setForm({
        nameDe: srv.nameDe,
        nameEn: srv.nameEn,
        category: srv.category,
        descriptionDe: srv.descriptionDe,
        descriptionEn: srv.descriptionEn,
        price: srv.price,
        durationMin: srv.durationMin,
        active: srv.active,
        isBundle: Boolean(srv.isBundle),
        professionalIds: srv.professionalIds,
      });
    } else {
      setEditing(null);
      setForm({
        nameDe: '',
        nameEn: '',
        category: 'haircut',
        descriptionDe: '',
        descriptionEn: '',
        price: 85,
        durationMin: 60,
        active: true,
        isBundle: false,
        professionalIds: data.professionals.slice(0, 2).map((p) => p.id),
      });
    }
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.nameDe.trim() && !form.nameEn.trim()) return;
    const payload = {
      ...form,
      nameDe: form.nameDe.trim() || form.nameEn.trim(),
      nameEn: form.nameEn.trim() || form.nameDe.trim(),
      imageKey:
        form.category === 'haircut' || form.category === 'coloring' || form.category === 'styling'
          ? ('hair' as const)
          : form.category === 'facial' || form.category === 'massage' || form.category === 'skincare'
          ? ('spa' as const)
          : undefined,
    };
    if (editing) {
      updateService(editing.id, payload);
    } else {
      addService(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={t.services.title}
        subtitle={`${data.services.length} ${t.services.allServices} · ${
          data.services.filter((s) => s.isBundle).length
        } ${t.services.bundles}`}
        actions={
          <PrimaryButton onClick={() => openModal()}>
            <Plus className="w-4 h-4" />
            {t.services.addService}
          </PrimaryButton>
        }
      />

      {/* Category Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          onClick={() => setCategory('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
            category === 'all'
              ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
              : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-white/80 dark:hover:bg-white/10'
          }`}
        >
          {t.common.all}
        </button>
        <button
          onClick={() => setCategory('bundles')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
            category === 'bundles'
              ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
              : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-white/80 dark:hover:bg-white/10'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          {t.services.bundles}
        </button>
        {(Object.keys(t.status.serviceCategory) as ServiceCategory[]).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
              category === cat
                ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-white/80 dark:hover:bg-white/10'
            }`}
          >
            {t.status.serviceCategory[cat]}
          </button>
        ))}
      </div>

      {/* Visual Service Cards with Exact Matching Photography */}
      {filtered.length === 0 ? (
        <GlassCard>
          <EmptyState
            icon={<Layers className="w-5 h-5" />}
            title={language === 'de' ? 'Keine Leistungen gefunden' : 'No services found'}
            description={
              language === 'de'
                ? 'Passen Sie den Filter an oder fügen Sie eine neue Leistung hinzu.'
                : 'Try another category or add a new service.'
            }
          />
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((srv) => {
          const serviceImg = getExactServiceImage(srv);
          const isPortraitHair = isPortraitServiceImage(serviceImg);

          return (
            <GlassCard
              key={srv.id}
              className={`group overflow-hidden flex flex-col ${!srv.active ? 'opacity-60' : ''}`}
            >
              <div className="relative aspect-[4/3] bg-[#DFE8DF] dark:bg-[#17251D] overflow-hidden">
                <img
                  src={serviceImg}
                  alt={language === 'de' ? srv.nameDe : srv.nameEn}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                    isPortraitHair ? 'object-top' : 'object-center'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        {t.status.serviceCategory[srv.category]}
                        {srv.isBundle ? ` · ${t.services.bundles}` : ''}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] leading-snug mt-0.5">
                        {language === 'de' ? srv.nameDe : srv.nameEn}
                      </h3>
                    </div>
                    <span className="font-mono-num text-lg font-medium text-[#17251D] dark:text-[#F4F7F3] shrink-0">
                      {formatCurrency(srv.price, language)}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-2 leading-relaxed line-clamp-2">
                    {language === 'de' ? srv.descriptionDe : srv.descriptionEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#294438]/12 dark:border-white/8 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 text-[#718078] dark:text-[#9BAFA2] tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {srv.durationMin} {t.common.minutes} · {srv.professionalIds.length}{' '}
                    {language === 'de' ? 'Fachkräfte' : 'specialists'}
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => updateService(srv.id, { active: !srv.active })}
                      className="text-[11px] text-[#718078] dark:text-[#9BAFA2] hover:underline"
                    >
                      {srv.active ? t.common.active : t.common.inactive}
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal(srv)}
                      className="text-[11px] font-medium text-[#17251D] dark:text-[#F4F7F3] hover:underline"
                    >
                      {t.common.edit}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openNewBookingWithDefaults({
                          serviceIds: [srv.id],
                          professionalId: srv.professionalIds[0],
                        })
                      }
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B] hover:opacity-90 transition-opacity"
                    >
                      {language === 'de' ? 'Buchen' : 'Book'}
                    </button>
                  </div>
                </div>
              </div>
            </GlassCard>
          );
        })}
        </div>
      )}

      {/* Add/Edit Service Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.services.editService : t.services.addService}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.services.serviceNameDe}
              </label>
              <input
                value={form.nameDe}
                onChange={(e) => setForm({ ...form, nameDe: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.services.serviceNameEn}
              </label>
              <input
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.services.category}
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ServiceCategory })}
                className={InputClass}
              >
                {(Object.keys(t.status.serviceCategory) as ServiceCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {t.status.serviceCategory[c]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.common.price} (€)
              </label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Math.max(0, Number(e.target.value) || 0) })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.common.duration}
              </label>
              <input
                type="number"
                min={15}
                step={15}
                value={form.durationMin}
                onChange={(e) =>
                  setForm({ ...form, durationMin: Math.max(15, Number(e.target.value) || 15) })
                }
                className={InputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.services.descriptionDe}
            </label>
            <textarea
              rows={2}
              value={form.descriptionDe}
              onChange={(e) => setForm({ ...form, descriptionDe: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {t.services.descriptionEn}
            </label>
            <textarea
              rows={2}
              value={form.descriptionEn}
              onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
              className={InputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {language === 'de' ? 'Zugeordnete Fachkräfte' : 'Assigned Specialists'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {data.professionals.map((pro) => {
                const selected = form.professionalIds.includes(pro.id);
                return (
                  <button
                    key={pro.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        professionalIds: selected
                          ? prev.professionalIds.filter((id) => id !== pro.id)
                          : [...prev.professionalIds, pro.id],
                      }))
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                      selected
                        ? 'bg-[#101B16] text-[#F4F7F3] border-[#101B16] dark:bg-[#FFB020] dark:text-[#080D0B] dark:border-[#FFB020]'
                        : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] border-[#294438]/15 dark:border-white/10'
                    }`}
                  >
                    {pro.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isBundle}
                onChange={(e) => setForm({ ...form, isBundle: e.target.checked })}
                className="accent-[#087D57]"
              />
              {t.services.isBundle}
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="accent-[#087D57]"
              />
              {t.common.active}
            </label>
          </div>

          <div className="flex items-center justify-between pt-2">
            {editing ? (
              <button
                onClick={() => {
                  deleteService(editing.id);
                  setModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B4434B] dark:text-[#E06C75] hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.common.delete}
              </button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <SecondaryButton onClick={() => setModalOpen(false)}>
                {t.common.cancel}
              </SecondaryButton>
              <PrimaryButton
                onClick={handleSave}
                disabled={!form.nameDe.trim() && !form.nameEn.trim()}
              >
                {t.common.save}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
