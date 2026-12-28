import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  ExternalLink,
  Globe,
  Lock,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  CheckCircle2,
  PauseCircle,
  XCircle,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { JobEmploymentType, JobStatus, JobVacancy } from '../../types';
import { getMainBranchId, getPlanLabel } from '../../utils/branches';
import { formatDate, localizeBranchName } from '../../utils/format';
import { buildSalonPath, pushAppUrl, scrollToSectionId } from '../../utils/routing';
import {
  ConfirmModal,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  SlideDrawer,
} from '../common/UI';

export function getEmploymentLabel(type: JobEmploymentType, isDe: boolean): string {
  const map: Record<JobEmploymentType, { de: string; en: string }> = {
    full_time: { de: 'Vollzeit', en: 'Full-Time' },
    part_time: { de: 'Teilzeit', en: 'Part-Time' },
    freelance: { de: 'Freelance', en: 'Freelance' },
    apprenticeship: { de: 'Ausbildung', en: 'Apprenticeship' },
  };
  return isDe ? map[type].de : map[type].en;
}

export function getJobStatusStyle(status: JobStatus): {
  bg: string;
  text: string;
  dot: string;
} {
  switch (status) {
    case 'open':
      return {
        bg: 'bg-[#E6F7F0] dark:bg-[#20D995]/15',
        text: 'text-[#087D57] dark:text-[#20D995]',
        dot: 'bg-[#087D57] dark:bg-[#20D995]',
      };
    case 'paused':
      return {
        bg: 'bg-[#FDF4DE] dark:bg-[#FFB020]/15',
        text: 'text-[#9A6B0A] dark:text-[#FFB020]',
        dot: 'bg-[#D99A18] dark:bg-[#FFB020]',
      };
    case 'closed':
    default:
      return {
        bg: 'bg-black/5 dark:bg-white/10',
        text: 'text-[#5A6A62] dark:text-[#9BAFA2]',
        dot: 'bg-[#718078] dark:bg-[#9BAFA2]',
      };
  }
}

export function getJobStatusLabel(status: JobStatus, isDe: boolean): string {
  if (status === 'open') return isDe ? 'Offen (Website)' : 'Open (Live)';
  if (status === 'paused') return isDe ? 'Pausiert' : 'Paused';
  return isDe ? 'Geschlossen' : 'Closed';
}

