import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { SalaryType, ServiceCategory, WorkingHours } from '../../types';
import { getMainBranchId } from '../../utils/branches';
import { localizeBranchName, localizeWorkstationName } from '../../utils/format';
import { InputClass, Modal, PrimaryButton, SecondaryButton } from '../common/UI';

const ALL_CATEGORIES: ServiceCategory[] = [
  'haircut',
  'coloring',
  'styling',
  'facial',
  'skincare',
  'manicure',
  'pedicure',
  'massage',
  'beauty',
];

const AVATAR_PALETTE = [
  '#087D57',
  '#D99A18',
  '#0F766E',
  '#6D28D9',
  '#B4434B',
  '#6A9D35',
  '#2563EB',
];

function createDefaultHours(): WorkingHours[] {
  return [1, 2, 3, 4, 5, 6, 7].map((day) => ({
    day,
    active: day <= 6,
    start: day === 6 ? '09:30' : '09:00',
    end: day === 6 ? '16:00' : '18:00',
    breakStart: '13:00',
    breakEnd: '13:45',
  }));
}

interface AddProfessionalModalProps {
  open: boolean;
  onClose: () => void;
}

export const AddProfessionalModal: React.FC<AddProfessionalModalProps> = ({
  open,
  onClose,
}) => {
  const { data, language, t, selectedBranchId, addProfessional, showToast } =
    useSalon();
  const isDe = language === 'de';

  const defaultBranch =
    selectedBranchId !== 'all' ? selectedBranchId : getMainBranchId(data.branches);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitleDe, setJobTitleDe] = useState('Senior Stylist/in');
  const [jobTitleEn, setJobTitleEn] = useState('Senior Stylist');
  const [branchId, setBranchId] = useState(defaultBranch);
  const [wsId, setWsId] = useState('');
  const [yearsExperience, setYearsExperience] = useState(4);
  const [salaryType, setSalaryType] = useState<SalaryType>('monthly');
  const [baseSalary, setBaseSalary] = useState(2800);
  const [commissionRate, setCommissionRate] = useState(38);
  const [bonus, setBonus] = useState(0);
  const [specializations, setSpecializations] = useState<ServiceCategory[]>([
    'haircut',
    'styling',
  ]);
  const [customSkills, setCustomSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (open) {
      setBranchId(defaultBranch);
      setWsId('');
    }
  }, [open, defaultBranch]);

  const branchWorkstations = data.workstations.filter(
    (w) => w.branchId === branchId
  );

  const toggleSpec = (cat: ServiceCategory) => {
    setSpecializations((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!customSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setCustomSkills((prev) => [...prev, trimmed]);
    }
    setSkillInput('');
  };

  const handleSubmit = () => {
    if (!name.trim()) return;
    const avatarColor =
      AVATAR_PALETTE[data.professionals.length % AVATAR_PALETTE.length];

    addProfessional({
      name: name.trim(),
      email:
        email.trim() ||
        isDe
          ? `${name.trim().toLowerCase().replace(/\s+/g, '.')}@atelier-lumiere.de`
          : `${name.trim().toLowerCase().replace(/\s+/g, '.')}@meadowandco.co.uk`,
      phone: phone.trim() || '+49 89 2429 8900',
      jobTitleDe: jobTitleDe.trim() || 'Stylist/in',
      jobTitleEn: jobTitleEn.trim() || 'Stylist',
      specializations:
        specializations.length > 0 ? specializations : ['haircut'],
      customSkills,
      avatarColor,
      status: 'available',
      assignedWorkstationId: wsId,
      branchId,
      workingHours: createDefaultHours(),
      holidays: [],
      bioDe: isDe
        ? `Spezialisiert auf ${customSkills.join(', ') || 'moderne Schnitte & Beratung'}.`
        : `Spezialisiert auf ${customSkills.join(', ') || 'moderne Schnitte & Beratung'}.`,
      bioEn: `Specialized in ${customSkills.join(', ') || 'modern cuts & styling'}.`,
      rating: 4.8,
      yearsExperience: Math.max(0, Number(yearsExperience) || 0),
      commissionRate: Math.max(0, Math.min(80, Number(commissionRate) || 0)),
      salaryType,
      baseSalary: salaryType === 'commission_only' ? 0 : Math.max(0, Number(baseSalary) || 0),
      bonus: Math.max(0, Number(bonus) || 0),
    });

    showToast(
      isDe
        ? `${name.trim()} wurde zum Team hinzugefügt`
        : `${name.trim()} added to the team`,
      'success'
    );

    setName('');
    setEmail('');
    setPhone('');
    setCustomSkills([]);
    setSkillInput('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isDe ? 'Neue Fachkraft anlegen' : 'Add New Professional'}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
        {/* Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Vollständiger Name *' : 'Full Name *'}
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={InputClass}
              placeholder={isDe ? 'z. B. Lea Sommer' : 'e.g. Lea Sommer'}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'E-Mail' : 'Email'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={InputClass}
              placeholder={isDe ? 'lea@atelier-lumiere.de' : 'claire@meadowandco.co.uk'}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Telefon' : 'Phone'}
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={InputClass}
              placeholder="+49 171 5550123"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Berufserfahrung (Jahre)' : 'Experience (Years)'}
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={yearsExperience}
              onChange={(e) => setYearsExperience(Number(e.target.value))}
              className={`${InputClass} font-mono-num`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Position (DE)' : 'Job Title (DE)'}
            </label>
            <input
              value={jobTitleDe}
              onChange={(e) => setJobTitleDe(e.target.value)}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Position (EN)' : 'Job Title (EN)'}
            </label>
            <input
              value={jobTitleEn}
              onChange={(e) => setJobTitleEn(e.target.value)}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Filiale' : 'Branch'}
            </label>
            <select
              value={branchId}
              onChange={(e) => {
                setBranchId(e.target.value);
                setWsId('');
              }}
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
              {isDe ? 'Arbeitsplatz' : 'Workstation'}
            </label>
            <select
              value={wsId}
              onChange={(e) => setWsId(e.target.value)}
              className={InputClass}
            >
              <option value="">{t.professionals.unassigned}</option>
              {branchWorkstations.map((w) => (
                <option key={w.id} value={w.id}>
                  {localizeWorkstationName(w.name, language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Salary & Compensation */}
        <div className="p-4 rounded-2xl glass-subtle space-y-3.5">
          <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3]">
            {isDe ? 'Gehalt & Vergütung' : 'Salary & Compensation'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#718078] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Modell' : 'Model'}
              </label>
              <select
                value={salaryType}
                onChange={(e) => {
                  const next = e.target.value as SalaryType;
                  setSalaryType(next);
                  if (next === 'hourly' && baseSalary > 200) setBaseSalary(22);
                  if (next === 'monthly' && baseSalary < 200) setBaseSalary(2800);
                }}
                className={InputClass}
              >
                <option value="monthly">{isDe ? 'Monatsgehalt' : 'Monthly'}</option>
                <option value="hourly">{isDe ? 'Stundenlohn' : 'Hourly'}</option>
                <option value="commission_only">
                  {isDe ? 'Nur Provision' : 'Commission Only'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#718078] dark:text-[#9BAFA2] mb-1">
                {salaryType === 'hourly'
                  ? isDe
                    ? 'Stundensatz (€)'
                    : 'Hourly Rate (€)'
                  : isDe
                  ? 'Grundgehalt (€/M)'
                  : 'Base Salary (€/mo)'}
              </label>
              <input
                type="number"
                min={0}
                disabled={salaryType === 'commission_only'}
                value={salaryType === 'commission_only' ? 0 : baseSalary}
                onChange={(e) => setBaseSalary(Number(e.target.value))}
                className={`${InputClass} font-mono-num disabled:opacity-50`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#718078] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Provision (%)' : 'Commission (%)'}
              </label>
              <input
                type="number"
                min={0}
                max={80}
                value={commissionRate}
                onChange={(e) => setCommissionRate(Number(e.target.value))}
                className={`${InputClass} font-mono-num`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#718078] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'Bonus (€/M)' : 'Bonus (€/mo)'}
              </label>
              <input
                type="number"
                min={0}
                value={bonus}
                onChange={(e) => setBonus(Number(e.target.value))}
                className={`${InputClass} font-mono-num`}
              />
            </div>
          </div>
        </div>

        {/* Service Specializations & Custom Skills */}
        <div className="space-y-3">
          <div>
            <p className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-2">
              {isDe ? 'Service-Kategorien' : 'Service Specializations'}
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => {
                const active = specializations.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleSpec(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#087D57] text-white border-transparent dark:bg-[#20D995] dark:text-[#080D0B]'
                        : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] border-[#DFE8DF] dark:border-[#294438]'
                    }`}
                  >
                    {t.status.serviceCategory[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
              {isDe ? 'Zusätzliche Fähigkeiten & Zertifikate' : 'Custom Skills & Certifications'}
            </p>
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                className={InputClass}
                placeholder={
                  isDe
                    ? 'z. B. Balayage, Keratin, HydraFacial …'
                    : 'e.g. Balayage, Keratin, HydraFacial…'
                }
              />
              <SecondaryButton type="button" onClick={addSkill}>
                <Plus className="w-4 h-4" />
                {isDe ? 'Hinzufügen' : 'Add'}
              </SecondaryButton>
            </div>
            {customSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {customSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#E6F7F0] text-[#087D57] dark:bg-[#20D995]/15 dark:text-[#20D995]"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() =>
                        setCustomSkills((prev) => prev.filter((s) => s !== skill))
                      }
                      className="hover:opacity-70 cursor-pointer"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DFE8DF] dark:border-[#294438]">
          <SecondaryButton onClick={onClose}>
            {t.common.cancel}
          </SecondaryButton>
          <PrimaryButton onClick={handleSubmit} disabled={!name.trim()}>
            <Plus className="w-4 h-4" />
            {isDe ? 'Fachkraft anlegen' : 'Add Professional'}
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
};
