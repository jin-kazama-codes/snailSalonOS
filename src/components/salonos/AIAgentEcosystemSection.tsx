import React, { useState } from 'react';
import { ArrowRight, Check, Sparkles, X } from 'lucide-react';
import {
  AgentConfig,
  AI_AGENTS,
  Locale,
  PackageId,
  UI_COPY,
} from '../../config/salonosConfig';
import { CardSpotlight, SparklesCore } from '../common/AceternityEffects';
import { SalonOSLogo } from './SalonOSLogo';

interface AIAgentEcosystemSectionProps {
  locale: Locale;
  onSelectPackage: (pkg: PackageId) => void;
}

const TIER_LABELS: Record<PackageId, string> = {
  starter: 'Starter',
  growth: 'Growth',
  professional: 'Professional',
};

export const AIAgentEcosystemSection: React.FC<AIAgentEcosystemSectionProps> = ({
  locale,
  onSelectPackage,
}) => {
  const [selectedId, setSelectedId] = useState<string>(AI_AGENTS[0].id);
  const [modalAgent, setModalAgent] = useState<AgentConfig | null>(null);

  const activeAgent = AI_AGENTS.find((a) => a.id === selectedId) || AI_AGENTS[0];

  return (
    <section id="ai-agents" className="py-20 sm:py-28 px-4 sm:px-6 overflow-x-clip">
      <div className="mx-auto max-w-[1220px]">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-14">
          <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#087D57] dark:text-[#20D995] mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D99A18] dark:text-[#FFB020]" />
            <span>{UI_COPY.agents.eyebrow[locale]}</span>
          </p>
          <h2
            className="font-display font-bold text-[#17251D] dark:text-[#F4F7F3] tracking-[-0.025em] leading-[1.06]"
            style={{ fontSize: 'clamp(2.1rem, 4vw, 3.35rem)' }}
          >
            {UI_COPY.agents.heading[locale]}
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
            {UI_COPY.agents.subheading[locale]}
          </p>
        </div>

        {/* Desktop Interactive Radial Hub */}
        <div className="hidden lg:block salon-glass-strong rounded-[28px] p-8 mb-14 relative overflow-hidden">
          <SparklesCore className="opacity-45" />
          <div className="relative z-10 mx-auto w-full max-w-[1000px] h-[580px]">
            <svg
              viewBox="0 0 1000 580"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <circle
                cx="500"
                cy="275"
                r="170"
                fill="none"
                stroke="rgba(32,217,149,0.22)"
                strokeWidth="1"
              />
              <circle
                cx="500"
                cy="275"
                r="265"
                fill="none"
                stroke="rgba(255,176,32,0.18)"
                strokeWidth="1"
              />

              {AI_AGENTS.map((agent) => {
                const isSelected = agent.id === selectedId;
                return (
                  <g key={agent.id}>
                    <line
                      x1="500"
                      y1="275"
                      x2={agent.hubX}
                      y2={agent.hubY}
                      stroke={isSelected ? agent.accentHex : 'rgba(113,128,120,0.28)'}
                      strokeWidth={isSelected ? 2.6 : 1.2}
                      strokeOpacity={isSelected ? 0.95 : 0.65}
                      className={isSelected ? 'animate-flow-dash' : ''}
                    />
                    {isSelected && (
                      <circle
                        cx={agent.hubX}
                        cy={agent.hubY}
                        r="44"
                        fill="none"
                        stroke={agent.accentHex}
                        strokeOpacity="0.32"
                        strokeWidth="2"
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Central SalonOS Hub */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 w-[238px] rounded-[24px] bg-gradient-to-br from-white via-[#E6F7F0] to-[#FFF6E0] dark:from-[#17271F] dark:via-[#101B16] dark:to-[#242012] border border-[#087D57]/30 dark:border-[#20D995]/40 ai-glow-ring p-5 text-center"
              style={{ left: '50%', top: '47.4%' }}
            >
              <div className="flex justify-center">
                <SalonOSLogo />
              </div>
              <p className="mt-2.5 text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                {UI_COPY.agents.hubLabel[locale]}
              </p>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] mt-0.5">
                {UI_COPY.agents.hubSub[locale]}
              </p>
              <div className="mt-3 pt-3 border-t border-[#DFE8DF] dark:border-[#294438] text-[11px] text-[#4A5A51] dark:text-[#9BAFA2] leading-snug">
                <span className="font-semibold text-[#087D57] dark:text-[#20D995]">
                  {activeAgent.firstName}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{activeAgent.roleLabel[locale]}</span>
              </div>
            </div>

            {/* Positioned Specialist Agent Nodes */}
            {AI_AGENTS.map((agent) => {
              const isSelected = agent.id === selectedId;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => setSelectedId(agent.id)}
                  onDoubleClick={() => setModalAgent(agent)}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20D995] rounded-2xl p-1.5 ${
                    isSelected ? 'scale-105 z-10' : 'hover:scale-[1.03]'
                  }`}
                  style={{
                    left: `${(agent.hubX / 1000) * 100}%`,
                    top: `${(agent.hubY / 580) * 100}%`,
                  }}
                >
                  <div
                    className={`w-[74px] h-[74px] rounded-2xl overflow-hidden border-2 transition-all shadow-lg ${
                      isSelected
                        ? 'border-[#FFB020] shadow-[0_0_24px_-4px_rgba(255,176,32,0.55)]'
                        : 'border-white/90 dark:border-[#294438] group-hover:border-[#20D995]/65'
                    }`}
                  >
                    <img
                      src={agent.portrait}
                      alt={agent.name[locale]}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <span
                    className={`mt-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-[#FFB020] text-[#080D0B] shadow-md'
                        : 'bg-white/95 dark:bg-[#101B16]/95 text-[#17251D] dark:text-[#F4F7F3] border border-[#DFE8DF] dark:border-[#294438]'
                    }`}
                  >
                    {agent.firstName} · {TIER_LABELS[agent.packageTier]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Selected Agent Workflow Ribbon */}
          <div className="relative z-10 mt-4 pt-6 border-t border-[#DFE8DF] dark:border-[#294438] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={activeAgent.portrait}
                alt={activeAgent.name[locale]}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-2xl object-cover object-top shrink-0 ring-1 ring-[#20D995]/30"
              />
              <div className="min-w-0">
                <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                  {activeAgent.firstName} · {activeAgent.roleLabel[locale]} ·{' '}
                  {UI_COPY.agents.includedIn[locale]} {TIER_LABELS[activeAgent.packageTier]}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#17251D] dark:text-[#F4F7F3] leading-tight">
                  {activeAgent.name[locale]}
                </h3>
                <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-0.5 max-w-lg">
                  {activeAgent.description[locale]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] shrink-0">
              <span className="px-3 py-2 rounded-xl bg-[#EAF0E6] dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] font-medium border border-[#DFE8DF] dark:border-[#294438]">
                {activeAgent.workflow.trigger[locale]}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2]" />
              <span className="px-3 py-2 rounded-xl bg-[#E6F7F0] dark:bg-[#20D995]/15 text-[#087D57] dark:text-[#20D995] font-medium border border-[#087D57]/25 dark:border-[#20D995]/30">
                {activeAgent.workflow.action[locale]}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2]" />
              <span className="px-3 py-2 rounded-xl bg-[#FFF6E0] dark:bg-[#FFB020]/15 text-[#9A6B0A] dark:text-[#FFB020] font-medium border border-[#D99A18]/30 dark:border-[#FFB020]/30">
                {activeAgent.workflow.outcome[locale]}
              </span>
            </div>
          </div>
        </div>

        {/* All 7 Individual AI Agent Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {AI_AGENTS.map((agent, index) => {
            const isLastFeatured = index === AI_AGENTS.length - 1;
            return (
              <CardSpotlight
                key={agent.id}
                spotlightColor="rgba(32, 217, 149, 0.12)"
                className={`salon-glass rounded-[20px] p-5 sm:p-6 flex flex-col gap-4 transition-[border-color,box-shadow] duration-200 hover:border-[#087D57]/40 dark:hover:border-[#20D995]/45 ${
                  isLastFeatured ? 'lg:col-span-3 lg:flex-row lg:items-center lg:gap-8' : ''
                }`}
              >
                <div
                  className={`flex flex-col gap-4 h-full ${
                    isLastFeatured ? 'lg:flex-row lg:items-center lg:gap-8 w-full' : ''
                  }`}
                >
                  {/* Portrait + Name Header */}
                  <div
                    className={`flex items-center gap-4 ${
                      isLastFeatured ? 'lg:w-[34%] shrink-0' : ''
                    }`}
                  >
                    <div
                      className={`w-20 h-20 rounded-2xl overflow-hidden shrink-0 ${agent.tintBg} border border-[#DFE8DF] dark:border-[#294438]`}
                    >
                      <img
                        src={agent.portrait}
                        alt={agent.name[locale]}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                        {agent.firstName} · {TIER_LABELS[agent.packageTier]}
                      </p>
                      <h3 className="font-display text-[21px] font-bold leading-tight text-[#17251D] dark:text-[#F4F7F3] mt-0.5">
                        {agent.name[locale]}
                      </h3>
                      <p
                        className="text-[11px] font-semibold mt-1"
                        style={{ color: agent.accentHex }}
                      >
                        {agent.roleLabel[locale]}
                      </p>
                    </div>
                  </div>

                  {/* Copy + Mini Workflow Diagram */}
                  <div
                    className={`flex-1 flex flex-col gap-4 ${
                      isLastFeatured ? 'lg:flex-row lg:items-center lg:gap-8' : ''
                    }`}
                  >
                    <p
                      className={`text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed ${
                        isLastFeatured ? 'lg:max-w-md' : ''
                      }`}
                    >
                      {agent.description[locale]}
                    </p>

                    <div
                      className={`rounded-2xl bg-[#F4F7F1] dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] p-3 flex items-center justify-between gap-1.5 text-[11px] ${
                        isLastFeatured ? 'flex-1' : 'mt-auto'
                      }`}
                    >
                      <span className="truncate text-[#4A5A51] dark:text-[#9BAFA2] flex-1">
                        {agent.workflow.trigger[locale]}
                      </span>
                      <ArrowRight className="w-3 h-3 text-[#D99A18] dark:text-[#FFB020] shrink-0" />
                      <span className="truncate font-semibold text-[#17251D] dark:text-[#F4F7F3] flex-1 text-center">
                        {agent.firstName}
                      </span>
                      <ArrowRight className="w-3 h-3 text-[#087D57] dark:text-[#20D995] shrink-0" />
                      <span className="truncate text-[#4D7A22] dark:text-[#B7FF4A] font-medium flex-1 text-right">
                        {agent.workflow.outcome[locale]}
                      </span>
                    </div>
                  </div>

                  <div className={`${isLastFeatured ? 'shrink-0' : 'pt-1'}`}>
                    <button
                      type="button"
                      onClick={() => setModalAgent(agent)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087D57] dark:text-[#20D995] hover:text-[#D99A18] dark:hover:text-[#FFB020] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{UI_COPY.agents.inspectWorkflow[locale]}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </CardSpotlight>
            );
          })}
        </div>
      </div>

      {/* Agent Workflow Detail Modal */}
      {modalAgent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080D0B]/65 backdrop-blur-sm animate-fade-up"
          onClick={() => setModalAgent(null)}
        >
          <div
            className="w-full max-w-lg rounded-[24px] glass-panel-strong p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={modalAgent.portrait}
                  alt={modalAgent.name[locale]}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover object-top shrink-0 ring-1 ring-[#20D995]/30"
                />
                <div>
                  <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">
                    {modalAgent.firstName} · {UI_COPY.agents.includedIn[locale]}{' '}
                    {TIER_LABELS[modalAgent.packageTier]}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#17251D] dark:text-[#F4F7F3] leading-tight">
                    {modalAgent.name[locale]}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalAgent(null)}
                aria-label={UI_COPY.agents.close[locale]}
                className="p-2 rounded-xl hover:bg-[#EAF0E6] dark:hover:bg-[#17271F] text-[#4A5A51] dark:text-[#9BAFA2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-4 text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed">
              {modalAgent.description[locale]}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl bg-[#EAF0E6] dark:bg-[#17271F] border border-[#DFE8DF] dark:border-[#294438] p-3">
                <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">
                  01 · {locale === 'de' ? 'Auslöser' : 'Trigger'}
                </p>
                <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-1">
                  {modalAgent.workflow.trigger[locale]}
                </p>
              </div>
              <div className="rounded-2xl bg-[#E6F7F0] dark:bg-[#20D995]/14 border border-[#087D57]/20 dark:border-[#20D995]/30 p-3">
                <p className="text-[10px] text-[#087D57] dark:text-[#20D995]">02 · {modalAgent.firstName}</p>
                <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-1">
                  {modalAgent.workflow.action[locale]}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF6E0] dark:bg-[#FFB020]/14 border border-[#D99A18]/25 dark:border-[#FFB020]/30 p-3">
                <p className="text-[10px] text-[#9A6B0A] dark:text-[#FFB020]">
                  03 · {locale === 'de' ? 'Ergebnis' : 'Result'}
                </p>
                <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-1">
                  {modalAgent.workflow.outcome[locale]}
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm text-[#17251D] dark:text-[#F4F7F3]/90">
              {modalAgent.capabilities[locale].map((cap) => (
                <li key={cap} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#087D57] dark:text-[#20D995] shrink-0 mt-0.5" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-5 border-t border-[#DFE8DF] dark:border-[#294438] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setModalAgent(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-[#EAF0E6] dark:hover:bg-[#17271F] cursor-pointer"
              >
                {UI_COPY.agents.close[locale]}
              </button>
              <button
                type="button"
                onClick={() => {
                  const pkg = modalAgent.packageTier;
                  setModalAgent(null);
                  onSelectPackage(pkg);
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold btn-amber-glow cursor-pointer whitespace-nowrap"
              >
                {locale === 'de'
                  ? `Ab ${TIER_LABELS[modalAgent.packageTier]} anfragen`
                  : `Explore ${TIER_LABELS[modalAgent.packageTier]}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
