import React, { useState } from 'react';
import {
  CreditCard,
  FileUp,
  RefreshCw,
  TrendingUp,
  Lightbulb,
  Users,
  Layers,
  Puzzle,
  Type,
  Sliders,
  X,
  CheckCircle2,
} from 'lucide-react';

const FLAGGED_TOPICS = [
  {
    id: 'topic-1',
    title: 'ATP Synthase Proton Gradient',
    source: 'Cell_Biology_Ch4_Notes.pdf',
    answerRate: '28% correct',
    rateColor: 'text-[#DC2626]',
    regenEdit: '14% regen • 22% edit',
    prompt: 'Explain the chemiosmotic gradient across the inner mitochondrial membrane and how ATP synthase couples proton flow to phosphorylation.',
  },
  {
    id: 'topic-2',
    title: 'SN1 vs SN2 Stereochemistry',
    source: 'Organic_Chem_Reactions.pdf',
    answerRate: '34% correct',
    rateColor: 'text-[#D97706]',
    regenEdit: '9% regen • 18% edit',
    prompt: 'Contrast carbocation intermediate racemization in SN1 with backside attack inversion in SN2 reactions.',
  },
  {
    id: 'topic-3',
    title: 'IS-LM Monetary Equilibrium',
    source: 'Macroeconomics_201_Week6.pdf',
    answerRate: '39% correct',
    rateColor: 'text-[#D97706]',
    regenEdit: '8% regen • 15% edit',
    prompt: 'Analyze how central bank open-market operations shift the LM curve and affect equilibrium interest rates.',
  },
];

