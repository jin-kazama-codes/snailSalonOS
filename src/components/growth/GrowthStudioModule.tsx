import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Globe,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { SALONOS_ASSETS } from '../../config/salonosConfig';
import { SALON_IMAGES } from '../../data/assets';
import { BlogPost } from '../../types';
import { formatDate, getTodayISO, localizeCity } from '../../utils/format';
import {
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
} from '../common/UI';

const AI_DRAFT_TEMPLATES = [
  {
    titleDe: 'Glossing vs. Tönung: Welcher Glanz-Boost passt zu Ihrem Haar?',
    titleEn: 'Gloss vs. Toner: Which Shine Refresh Fits Your Hair Best?',
    excerptDe:
      'Ein kurzer Praxisvergleich für natürliche Reflexe, geschmeidige Längen und langanhaltende Farbfrische zwischen zwei Terminen.',
    excerptEn:
      'A practical guide to choosing between translucent gloss and toning refreshes between salon appointments.',
    contentDe:
      'Viele Gäste fragen im Atelier Lumière nach dem Unterschied zwischen Glossing und klassischer Tönung. Ein Glossing legt sich sanft um die Schuppenschicht, spendet Spiegelglanz und neutralisiert unerwünschte Nuancen ohne Ammoniak. Ideal für alle sechs bis acht Wochen nach Balayage oder Färbung.',
    contentEn:
      'Many Atelier Lumière guests ask how a gloss differs from a standard toner. A gloss seals the cuticle with mirror-like shine while softly refining tone—ammonia-free and ideal every six to eight weeks between colour appointments.',
    categoryDe: 'Coloration & Pflege',
    categoryEn: 'Colour & Care',
    seoKeyword: 'Glossing Friseur München',
    imageUrl: SALON_IMAGES.serviceBalayage,
  },
  {
    titleDe: 'Sommer-Vorbereitung für Haut & Kopfhaut: Sanfte Rituale im Studio',
    titleEn: 'Warm-Season Prep for Skin & Scalp: Gentle In-Studio Rituals',
    excerptDe:
      'Wie leichte Enzympeelings, Feuchtigkeitsseren und UV-Schutz Ihre Haut und Haarstruktur entspannt durch die Sonne begleiten.',
    excerptEn:
      'How mild enzyme exfoliation, hydrating serums, and UV shielding keep skin and hair luminous in warmer months.',
    contentDe:
      'Bevor die intensivere Sonne startet, profitieren Haut und Kopfhaut von einer klärenden, aber milden Pflege. Im Studio verbinden wir beruhigende Pflanzenextrakte mit gezielter Feuchtigkeitsversorgung, damit Farbe und Teint gleichmäßig strahlen.',
    contentEn:
      'Before peak sun arrives, both skin and scalp benefit from calm balancing care. Inside the studio we pair soothing botanical hydration with barrier protection so your complexion and colour stay radiant.',
    categoryDe: 'Skincare & Spa',
    categoryEn: 'Skincare & Spa',
    seoKeyword: 'Hautpflege Studio München',
    imageUrl: SALON_IMAGES.serviceSpa,
  },
];