export const VacanciesModule: React.FC = () => {
  const {
    data,
    language,
    selectedBranchId,
    setActivePlan,
    setPreviewHome,
    addVacancy,
    updateVacancy,
    deleteVacancy,
    showToast,
  } = useSalon();
  const isDe = language === 'de';
  const isProPlan = data.activePlan === 'professional';

  const [statusFilter, setStatusFilter] = useState<'all' | JobStatus>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobVacancy | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobVacancy | null>(null);
  const [applicantsJob, setApplicantsJob] = useState<JobVacancy | null>(null);

  const defaultBranchId =
    selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches);

  const [form, setForm] = useState({
    titleDe: '',
    titleEn: '',
    departmentDe: 'Haar & Coloration',
    departmentEn: 'Hair & Colour',
    branchId: defaultBranchId,
    employmentType: 'full_time' as JobEmploymentType,
    salaryRangeDe: '',
    salaryRangeEn: '',
    descriptionDe: '',
    descriptionEn: '',
    requirementsDe: '',
    requirementsEn: '',
    status: 'open' as JobStatus,
    featured: false,
  });

  const scopedVacancies = useMemo(() => {
    const all = data.vacancies || [];
    return selectedBranchId === 'all'
      ? all
      : all.filter((v) => v.branchId === selectedBranchId);
  }, [data.vacancies, selectedBranchId]);

  const filteredVacancies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedVacancies.filter((v) => {
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.titleDe.toLowerCase().includes(q) ||
        v.titleEn.toLowerCase().includes(q) ||
        v.departmentDe.toLowerCase().includes(q) ||
        v.departmentEn.toLowerCase().includes(q)
      );
    });
  }, [scopedVacancies, statusFilter, search]);

  const kpis = useMemo(() => {
    const openCount = scopedVacancies.filter((v) => v.status === 'open').length;
    const pausedCount = scopedVacancies.filter((v) => v.status === 'paused').length;
    const totalApps = scopedVacancies.reduce((s, v) => s + (v.applicantCount || 0), 0);
    const hiringBranches = new Set(
      scopedVacancies.filter((v) => v.status === 'open').map((v) => v.branchId)
    ).size;
    return { openCount, pausedCount, totalApps, hiringBranches };
  }, [scopedVacancies]);

  const openCreateModal = () => {
    setEditingJob(null);
    setForm({
      titleDe: '',
      titleEn: '',
      departmentDe: 'Haar & Coloration',
      departmentEn: 'Hair & Colour',
      branchId: defaultBranchId,
      employmentType: 'full_time',
      salaryRangeDe: '',
      salaryRangeEn: '',
      descriptionDe: '',
      descriptionEn: '',
      requirementsDe: '',
      requirementsEn: '',
      status: 'open',
      featured: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (job: JobVacancy) => {
    setEditingJob(job);
    setForm({
      titleDe: job.titleDe,
      titleEn: job.titleEn,
      departmentDe: job.departmentDe,
      departmentEn: job.departmentEn,
      branchId: job.branchId,
      employmentType: job.employmentType,
      salaryRangeDe: job.salaryRangeDe || '',
      salaryRangeEn: job.salaryRangeEn || '',
      descriptionDe: job.descriptionDe,
      descriptionEn: job.descriptionEn,
      requirementsDe: (job.requirementsDe || []).join('\n'),
      requirementsEn: (job.requirementsEn || []).join('\n'),
      status: job.status,
      featured: Boolean(job.featured),
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    const titleDe = form.titleDe.trim() || form.titleEn.trim();
    const titleEn = form.titleEn.trim() || form.titleDe.trim();
    if (!titleDe) {
      showToast(
        isDe ? 'Bitte geben Sie einen Stellentitel ein.' : 'Please enter a job title.',
        'warning'
      );
      return;
    }

    const reqDe = form.requirementsDe
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const reqEn = form.requirementsEn
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      titleDe,
      titleEn,
      departmentDe: form.departmentDe.trim() || 'Salon',
      departmentEn: form.departmentEn.trim() || 'Salon',
      branchId: form.branchId || defaultBranchId,
      employmentType: form.employmentType,
      salaryRangeDe: form.salaryRangeDe.trim() || undefined,
      salaryRangeEn: form.salaryRangeEn.trim() || undefined,
      descriptionDe: form.descriptionDe.trim() || form.descriptionEn.trim(),
      descriptionEn: form.descriptionEn.trim() || form.descriptionDe.trim(),
      requirementsDe: reqDe.length > 0 ? reqDe : reqEn,
      requirementsEn: reqEn.length > 0 ? reqEn : reqDe,
      status: form.status,
      featured: form.featured,
    };

    if (editingJob) {
      updateVacancy(editingJob.id, payload);
    } else {
      const created = addVacancy(payload);
      if (!created) return;
    }
    setModalOpen(false);
  };

  const applicantsForSelected = useMemo(() => {
    if (!applicantsJob) return [];
    return (data.jobApplications || []).filter((a) => a.jobId === applicantsJob.id);
  }, [applicantsJob, data.jobApplications]);

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={isDe ? 'Stellen & Karriere' : 'Jobs & Vacancies'}
        subtitle={
          isDe
            ? 'Veröffentlichen Sie offene Stellen direkt auf Ihrer Salon-Website (Professional-Paket).'
            : 'Publish open roles directly to your public salon website (Professional package).'
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <SecondaryButton
              onClick={() => {
                setPreviewHome(true);
                pushAppUrl(buildSalonPath('careers'));
                window.setTimeout(() => scrollToSectionId('careers'), 80);
              }}
            >
              <Globe className="w-4 h-4" />
              {isDe ? 'Auf Website ansehen' : 'View on Website'}
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </SecondaryButton>
            <PrimaryButton onClick={openCreateModal} disabled={!isProPlan}>
              <Plus className="w-4 h-4" />
              {isDe ? 'Stelle anlegen' : 'Add Vacancy'}
            </PrimaryButton>
          </div>
        }
      />

      {/* Package Gate Banner when not on Professional Plan */}
      {!isProPlan && (
        <GlassCard className="p-5 sm:p-6 border-[#D99A18]/40 dark:border-[#FFB020]/35 bg-[#FDF8EA]/80 dark:bg-[#1E1A10]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#D99A18]/15 dark:bg-[#FFB020]/20 text-[#9A6B0A] dark:text-[#FFB020] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe
                  ? `Karriere- & Stellenportal ist Teil des Professional-Pakets (aktuell: ${getPlanLabel(data.activePlan)})`
                  : `Jobs & Vacancies is included in the Professional package (current: ${getPlanLabel(data.activePlan)})`}
              </h3>
              <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                {isDe
                  ? 'Im Professional-Paket können Sie unbegrenzt Stellenanzeigen verwalten, direkt auf der Salon-Website veröffentlichen und Bewerbungen zentral im CRM empfangen.'
                  : 'Upgrade to Professional to publish unlimited vacancies directly to your salon website and manage incoming applications inside your CRM.'}
              </p>
            </div>
          </div>
          <PrimaryButton
            onClick={() => {
              setActivePlan('professional');
              showToast(
                isDe
                  ? 'Professional-Paket aktiviert — Stellenportal freigeschaltet.'
                  : 'Professional package activated — Jobs & Vacancies unlocked.',
                'success'
              );
            }}
            className="shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            {isDe ? 'Zu Professional wechseln' : 'Switch to Professional'}
          </PrimaryButton>
        </GlassCard>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassCard className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Offene Stellen' : 'Open Roles'}</span>
            <CheckCircle2 className="w-4 h-4 text-[#087D57] dark:text-[#20D995]" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {kpis.openCount}
          </p>
          <p className="mt-1 text-[11px] text-[#087D57] dark:text-[#20D995]">
            {isDe ? 'Live auf der Salon-Website' : 'Live on salon website'}
          </p>
        </GlassCard>

        <GlassCard className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Bewerbungen gesamt' : 'Total Applicants'}</span>
            <Users className="w-4 h-4 text-[#D99A18] dark:text-[#FFB020]" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {kpis.totalApps}
          </p>
          <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Direkt über die Website' : 'Submitted via website'}
          </p>
        </GlassCard>

        <GlassCard className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Suchende Filialen' : 'Hiring Branches'}</span>
            <Building2 className="w-4 h-4 text-[#087D57] dark:text-[#20D995]" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {kpis.hiringBranches}
          </p>
          <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? `von ${data.branches.length} Filialen` : `of ${data.branches.length} branches`}
          </p>
        </GlassCard>

        <GlassCard className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Pausiert / Entwurf' : 'Paused / On Hold'}</span>
            <PauseCircle className="w-4 h-4 text-[#6A9D35] dark:text-[#B7FF4A]" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tabular-nums text-[#17251D] dark:text-[#F4F7F3]">
            {kpis.pausedCount}
          </p>
          <p className="mt-1 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
            {isDe ? 'Auf Website verborgen' : 'Hidden from website'}
          </p>
        </GlassCard>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(['all', 'open', 'paused', 'closed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                  : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
              }`}
            >
              {st === 'all' ? (isDe ? 'Alle' : 'All') : getJobStatusLabel(st, isDe)}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#718078] dark:text-[#9BAFA2] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isDe ? 'Stellen durchsuchen…' : 'Search vacancies…'}
            className={`${InputClass} pl-10 py-2 text-xs`}
          />
        </div>
      </div>

      {/* Vacancy Cards */}
      {filteredVacancies.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-2">
          <Briefcase className="w-8 h-8 mx-auto text-[#718078] dark:text-[#9BAFA2] opacity-70" />
          <p className="text-sm font-medium text-[#17251D] dark:text-[#F4F7F3]">
            {isDe ? 'Keine Stellenanzeigen gefunden' : 'No vacancies found'}
          </p>
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
            {isDe
              ? 'Passen Sie die Filter an oder legen Sie eine neue Position an.'
              : 'Adjust your filters or publish a new open role.'}
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredVacancies.map((job) => {
            const branch = data.branches.find((b) => b.id === job.branchId);
            const st = getJobStatusStyle(job.status);
            const title = isDe ? job.titleDe : job.titleEn;
            const dept = isDe ? job.departmentDe : job.departmentEn;
            const desc = isDe ? job.descriptionDe : job.descriptionEn;
            const salary = isDe ? job.salaryRangeDe : job.salaryRangeEn;
            const reqs = isDe ? job.requirementsDe : job.requirementsEn;

            return (
              <GlassCard
                key={job.id}
                className="p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-medium ${st.bg} ${st.text}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          {getJobStatusLabel(job.status, isDe)}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg text-[11px] font-medium glass-subtle text-[#4A5A51] dark:text-[#9BAFA2]">
                          {getEmploymentLabel(job.employmentType, isDe)}
                        </span>
                        {job.featured && (
                          <span className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-[#FDF4DE] text-[#9A6B0A] dark:bg-[#FFB020]/15 dark:text-[#FFB020]">
                            {isDe ? 'Hervorgehoben' : 'Featured'}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-[#17251D] dark:text-[#F4F7F3] leading-snug">
                        {title}
                      </h3>
                      <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <span>{dept}</span>
                        {branch && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: branch.accentColor || '#087D57' }}
                              />
                              {localizeBranchName(branch.name, language)}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(job.postedAt, language, 'medium')}</span>
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed line-clamp-2">
                    {desc}
                  </p>

                  {salary && (
                    <p className="text-xs font-medium text-[#087D57] dark:text-[#20D995]">
                      {salary}
                    </p>
                  )}

                  {reqs.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {reqs.slice(0, 2).map((req) => (
                        <span
                          key={req}
                          className="px-2.5 py-1 rounded-lg text-[10px] glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] line-clamp-1 max-w-full"
                        >
                          {req}
                        </span>
                      ))}
                      {reqs.length > 2 && (
                        <span className="px-2 py-1 rounded-lg text-[10px] glass-subtle text-[#718078] dark:text-[#9BAFA2]">
                          +{reqs.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3.5 border-t border-[#294438]/12 dark:border-white/8 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setApplicantsJob(job)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white dark:hover:bg-[#17271F] transition-colors cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020]" />
                    <span className="font-mono-num">{job.applicantCount || 0}</span>
                    <span>
                      {isDe
                        ? job.applicantCount === 1
                          ? 'Bewerbung'
                          : 'Bewerbungen'
                        : job.applicantCount === 1
                        ? 'Applicant'
                        : 'Applicants'}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={job.status}
                      disabled={!isProPlan}
                      onChange={(e) =>
                        updateVacancy(job.id, { status: e.target.value as JobStatus })
                      }
                      aria-label={isDe ? 'Status ändern' : 'Change status'}
                      className="rounded-lg px-2 py-1 text-[11px] bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3] disabled:opacity-50"
                    >
                      <option value="open">{isDe ? 'Offen' : 'Open'}</option>
                      <option value="paused">{isDe ? 'Pausiert' : 'Paused'}</option>
                      <option value="closed">{isDe ? 'Geschlossen' : 'Closed'}</option>
                    </select>
                    <button
                      type="button"
                      disabled={!isProPlan}
                      onClick={() => openEditModal(job)}
                      aria-label={isDe ? 'Bearbeiten' : 'Edit'}
                      className="p-1.5 rounded-lg text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!isProPlan}
                      onClick={() => setDeleteTarget(job)}
                      aria-label={isDe ? 'Löschen' : 'Delete'}
                      className="p-1.5 rounded-lg text-[#B4434B] dark:text-[#E06C75] hover:bg-[#B4434B]/10 disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Add / Edit Vacancy Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingJob
            ? isDe
              ? 'Stellenanzeige bearbeiten'
              : 'Edit Vacancy'
            : isDe
            ? 'Neue Stelle anlegen'
            : 'Add New Vacancy'
        }
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Stellentitel (DE) *' : 'Job Title (DE) *'}
              </label>
              <input
                value={form.titleDe}
                onChange={(e) => setForm({ ...form, titleDe: e.target.value })}
                placeholder="z. B. Senior Stylist/in (m/w/d)"
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Stellentitel (EN) *' : 'Job Title (EN) *'}
              </label>
              <input
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                placeholder="e.g. Senior Stylist"
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Bereich (DE)' : 'Department (DE)'}
              </label>
              <input
                value={form.departmentDe}
                onChange={(e) => setForm({ ...form, departmentDe: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Bereich (EN)' : 'Department (EN)'}
              </label>
              <input
                value={form.departmentEn}
                onChange={(e) => setForm({ ...form, departmentEn: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Filiale' : 'Branch'}
              </label>
              <select
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                className={InputClass}
              >
                {data.branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {localizeBranchName(b.name, language)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Anstellungsart' : 'Employment Type'}
              </label>
              <select
                value={form.employmentType}
                onChange={(e) =>
                  setForm({ ...form, employmentType: e.target.value as JobEmploymentType })
                }
                className={InputClass}
              >
                <option value="full_time">{getEmploymentLabel('full_time', isDe)}</option>
                <option value="part_time">{getEmploymentLabel('part_time', isDe)}</option>
                <option value="freelance">{getEmploymentLabel('freelance', isDe)}</option>
                <option value="apprenticeship">
                  {getEmploymentLabel('apprenticeship', isDe)}
                </option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Gehaltsspanne (DE)' : 'Salary Range (DE)'}
              </label>
              <input
                value={form.salaryRangeDe}
                onChange={(e) => setForm({ ...form, salaryRangeDe: e.target.value })}
                placeholder="z. B. 3.200 – 4.000 € / Monat"
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Gehaltsspanne (EN)' : 'Salary Range (EN)'}
              </label>
              <input
                value={form.salaryRangeEn}
                onChange={(e) => setForm({ ...form, salaryRangeEn: e.target.value })}
                placeholder="e.g. £34,000 – £42,000 / year"
                className={InputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Beschreibung (DE)' : 'Description (DE)'}
              </label>
              <textarea
                rows={3}
                value={form.descriptionDe}
                onChange={(e) => setForm({ ...form, descriptionDe: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe ? 'Beschreibung (EN)' : 'Description (EN)'}
              </label>
              <textarea
                rows={3}
                value={form.descriptionEn}
                onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe
                  ? 'Anforderungen (DE, eine pro Zeile)'
                  : 'Requirements (DE, one per line)'}
              </label>
              <textarea
                rows={3}
                value={form.requirementsDe}
                onChange={(e) => setForm({ ...form, requirementsDe: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {isDe
                  ? 'Anforderungen (EN, eine pro Zeile)'
                  : 'Requirements (EN, one per line)'}
              </label>
              <textarea
                rows={3}
                value={form.requirementsEn}
                onChange={(e) => setForm({ ...form, requirementsEn: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#17251D] dark:text-[#F4F7F3] cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="accent-[#087D57]"
              />
              {isDe ? 'Als Top-Stelle hervorheben' : 'Highlight as featured role'}
            </label>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                {isDe ? 'Status:' : 'Status:'}
              </span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as JobStatus })}
                className="rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-[#101B16] border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3]"
              >
                <option value="open">{isDe ? 'Offen (Live auf Website)' : 'Open (Live on website)'}</option>
                <option value="paused">{isDe ? 'Pausiert' : 'Paused'}</option>
                <option value="closed">{isDe ? 'Geschlossen' : 'Closed'}</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DFE8DF] dark:border-[#294438]">
            <SecondaryButton onClick={() => setModalOpen(false)}>
              {isDe ? 'Abbrechen' : 'Cancel'}
            </SecondaryButton>
            <PrimaryButton onClick={handleSave}>
              {editingJob
                ? isDe
                  ? 'Änderungen speichern'
                  : 'Save Changes'
                : isDe
                ? 'Stelle veröffentlichen'
                : 'Publish Vacancy'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Applicants SlideDrawer */}
      <SlideDrawer
        open={Boolean(applicantsJob)}
        onClose={() => setApplicantsJob(null)}
        title={
          applicantsJob
            ? isDe
              ? applicantsJob.titleDe
              : applicantsJob.titleEn
            : ''
        }
        subtitle={`${applicantsForSelected.length} ${
          isDe
            ? applicantsForSelected.length === 1
              ? 'Bewerbung'
              : 'Bewerbungen'
            : applicantsForSelected.length === 1
            ? 'applicant'
            : 'applicants'
        }`}
        widthClass="max-w-md"
      >
        {applicantsForSelected.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <XCircle className="w-7 h-7 mx-auto text-[#718078] dark:text-[#9BAFA2] opacity-60" />
            <p className="text-sm font-medium text-[#17251D] dark:text-[#F4F7F3]">
              {isDe ? 'Noch keine Bewerbungen' : 'No applications yet'}
            </p>
            <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
              {isDe
                ? 'Eingehende Bewerbungen über die Salon-Website erscheinen automatisch hier.'
                : 'Applications submitted through the salon website will appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {applicantsForSelected.map((app) => (
              <div key={app.id} className="p-4 rounded-2xl glass-subtle space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                    {app.name}
                  </p>
                  <span className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    {formatDate(app.submittedAt, language, 'medium')}
                  </span>
                </div>
                <div className="space-y-1 text-xs text-[#4A5A51] dark:text-[#9BAFA2]">
                  <a
                    href={`mailto:${app.email}`}
                    className="flex items-center gap-1.5 hover:text-[#087D57] dark:hover:text-[#20D995]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    {app.email}
                  </a>
                  {app.phone && (
                    <a
                      href={`tel:${app.phone}`}
                      className="flex items-center gap-1.5 hover:text-[#087D57] dark:hover:text-[#20D995]"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {app.phone}
                    </a>
                  )}
                </div>
                {app.message && (
                  <p className="text-xs text-[#17251D] dark:text-[#F4F7F3] leading-relaxed pt-2 border-t border-[#294438]/10 dark:border-white/8">
                    {app.message}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </SlideDrawer>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteVacancy(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title={isDe ? 'Stellenanzeige löschen?' : 'Delete Vacancy?'}
        message={
          deleteTarget
            ? isDe
              ? `Möchten Sie „${deleteTarget.titleDe}“ inklusive aller zugehörigen Bewerbungsnotizen wirklich entfernen?`
              : `Are you sure you want to delete “${deleteTarget.titleEn}” and its associated application records?`
            : ''
        }
        confirmLabel={isDe ? 'Löschen' : 'Delete'}
        cancelLabel={isDe ? 'Abbrechen' : 'Cancel'}
        destructive
      />
    </div>
  );
};