export default function AnalyticalView({ dateRange, onNotify }) {
  const [selectedAttempt, setSelectedAttempt] = useState(3);
  const [tuningTopic, setTuningTopic] = useState(null);
  const [tunedPrompt, setTunedPrompt] = useState('');
  const [chunkTokens, setChunkTokens] = useState(1200);
  const [tunedIds, setTunedIds] = useState([]);

  const multiplier = dateRange === 'Last 7 Days' ? 0.35 : dateRange === 'Last 90 Days' ? 2.6 : 1;

  const openTuneModal = (topic) => {
    setTuningTopic(topic);
    setTunedPrompt(topic.prompt);
  };

  const handleSaveTune = (e) => {
    e.preventDefault();
    if (!tuningTopic) return;
    setTunedIds((prev) => (prev.includes(tuningTopic.id) ? prev : [...prev, tuningTopic.id]));
    onNotify?.(`Prompt tuned for "${tuningTopic.title}" (chunk size: ${chunkTokens} tokens).`);
    setTuningTopic(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-extrabold text-[#0B1C30] tracking-tight">
            Learning &amp; Product Analytics
          </h1>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4355D6]">
            Actionable Insights
          </span>
        </div>
        <p className="text-sm text-[#454654] mt-1">
          Diagnose why students improve or drop off, evaluate AI generation quality, and optimize unit costs.
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-[#E5E7EB]/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#757685]">
              AI COST / USER
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center">
              <CreditCard className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#0B1C30]">
              ${(0.14 * (dateRange === 'Last 7 Days' ? 0.92 : 1)).toFixed(2)}
            </span>
            <span className="text-xs text-[#64748B]">per active user</span>
          </div>
          <div className="text-[11px] font-medium text-[#16A34A] mt-1.5">
            ↘ -18% via smart PDF chunking
          </div>
          <div className="h-1 bg-[#E2E8F0] rounded-full mt-3 overflow-hidden">
            <div className="h-full w-3/4 bg-[#4355D6] rounded-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#E5E7EB]/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#757685]">
              AI COST / UPLOAD
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center">
              <FileUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#0B1C30]">$0.032</span>
            <span className="text-xs text-[#64748B]">avg 18-pg PDF</span>
          </div>
          <div className="text-[11px] font-medium text-[#4355D6] mt-1.5">
            $0.008 per generated quiz
          </div>
          <div className="h-1 bg-[#E2E8F0] rounded-full mt-3 overflow-hidden">
            <div className="h-full w-2/3 bg-[#4355D6] rounded-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#E5E7EB]/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#757685]">
              REGENERATION RATE
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <RefreshCw className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#0B1C30]">6.4%</span>
            <span className="text-xs text-[#64748B]">of AI outputs</span>
          </div>
          <div className="text-[11px] font-medium text-[#D97706] mt-1.5">
            ⇄ 11.2% user edit rate
          </div>
          <div className="h-1 bg-[#E2E8F0] rounded-full mt-3 overflow-hidden">
            <div className="h-full w-1/3 bg-[#D97706] rounded-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#E5E7EB]/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#757685]">
              AVG SCORE LIFT
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#0B1C30]">+25 pts</span>
            <span className="text-xs text-[#64748B]">by Attempt 3</span>
          </div>
          <div className="text-[11px] font-medium text-[#16A34A] mt-1.5">
            64% → 89% average mastery
          </div>
          <div className="h-1 bg-[#E2E8F0] rounded-full mt-3 overflow-hidden">
            <div className="h-full w-4/5 bg-[#16A34A] rounded-full" />
          </div>
        </div>
      </div>

      {/* Middle Row: Learning Effectiveness + Engagement Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Learning Effectiveness */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0B1C30]">Learning Effectiveness</h2>
                <p className="text-xs text-[#64748B]">
                  Score progression per attempt, weakest concepts, and question difficulty.
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#15803D] shrink-0">
                +25% Mastery
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { num: 1, pct: 64 },
                { num: 2, pct: 78 },
                { num: 3, pct: 89 },
              ].map((att) => {
                const active = selectedAttempt === att.num;
                return (
                  <button
                    key={att.num}
                    type="button"
                    onClick={() => setSelectedAttempt(att.num)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#4355D6] bg-[#EEF2FF]/40 ring-1 ring-[#4355D6]'
                        : 'border-[#E2E8F0] bg-[#FAFBFD] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-medium ${
                        active ? 'text-[#4355D6]' : 'text-[#64748B]'
                      }`}
                    >
                      Attempt {att.num}
                    </div>
                    <div
                      className={`text-xl font-extrabold mt-0.5 ${
                        active ? 'text-[#4355D6]' : 'text-[#0B1C30]'
                      }`}
                    >
                      {att.pct}%
                    </div>
                    <div className="h-1 bg-[#E2E8F0] rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          active ? 'bg-[#4355D6]' : 'bg-[#64748B]'
                        }`}
                        style={{ width: `${att.pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#757685]">
                  WEAKEST CONCEPTS
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B1C30]">Cellular Respiration</span>
                    <span className="font-mono font-semibold text-[#DC2626]">54%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B1C30]">Enzyme Kinetics</span>
                    <span className="font-mono font-semibold text-[#D97706]">61%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B1C30]">Thermodynamics</span>
                    <span className="font-mono font-semibold text-[#D97706]">66%</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#757685]">
                  QUESTION DIFFICULTY
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B1C30]">Easy (Recall)</span>
                    <span className="font-mono font-semibold text-[#16A34A]">88% pass</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B1C30]">Medium (Apply)</span>
                    <span className="font-mono font-semibold text-[#4355D6]">74% pass</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#0B1C30]">Hard (Synthesis)</span>
                    <span className="font-mono font-semibold text-[#DC2626]">52% pass</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E0E7FF] flex items-start gap-2.5 text-xs text-[#334155]">
            <Lightbulb className="w-4 h-4 text-[#4355D6] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#0B1C30]">Insight:</strong> Students gain +25 pts by Attempt 3, but Hard-tier questions in Cellular Respiration need guided hints.
            </span>
          </div>
        </div>

        {/* Engagement Funnel */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0B1C30]">Engagement Funnel</h2>
                <p className="text-xs text-[#64748B]">
                  Sign-up to 7-day active study habit.
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4355D6] shrink-0">
                49% Return
              </span>
            </div>

            <div className="space-y-3.5 pt-1">
              {[
                { label: '1. Sign-up', count: Math.round(4829 * multiplier), pct: 100, color: 'bg-[#4355D6]' },
                { label: '2. Upload PDF / Notes', count: Math.round(3670 * multiplier), pct: 76, color: 'bg-[#4355D6]' },
                { label: '3. Play Quiz or Mini-Game', count: Math.round(3090 * multiplier), pct: 64, color: 'bg-[#4355D6]' },
                { label: '4. Returned Within 7 Days', count: Math.round(2366 * multiplier), pct: 49, color: 'bg-[#16A34A]' },
              ].map((step) => (
                <div key={step.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B1C30]">{step.label}</span>
                    <span className="font-mono text-[#454654]">
                      {step.count.toLocaleString()} ({step.pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${step.color}`}
                      style={{ width: `${step.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E0E7FF] flex items-start gap-2.5 text-xs text-[#334155]">
            <Lightbulb className="w-4 h-4 text-[#4355D6] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#0B1C30]">Insight:</strong> Biggest drop-off is Sign-up to Upload (-24%); offer a 1-click sample lecture PDF on first login.
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Retention Cohorts + Game Mode Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Retention Cohorts */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Retention Cohorts</h2>
              <p className="text-xs text-[#64748B]">
                Weekly student return rate at Day 1, Day 7, and Day 30.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-[10px] font-bold uppercase tracking-wider text-[#757685] border-b border-[#F1F5F9]">
                    <th className="py-2 pr-3">COHORT</th>
                    <th className="py-2 px-3">USERS</th>
                    <th className="py-2 px-3">DAY 1</th>
                    <th className="py-2 px-3">DAY 7</th>
                    <th className="py-2 pl-3">DAY 30</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {[
                    { cohort: 'Oct 26', users: 412, d1: '72%', d7: '48%', d30: '34%' },
                    { cohort: 'Nov 02', users: 468, d1: '75%', d7: '51%', d30: '38%' },
                    { cohort: 'Nov 09', users: 528, d1: '78%', d7: '53%', d30: '—' },
                    { cohort: 'Nov 16', users: 494, d1: '81%', d7: '—', d30: '—' },
                  ].map((row) => (
                    <tr key={row.cohort}>
                      <td className="py-2.5 pr-3 font-semibold text-[#0B1C30]">
                        {row.cohort}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[#64748B]">{row.users}</td>
                      <td className="py-2 px-2">
                        <span className="block px-2.5 py-1 rounded bg-[#EEF2FF] text-[#4355D6] font-mono font-semibold text-center">
                          {row.d1}
                        </span>
                      </td>
                      <td className="py-2 px-2">
                        <span
                          className={`block px-2.5 py-1 rounded font-mono font-semibold text-center ${
                            row.d7 === '—'
                              ? 'text-[#94A3B8]'
                              : 'bg-[#EEF2FF]/70 text-[#4355D6]'
                          }`}
                        >
                          {row.d7}
                        </span>
                      </td>
                      <td className="py-2 pl-2">
                        <span
                          className={`block px-2.5 py-1 rounded font-mono font-semibold text-center ${
                            row.d30 === '—'
                              ? 'text-[#94A3B8]'
                              : 'bg-[#DCFCE7] text-[#15803D]'
                          }`}
                        >
                          {row.d30}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E0E7FF] flex items-start gap-2.5 text-xs text-[#334155]">
            <Lightbulb className="w-4 h-4 text-[#4355D6] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#0B1C30]">Insight:</strong> Students who join a 5v5 match in Week 1 retain 2.1x higher at Day 30 than solo quiz takers.
            </span>
          </div>
        </div>

        {/* Game Mode Comparison */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Game Mode Comparison</h2>
              <p className="text-xs text-[#64748B]">
                Effectiveness (score lift) vs. session share across Prepify modes.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  name: '5v5 Squad Arena',
                  meta: '42% of sessions • Most used',
                  lift: '+29% lift',
                  icon: Users,
                  iconBg: 'bg-[#4355D6] text-white',
                  highlight: true,
                },
                {
                  name: 'Timed Flashcards',
                  meta: '31% of sessions',
                  lift: '+24% lift',
                  icon: Layers,
                  iconBg: 'bg-[#EEF2FF] text-[#4355D6]',
                },
                {
                  name: 'Matching Concepts',
                  meta: '19% of sessions',
                  lift: '+19% lift',
                  icon: Puzzle,
                  iconBg: 'bg-[#DCFCE7] text-[#16A34A]',
                },
                {
                  name: 'Word Puzzles',
                  meta: '8% of sessions',
                  lift: '+12% lift',
                  icon: Type,
                  iconBg: 'bg-[#FEF3C7] text-[#D97706]',
                },
              ].map((mode) => {
                const Icon = mode.icon;
                return (
                  <div
                    key={mode.name}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                      mode.highlight
                        ? 'border-[#C7D2FE] bg-[#F8FAFF]'
                        : 'border-[#F1F5F9] bg-[#FAFBFD]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${mode.iconBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#0B1C30]">{mode.name}</div>
                        <div className="text-[11px] text-[#64748B]">{mode.meta}</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold font-mono text-[#16A34A]">
                      {mode.lift}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E0E7FF] flex items-start gap-2.5 text-xs text-[#334155]">
            <Lightbulb className="w-4 h-4 text-[#4355D6] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#0B1C30]">Insight:</strong> 5v5 Squad Arena leads both usage (42%) and score lift (+29%); surface quick-join invites on the dashboard.
            </span>
          </div>
        </div>
      </div>

      {/* AI Content Quality — Low Answer-Rate Questions */}
      <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0B1C30]">
              AI Content Quality — Low Answer-Rate Questions
            </h2>
            <p className="text-xs text-[#64748B]">
              AI-generated items with high skip/wrong rates or frequent student edits.
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEE2E2] text-[#DC2626] shrink-0">
            3 Flagged Items
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-wider text-[#757685] border-b border-[#F1F5F9]">
                <th className="py-2.5 pr-3">SOURCE TOPIC</th>
                <th className="py-2.5 px-3">ANSWER RATE</th>
                <th className="py-2.5 px-3">REGEN / EDIT</th>
                <th className="py-2.5 pl-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {FLAGGED_TOPICS.map((topic) => {
                const isTuned = tunedIds.includes(topic.id);
                return (
                  <tr key={topic.id}>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#0B1C30]">{topic.title}</div>
                      <div className="text-[11px] text-[#64748B]">{topic.source}</div>
                    </td>
                    <td className={`py-3 px-3 font-mono font-semibold ${topic.rateColor}`}>
                      {topic.answerRate}
                    </td>
                    <td className="py-3 px-3 text-[#64748B]">{topic.regenEdit}</td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => openTuneModal(topic)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          isTuned
                            ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                            : 'border-[#E2E8F0] text-[#4355D6] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        {isTuned ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Tuned
                          </>
                        ) : (
                          'Tune Prompt'
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E0E7FF] flex items-start gap-2.5 text-xs text-[#334155]">
          <Lightbulb className="w-4 h-4 text-[#4355D6] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#0B1C30]">Insight:</strong> Most regenerations occur on 30+ page PDFs; tightening chunk size to 1,200 tokens reduces low-rate questions by 40%.
          </span>
        </div>
      </div>

      {/* Tune Prompt Modal */}
      {tuningTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <form
            onSubmit={handleSaveTune}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0B1C30]">
                    Tune AI Generation Prompt
                  </h3>
                  <p className="text-xs text-[#64748B]">{tuningTopic.title}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTuningTopic(null)}
                className="text-[#94A3B8] hover:text-[#0B1C30] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                System Prompt Guidance
              </label>
              <textarea
                rows={4}
                value={tunedPrompt}
                onChange={(e) => setTunedPrompt(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#E2E8F0] text-xs text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                PDF Chunk Size (tokens): <span className="font-mono text-[#4355D6]">{chunkTokens}</span>
              </label>
              <input
                type="range"
                min={600}
                max={2400}
                step={200}
                value={chunkTokens}
                onChange={(e) => setChunkTokens(Number(e.target.value))}
                className="w-full accent-[#4355D6]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setTuningTopic(null)}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0B1C30] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold cursor-pointer"
              >
                Apply Prompt Tuning
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