export const GrowthStudioModule: React.FC = () => {
  const {
    data,
    language,
    setPreviewHome,
    addBlogPost,
    updateBlogPost,
    deleteBlogPost,
    addAeoFaq,
    deleteAeoFaq,
    updateCustomDomain,
    showToast,
  } = useSalon();

  const isDe = language === 'de';
  const [domainInput, setDomainInput] = useState(data.customDomain);
  useEffect(() => {
    setDomainInput(data.customDomain);
  }, [data.customDomain]);
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [templateIdx, setTemplateIdx] = useState(0);
  const [draftForm, setDraftForm] = useState({
    title: '',
    excerpt: '',
    keyword: '',
    status: 'published' as BlogPost['status'],
  });

  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' });

  const publishedCount = data.blogPosts.filter((p) => p.status === 'published').length;

  const handleGenerateAiDraft = () => {
    const tpl = AI_DRAFT_TEMPLATES[templateIdx % AI_DRAFT_TEMPLATES.length];
    setTemplateIdx((i) => i + 1);
    setDraftForm({
      title: isDe ? tpl.titleDe : tpl.titleEn,
      excerpt: isDe ? tpl.excerptDe : tpl.excerptEn,
      keyword: tpl.seoKeyword,
      status: 'published',
    });
    showToast(
      isDe ? 'KI-Artikelentwurf generiert' : 'AI article draft generated',
      'success'
    );
  };

  const handleSaveBlog = () => {
    if (!draftForm.title.trim()) return;
    const tpl = AI_DRAFT_TEMPLATES[(templateIdx + AI_DRAFT_TEMPLATES.length - 1) % AI_DRAFT_TEMPLATES.length];
    addBlogPost({
      titleDe: draftForm.title.trim(),
      titleEn: draftForm.title.trim(),
      excerptDe: draftForm.excerpt.trim() || tpl.excerptDe,
      excerptEn: draftForm.excerpt.trim() || tpl.excerptEn,
      contentDe: draftForm.excerpt.trim() || tpl.contentDe,
      contentEn: draftForm.excerpt.trim() || tpl.contentEn,
      categoryDe: tpl.categoryDe,
      categoryEn: tpl.categoryEn,
      authorName: 'Elena · KI-Redaktion',
      readTimeMin: 3,
      publishDate: getTodayISO(),
      status: draftForm.status,
      imageUrl: tpl.imageUrl,
      seoKeyword: draftForm.keyword.trim() || tpl.seoKeyword,
    });
    setDraftForm({ title: '', excerpt: '', keyword: '', status: 'published' });
    setBlogModalOpen(false);
  };

  const handleSaveFaq = () => {
    if (!faqForm.question.trim() || !faqForm.answer.trim()) return;
    addAeoFaq({
      questionDe: faqForm.question.trim(),
      questionEn: faqForm.question.trim(),
      answerDe: faqForm.answer.trim(),
      answerEn: faqForm.answer.trim(),
    });
    setFaqForm({ question: '', answer: '' });
    setFaqModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={isDe ? 'Website, SEO, AEO & KI-Blog' : 'Website, SEO, AEO & AI Blog'}
        subtitle={
          isDe
            ? `${publishedCount} veröffentlichte Beiträge live auf ${data.customDomain}`
            : `${publishedCount} published posts synced live to ${data.customDomain}`
        }
        actions={
          <PrimaryButton type="button" onClick={() => setPreviewHome(true)}>
            <ExternalLink className="w-4 h-4" />
            {isDe ? 'Live-Website öffnen' : 'Open Live Website'}
          </PrimaryButton>
        }
      />

      {/* Website / Domain + Google Business Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6F7F0] dark:bg-[#3a2f46] text-[#087D57] dark:text-[#d8c8ea] flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                  Growth & Professional
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  {isDe ? 'Eigene Domain & Website' : 'Custom Domain & Website'}
                </h3>
              </div>
            </div>
            <span className="text-xs font-medium text-[#4D7A22] dark:text-[#B7FF4A] inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              SSL
            </span>
          </div>

          <div className="flex gap-2">
            <input
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              className={`${InputClass} font-mono-num`}
              placeholder={isDe ? 'ihr-salon.de' : 'your-salon.com'}
            />
            <SecondaryButton
              type="button"
              onClick={() => updateCustomDomain(domainInput)}
              className="shrink-0"
            >
              {isDe ? 'Speichern' : 'Save'}
            </SecondaryButton>
          </div>

          <ul className="grid grid-cols-2 gap-2 text-xs text-[#4A5A51] dark:text-[#9BAFA2] pt-1">
            {[
              isDe ? 'Online-Buchung aktiv' : 'Online booking live',
              isDe ? 'Meta-Tags & SEO gepflegt' : 'SEO meta tags active',
              isDe ? 'Mobil optimiert' : 'Mobile responsive',
              isDe ? 'DSGVO-Hinweise bereit' : 'GDPR notices ready',
            ].map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#087D57] dark:text-[#FFB020] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFF6E0] dark:bg-[#2A2310] text-[#9A6B0A] dark:text-[#ebd2aa] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                  Growth & Professional
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  Google Business & Maps
                </h3>
              </div>
            </div>
            <span className="font-mono-num text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] inline-flex items-center gap-1">
              <Star className="w-4 h-4 fill-[#D99A18] text-[#D99A18] dark:text-[#FFB020]" />
              4.9
            </span>
          </div>

          <div className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] space-y-1">
            <p className="font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {data.settings.salonName}
            </p>
            <p>
              {data.settings.address}, {localizeCity(data.settings.city, language)}
            </p>
            <p className="font-mono-num">
              {isDe ? 'Mo–Sa' : 'Mon–Sat'}: {data.settings.openingTime} – {data.settings.closingTime}
            </p>
          </div>

          <div className="pt-2 border-t border-[#294438]/12 dark:border-white/8 flex items-center justify-between text-xs text-[#718078] dark:text-[#9BAFA2]">
            <span>{isDe ? 'Profil vollständig optimiert' : 'Profile fully optimized'}</span>
            <span className="font-mono-num">419 {isDe ? 'Bewertungen' : 'reviews'}</span>
          </div>
        </GlassCard>
      </div>

      {/* AI Blog Generation & Automated Content Calendar */}
      <GlassCard className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={SALONOS_ASSETS.agentContent}
              alt="Elena — AI Content & Blogging Agent"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-2xl object-cover object-top shrink-0"
            />
            <div>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                Elena · Professional · {isDe ? 'Synchronisiert mit Website-Journal' : 'Synced with website journal'}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {isDe ? 'KI-Blog & Content-Kalender' : 'AI Blog & Content Calendar'}
              </h3>
            </div>
          </div>
          <PrimaryButton type="button" onClick={() => setBlogModalOpen(true)}>
            <Plus className="w-4 h-4" />
            {isDe ? 'KI-Artikel erstellen' : 'New AI Blog Post'}
          </PrimaryButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.blogPosts.map((post) => (
            <div
              key={post.id}
              className="rounded-2xl overflow-hidden glass-subtle flex flex-col"
            >
              <img
                src={post.imageUrl}
                alt={isDe ? post.titleDe : post.titleEn}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-36 object-cover"
              />
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                    <span>{post.status === 'published' ? (isDe ? 'Veröffentlicht' : 'Published') : post.status === 'scheduled' ? (isDe ? 'Geplant' : 'Scheduled') : (isDe ? 'Entwurf' : 'Draft')}</span>
                    <span className="font-mono-num">{formatDate(post.publishDate, language, 'short')}</span>
                  </div>
                  <h4 className="font-display text-lg font-semibold text-[#17251D] dark:text-[#F4F7F3] leading-snug mt-1">
                    {isDe ? post.titleDe : post.titleEn}
                  </h4>
                  <p className="text-[11px] text-[#4A5A51] dark:text-[#9BAFA2] mt-1 line-clamp-2">
                    {isDe ? post.excerptDe : post.excerptEn}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#294438]/10 dark:border-white/8 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateBlogPost(post.id, {
                        status: post.status === 'published' ? 'draft' : 'published',
                      })
                    }
                    className="text-xs font-medium text-[#087D57] dark:text-[#FFB020] hover:underline cursor-pointer"
                  >
                    {post.status === 'published'
                      ? isDe
                        ? 'Als Entwurf'
                        : 'Move to Draft'
                      : isDe
                      ? 'Veröffentlichen'
                      : 'Publish Live'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBlogPost(post.id)}
                    aria-label={isDe ? 'Löschen' : 'Delete'}
                    className="p-1.5 rounded-lg text-[#B4434B] dark:text-[#E06C75] hover:bg-[#B4434B]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Answer Engine Optimization (AEO) FAQ Manager */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <img
              src={SALONOS_ASSETS.agentSeo}
              alt="Nora — AI SEO & AEO Agent"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-2xl object-cover object-top shrink-0"
            />
            <div>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                Nora · Professional · {isDe ? 'Synchronisiert mit Website-FAQ' : 'Synced with website FAQ'}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] inline-flex items-center gap-2">
                <Search className="w-4 h-4 text-[#087D57] dark:text-[#FFB020]" />
                {isDe ? 'AEO-Antworten & KI-Suchsichtbarkeit' : 'AEO Answers & AI Search Visibility'}
              </h3>
            </div>
          </div>
          <SecondaryButton type="button" onClick={() => setFaqModalOpen(true)}>
            <Plus className="w-4 h-4" />
            {isDe ? 'Frage hinzufügen' : 'Add AEO Answer'}
          </SecondaryButton>
        </div>

        <div className="divide-y divide-[#294438]/12 dark:divide-white/8">
          {data.aeoFaqs.map((faq) => (
            <div key={faq.id} className="py-3.5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                  {isDe ? faq.questionDe : faq.questionEn}
                </p>
                <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-1 leading-relaxed">
                  {isDe ? faq.answerDe : faq.answerEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteAeoFaq(faq.id)}
                aria-label={isDe ? 'Löschen' : 'Delete'}
                className="p-1.5 rounded-lg text-[#B4434B] dark:text-[#E06C75] hover:bg-[#B4434B]/10 shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* AI Blog Creation Modal */}
      <Modal
        open={blogModalOpen}
        onClose={() => setBlogModalOpen(false)}
        title={isDe ? 'KI-Blogartikel erstellen' : 'Create AI Blog Article'}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <button
            type="button"
            onClick={handleGenerateAiDraft}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#E6F7F0] dark:bg-[#3a2f46] text-[#4e3b61] dark:text-[#decff0] hover:opacity-90 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isDe ? 'SEO-Entwurf mit Elena (KI) generieren' : 'Generate SEO draft with Elena (AI)'}
          </button>

          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Titel' : 'Headline'}
            </label>
            <input
              value={draftForm.title}
              onChange={(e) => setDraftForm({ ...draftForm, title: e.target.value })}
              className={InputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Kurzfassung' : 'Excerpt'}
            </label>
            <textarea
              rows={3}
              value={draftForm.excerpt}
              onChange={(e) => setDraftForm({ ...draftForm, excerpt: e.target.value })}
              className={InputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {isDe ? 'SEO-Keyword' : 'SEO Keyword'}
              </label>
              <input
                value={draftForm.keyword}
                onChange={(e) => setDraftForm({ ...draftForm, keyword: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                Status
              </label>
              <select
                value={draftForm.status}
                onChange={(e) =>
                  setDraftForm({ ...draftForm, status: e.target.value as BlogPost['status'] })
                }
                className={InputClass}
              >
                <option value="published">{isDe ? 'Sofort veröffentlichen' : 'Published live'}</option>
                <option value="scheduled">{isDe ? 'Geplant' : 'Scheduled'}</option>
                <option value="draft">{isDe ? 'Entwurf' : 'Draft'}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton type="button" onClick={() => setBlogModalOpen(false)}>
              {isDe ? 'Abbrechen' : 'Cancel'}
            </SecondaryButton>
            <PrimaryButton type="button" onClick={handleSaveBlog} disabled={!draftForm.title.trim()}>
              {isDe ? 'Speichern' : 'Save Article'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* AEO FAQ Modal */}
      <Modal
        open={faqModalOpen}
        onClose={() => setFaqModalOpen(false)}
        title={isDe ? 'Neue AEO-Antwort' : 'Add AEO Answer'}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Frage' : 'Question'}
            </label>
            <input
              value={faqForm.question}
              onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
              className={InputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
              {isDe ? 'Prägnante Antwort' : 'Concise Answer'}
            </label>
            <textarea
              rows={3}
              value={faqForm.answer}
              onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
              className={InputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <SecondaryButton type="button" onClick={() => setFaqModalOpen(false)}>
              {isDe ? 'Abbrechen' : 'Cancel'}
            </SecondaryButton>
            <PrimaryButton
              type="button"
              onClick={handleSaveFaq}
              disabled={!faqForm.question.trim() || !faqForm.answer.trim()}
            >
              {isDe ? 'Speichern' : 'Save'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};
