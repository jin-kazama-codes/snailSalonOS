import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import {
  AgentConfig,
  AI_AGENTS,
  Locale,
  PackageId,
  UI_COPY,
} from '../../config/salonosConfig';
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
          <p className="text-xs sm:text-sm font-medium text-[#665378] mb-2.5">
            {UI_COPY.agents.eyebrow[locale]}
          </p>
          <h2
            className="font-display font-semibold text-[#1f1b19] leading-[1.06]"
            style={{ fontSize: 'clamp(2.1rem, 4vw, 3.35rem)' }}
          >
            {UI_COPY.agents.heading[locale]}
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-[#514842] leading-relaxed">
            {UI_COPY.agents.subheading[locale]}
          </p>
        </div>

        {/* Desktop Interactive Radial Hub (Sintra-inspired ecosystem map) */}
        <div className="hidden lg:block salon-glass-strong rounded-[32px] p-8 mb-14 relative overflow-hidden">
          <div className="relative mx-auto w-full max-w-[1000px] h-[580px]">
            {/* Subtle orbital rings + animated SVG connector lines */}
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
                stroke="rgba(102,83,120,0.12)"
                strokeWidth="1"
              />
              <circle
                cx="500"
                cy="275"
                r="265"
                fill="none"
                stroke="rgba(169,134,86,0.12)"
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
                      stroke={isSelected ? agent.accentHex : 'rgba(94,81,70,0.2)'}
                      strokeWidth={isSelected ? 2.4 : 1.3}
                      strokeOpacity={isSelected ? 0.9 : 0.65}
                      className={isSelected ? 'animate-flow-dash' : ''}
                    />
                    {isSelected && (
                      <circle
                        cx={agent.hubX}
                        cy={agent.hubY}
                        r="44"
                        fill="none"
                        stroke={agent.accentHex}
                        strokeOpacity="0.22"
                        strokeWidth="2"
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Central SalonOS Hub */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 w-[230px] rounded-[26px] bg-gradient-to-br from-[#fffdf9] via-[#f1ebf6] to-[#f4e8d6] border border-[#665378]/25 shadow-[0_22px_50px_-20px_rgba(102,83,120,0.3)] p-5 text-center"
              style={{ left: '50%', top: '47.4%' }}
            >
              <div className="flex justify-center">
                <SalonOSLogo />
              </div>
              <p className="mt-2.5 text-xs font-semibold text-[#1f1b19]">
                {UI_COPY.agents.hubLabel[locale]}
              </p>
              <p className="text-[11px] text-[#70665e] mt-0.5">
                {UI_COPY.agents.hubSub[locale]}
              </p>
              <div className="mt-3 pt-3 border-t border-[#5e5146]/12 text-[11px] text-[#514842] leading-snug">
                <span className="font-semibold text-[#1f1b19]">{activeAgent.firstName}</span>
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
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#665378] rounded-2xl p-1.5 ${
                    isSelected ? 'scale-105 z-10' : 'hover:scale-[1.03]'
                  }`}
                  style={{
                    left: `${(agent.hubX / 1000) * 100}%`,
                    top: `${(agent.hubY / 580) * 100}%`,
                  }}
                >
                  <div
                    className={`w-[74px] h-[74px] rounded-2xl overflow-hidden border-2 transition-all shadow-md ${
                      isSelected
                        ? 'border-[#1f1b19] shadow-lg'
                        : 'border-white/90 group-hover:border-[#665378]/40'
                    }`}
                  >
                    <img
                      src={agent.portrait}
                      alt={agent.name[locale]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <span
                    className={`mt-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-[#1f1b19] text-[#fcfaf7]'
                        : 'bg-white/90 text-[#1f1b19] border border-[#5e5146]/12'
                    }`}
                  >
                    {agent.firstName} · {TIER_LABELS[agent.packageTier]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Selected Agent Workflow Ribbon */}
          <div className="mt-4 pt-6 border-t border-[#5e5146]/12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={activeAgent.portrait}
                alt={activeAgent.name[locale]}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-2xl object-cover object-top shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs text-[#70665e]">
                  {activeAgent.firstName} · {activeAgent.roleLabel[locale]} ·{' '}
                  {UI_COPY.agents.includedIn[locale]} {TIER_LABELS[activeAgent.packageTier]}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#1f1b19] leading-tight">
                  {activeAgent.name[locale]}
                </h3>
                <p className="text-xs text-[#514842] mt-0.5 max-w-lg">
                  {activeAgent.description[locale]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] shrink-0">
              <span className="px-3 py-2 rounded-xl bg-[#f3ede4] text-[#3b342f] font-medium">
                {activeAgent.workflow.trigger[locale]}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#70665e]" />
              <span className="px-3 py-2 rounded-xl bg-[#eee8f4] text-[#453554] font-medium">
                {activeAgent.workflow.action[locale]}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#70665e]" />
              <span className="px-3 py-2 rounded-xl bg-[#f2e7d7] text-[#5e4628] font-medium">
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
              <article
                key={agent.id}
                className={`salon-glass rounded-[24px] p-5 sm:p-6 flex flex-col gap-4 transition-all duration-200 hover:shadow-[0_22px_50px_-24px_rgba(42,32,24,0.2)] ${
                  isLastFeatured ? 'lg:col-span-3 lg:flex-row lg:items-center lg:gap-8' : ''
                }`}
              >
                {/* Portrait + Name Header */}
                <div
                  className={`flex items-center gap-4 ${
                    isLastFeatured ? 'lg:w-[34%] shrink-0' : ''
                  }`}
                >
                  <div
                    className={`w-20 h-20 rounded-2xl overflow-hidden shrink-0 ${agent.tintBg} border border-[#5e5146]/10`}
                  >
                    <img
                      src={agent.portrait}
                      alt={agent.name[locale]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#70665e]">
                      {agent.firstName} · {TIER_LABELS[agent.packageTier]}
                    </p>
                    <h3 className="font-display text-[23px] font-semibold leading-tight text-[#1f1b19] mt-0.5">
                      {agent.name[locale]}
                    </h3>
                    <p className="text-[11px] font-medium mt-1" style={{ color: agent.accentHex }}>
                      {agent.roleLabel[locale]}
                    </p>
                  </div>
                </div>

                {/* Copy + Mini Workflow Diagram */}
                <div className={`flex-1 flex flex-col gap-4 ${isLastFeatured ? 'lg:flex-row lg:items-center lg:gap-8' : ''}`}>
                  <p className={`text-sm text-[#514842] leading-relaxed ${isLastFeatured ? 'lg:max-w-md' : ''}`}>
                    {agent.description[locale]}
                  </p>

                  {/* 3-Step Visual Workflow */}
                  <div className={`rounded-2xl bg-[#fbf8f4] border border-[#5e5146]/10 p-3 flex items-center justify-between gap-1.5 text-[11px] ${isLastFeatured ? 'flex-1' : 'mt-auto'}`}>
                    <span className="truncate text-[#514842] flex-1">
                      {agent.workflow.trigger[locale]}
                    </span>
                    <ArrowRight className="w-3 h-3 text-[#a98656] shrink-0" />
                    <span className="truncate font-semibold text-[#1f1b19] flex-1 text-center">
                      {agent.firstName}
                    </span>
                    <ArrowRight className="w-3 h-3 text-[#665378] shrink-0" />
                    <span className="truncate text-[#55705f] font-medium flex-1 text-right">
                      {agent.workflow.outcome[locale]}
                    </span>
                  </div>
                </div>

                <div className={`${isLastFeatured ? 'shrink-0' : 'pt-1'}`}>
                  <button
                    type="button"
                    onClick={() => setModalAgent(agent)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1f1b19] hover:text-[#665378] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{UI_COPY.agents.inspectWorkflow[locale]}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Agent Workflow Detail Modal */}
      {modalAgent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1f1b19]/45 backdrop-blur-sm animate-fade-up"
          onClick={() => setModalAgent(null)}
        >
          <div
            className="w-full max-w-lg rounded-[28px] bg-[#fcfaf7] border border-[#5e5146]/18 shadow-2xl p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={modalAgent.portrait}
                  alt={modalAgent.name[locale]}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover object-top shrink-0"
                />
                <div>
                  <p className="text-xs text-[#70665e]">
                    {modalAgent.firstName} · {UI_COPY.agents.includedIn[locale]}{' '}
                    {TIER_LABELS[modalAgent.packageTier]}
                  </p>
                  <h3 className="font-display text-3xl font-semibold text-[#1f1b19] leading-tight">
                    {modalAgent.name[locale]}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalAgent(null)}
                aria-label={UI_COPY.agents.close[locale]}
                className="p-2 rounded-xl hover:bg-[#efe9e0] text-[#514842] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-4 text-sm text-[#514842] leading-relaxed">
              {modalAgent.description[locale]}
            </p>

            {/* Step Diagram */}
            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl bg-[#f3ede4] p-3">
                <p className="text-[10px] text-[#70665e]">01 · Trigger</p>
                <p className="text-xs font-semibold text-[#1f1b19] mt-1">
                  {modalAgent.workflow.trigger[locale]}
                </p>
              </div>
              <div className="rounded-2xl bg-[#eee8f4] p-3">
                <p className="text-[10px] text-[#665378]">02 · {modalAgent.firstName}</p>
                <p className="text-xs font-semibold text-[#1f1b19] mt-1">
                  {modalAgent.workflow.action[locale]}
                </p>
              </div>
              <div className="rounded-2xl bg-[#f2e7d7] p-3">
                <p className="text-[10px] text-[#7d623b]">03 · {locale === 'de' ? 'Ergebnis' : 'Result'}</p>
                <p className="text-xs font-semibold text-[#1f1b19] mt-1">
                  {modalAgent.workflow.outcome[locale]}
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm text-[#3b342f]">
              {modalAgent.capabilities[locale].map((cap) => (
                <li key={cap} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#665378] shrink-0 mt-0.5" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-5 border-t border-[#5e5146]/12 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setModalAgent(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#514842] hover:bg-[#efe9e0] cursor-pointer"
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
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#1f1b19] text-[#fcfaf7] hover:bg-[#352d29] cursor-pointer whitespace-nowrap"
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
