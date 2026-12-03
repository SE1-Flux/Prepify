import React, { useEffect, useState } from 'react';
import {
  Star,
  Flame,
  Save,
  Plus,
  Pencil,
  Award,
  Trophy,
  Zap,
  GraduationCap,
  Medal,
  Palette,
  Sparkles,
  Gem,
  Shield,
  Snowflake,
  ArrowLeft,
  Check,
  X,
} from 'lucide-react';

const BADGE_ICONS = [
  { id: 'medal', icon: Medal },
  { id: 'flame', icon: Flame },
  { id: 'award', icon: Award },
  { id: 'trophy', icon: Trophy },
  { id: 'zap', icon: Zap },
  { id: 'cap', icon: GraduationCap },
];

const REWARD_ICONS = [
  { id: 'award', icon: Award },
  { id: 'palette', icon: Palette },
  { id: 'sparkles', icon: Sparkles },
  { id: 'gem', icon: Gem },
  { id: 'shield', icon: Shield },
  { id: 'snowflake', icon: Snowflake },
];

export default function RewardingView({
  config,
  onSaveRules,
  onCreateBadge,
  onToggleBadge,
  onCreateReward,
  onAdjustXp,
  onRevokeBadge,
  onNotify,
}) {
  const [subView, setSubView] = useState('main'); // 'main' | 'create-badge' | 'add-reward'
  const [pointsRules, setPointsRules] = useState(config.pointsRules);
  const [streakSettings, setStreakSettings] = useState(config.streakSettings);
  const [leaderboardTab, setLeaderboardTab] = useState('Global');
  const [boardReset, setBoardReset] = useState(false);

  // Adjust XP Modal
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [deltaXp, setDeltaXp] = useState(-500);
  const [adjustReason, setAdjustReason] = useState('Anti-cheat point correction');

  // Create Badge form (1979:27525)
  const [badgeForm, setBadgeForm] = useState({
    name: 'Quiz Marathon',
    category: 'Milestone',
    description: 'Complete 10 quizzes in a single week with at least 80% accuracy',
    trigger: 'Quizzes Completed',
    threshold: 10,
    bonusXp: 250,
    icon: 'medal',
    enabled: true,
  });

  // Add Reward form (1979:27839)
  const [rewardForm, setRewardForm] = useState({
    name: 'Summa Cum Laude Title',
    type: 'Profile Title',
    description: 'Exclusive gold-accented profile title displayed on leaderboards and 5v5 lobbies',
    costXp: 5000,
    stockPolicy: 'Unlimited',
    maxClaims: '',
    icon: 'award',
    active: true,
  });

  useEffect(() => {
    setPointsRules(config.pointsRules);
    setStreakSettings(config.streakSettings);
  }, [config]);

  const handleBadgeSubmit = async (e) => {
    e.preventDefault();
    await onCreateBadge(badgeForm);
    setSubView('main');
  };

  const handleRewardSubmit = async (e) => {
    e.preventDefault();
    await onCreateReward(rewardForm);
    setSubView('main');
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!adjustTarget) return;
    await onAdjustXp({
      userId: adjustTarget.userId,
      deltaXp: Number(deltaXp),
      reason: adjustReason,
    });
    setAdjustTarget(null);
  };

  const leaderboardEntries = boardReset
    ? []
    : leaderboardTab === 'Weekly'
      ? [
          { rank: '#1', name: 'Maya Lin', meta: 'BS Psychology • 15-day streak', xp: '3,420 XP' },
          { rank: '#2', name: 'Alex Rivera', meta: 'BS Biology • 12-day streak', xp: '3,110 XP' },
          { rank: '#3', name: "Liam O'Connor", meta: 'BS Economics • 8-day streak', xp: '2,650 XP' },
        ]
      : leaderboardTab === 'Team vs. Team (5v5)'
        ? [
            { rank: '#1', name: 'Bio Squad Alpha', meta: '5 members • 14 wins', xp: '28,400 XP' },
            { rank: '#2', name: 'Chem Catalysts', meta: '5 members • 11 wins', xp: '23,950 XP' },
            { rank: '#3', name: 'Econ Mavericks', meta: '5 members • 9 wins', xp: '19,120 XP' },
          ]
        : [
            { rank: '#1', name: 'Alex Rivera', meta: 'BS Biology • 12-day streak', xp: '14,850 XP' },
            { rank: '#2', name: 'Maya Lin', meta: 'BS Psychology • 15-day streak', xp: '11,210 XP' },
            { rank: '#3', name: "Liam O'Connor", meta: 'BS Economics • 8-day streak', xp: '9,740 XP' },
          ];

  // --- Sub-view: Create New Badge (1979:27525) ---
  if (subView === 'create-badge') {
    const PreviewIcon =
      BADGE_ICONS.find((b) => b.id === badgeForm.icon)?.icon || Medal;
    return (
      <div className="space-y-6">
        <div>
          <button
            type="button"
            onClick={() => setSubView('main')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4355D6] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Rewarding
          </button>
          <h1 className="text-2xl font-extrabold text-[#0B1C30] tracking-tight">
            Create New Badge
          </h1>
          <p className="text-sm text-[#454654] mt-1">
            Define unlock criteria, bonus XP, icon, and availability for student achievements.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <form
            onSubmit={handleBadgeSubmit}
            className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#E5E7EB]/80 shadow-sm space-y-5"
          >
            <div className="pb-3 border-b border-[#F1F5F9]">
              <h2 className="text-base font-bold text-[#0B1C30]">
                Badge Details &amp; Unlock Rule
              </h2>
              <p className="text-xs text-[#64748B]">
                Configure how students earn this badge and its XP reward.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Badge Name
                </label>
                <input
                  type="text"
                  required
                  value={badgeForm.name}
                  onChange={(e) => setBadgeForm({ ...badgeForm, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Category
                </label>
                <select
                  value={badgeForm.category}
                  onChange={(e) => setBadgeForm({ ...badgeForm, category: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option>Milestone</option>
                  <option>Streak</option>
                  <option>Mastery</option>
                  <option>Seasonal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                Unlock Description
              </label>
              <input
                type="text"
                required
                value={badgeForm.description}
                onChange={(e) =>
                  setBadgeForm({ ...badgeForm, description: e.target.value })
                }
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Unlock Trigger
                </label>
                <select
                  value={badgeForm.trigger}
                  onChange={(e) => setBadgeForm({ ...badgeForm, trigger: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-xs text-[#0B1C30] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option>Quizzes Completed</option>
                  <option>Consecutive Study Days</option>
                  <option>5v5 Squad Wins</option>
                  <option>Perfect Quiz Score</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Target Threshold
                </label>
                <input
                  type="number"
                  min={1}
                  value={badgeForm.threshold}
                  onChange={(e) =>
                    setBadgeForm({ ...badgeForm, threshold: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] font-mono text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Bonus Reward (XP)
                </label>
                <input
                  type="number"
                  min={0}
                  value={badgeForm.bonusXp}
                  onChange={(e) =>
                    setBadgeForm({ ...badgeForm, bonusXp: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] font-mono text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Badge Icon
                </label>
                <div className="flex items-center gap-2">
                  {BADGE_ICONS.map((item) => {
                    const Icon = item.icon;
                    const active = badgeForm.icon === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setBadgeForm({ ...badgeForm, icon: item.id })}
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer transition-all ${
                          active
                            ? 'bg-[#4355D6] border-[#4355D6] text-white'
                            : 'bg-white border-[#E2E8F0] text-[#454654] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Initial Status
                </label>
                <label className="h-10 px-3 rounded-lg border border-[#E2E8F0] flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={badgeForm.enabled}
                    onChange={(e) =>
                      setBadgeForm({ ...badgeForm, enabled: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-[#4355D6]"
                  />
                  <span className="text-xs font-medium text-[#0B1C30]">
                    Enable immediately for all students
                  </span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setSubView('main')}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0B1C30] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Badge
              </button>
            </div>
          </form>

          {/* Live Preview */}
          <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#0B1C30]">Live Preview</h3>
              <p className="text-xs text-[#64748B]">
                How this badge appears in admin &amp; student views.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#757685]">
                ADMIN LIST ROW
              </div>
              <div className="p-3 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center shrink-0">
                    <PreviewIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1C30] truncate">
                      {badgeForm.name || 'Untitled Badge'}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {badgeForm.description}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                    badgeForm.enabled
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {badgeForm.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#757685]">
                RULE SUMMARY
              </div>
              <div className="rounded-xl border border-[#F1F5F9] divide-y divide-[#F1F5F9] text-xs">
                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-[#64748B]">Category</span>
                  <span className="font-semibold text-[#0B1C30]">{badgeForm.category}</span>
                </div>
                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-[#64748B]">Trigger</span>
                  <span className="font-semibold text-[#0B1C30]">
                    {badgeForm.trigger} ({badgeForm.threshold})
                  </span>
                </div>
                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-[#64748B]">Bonus XP</span>
                  <span className="font-mono font-bold text-[#4355D6]">
                    +{badgeForm.bonusXp} XP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Sub-view: Add New Reward (1979:27839) ---
  if (subView === 'add-reward') {
    const PreviewIcon =
      REWARD_ICONS.find((r) => r.id === rewardForm.icon)?.icon || Award;
    return (
      <div className="space-y-6">
        <div>
          <button
            type="button"
            onClick={() => setSubView('main')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4355D6] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Rewarding
          </button>
          <h1 className="text-2xl font-extrabold text-[#0B1C30] tracking-tight">
            Add New Reward
          </h1>
          <p className="text-sm text-[#454654] mt-1">
            Create a claimable profile title, avatar frame, or UI theme for the student rewards catalog.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <form
            onSubmit={handleRewardSubmit}
            className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#E5E7EB]/80 shadow-sm space-y-5"
          >
            <div className="pb-3 border-b border-[#F1F5F9]">
              <h2 className="text-base font-bold text-[#0B1C30]">
                Reward Details &amp; Pricing
              </h2>
              <p className="text-xs text-[#64748B]">
                Configure the reward item, XP cost, and claim limits.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Reward Name
                </label>
                <input
                  type="text"
                  required
                  value={rewardForm.name}
                  onChange={(e) => setRewardForm({ ...rewardForm, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Reward Type
                </label>
                <select
                  value={rewardForm.type}
                  onChange={(e) => setRewardForm({ ...rewardForm, type: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option>Profile Title</option>
                  <option>Avatar Cosmetic</option>
                  <option>UI Theme</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                Catalog Description
              </label>
              <input
                type="text"
                required
                value={rewardForm.description}
                onChange={(e) =>
                  setRewardForm({ ...rewardForm, description: e.target.value })
                }
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Redemption Cost (XP)
                </label>
                <input
                  type="number"
                  min={100}
                  step={50}
                  value={rewardForm.costXp}
                  onChange={(e) =>
                    setRewardForm({ ...rewardForm, costXp: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] font-mono text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Stock Policy
                </label>
                <select
                  value={rewardForm.stockPolicy}
                  onChange={(e) =>
                    setRewardForm({ ...rewardForm, stockPolicy: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option>Unlimited</option>
                  <option>Limited Edition</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Max Claims (Optional)
                </label>
                <input
                  type="text"
                  value={rewardForm.maxClaims}
                  onChange={(e) =>
                    setRewardForm({ ...rewardForm, maxClaims: e.target.value })
                  }
                  placeholder="No cap"
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Catalog Icon
                </label>
                <div className="flex items-center gap-2">
                  {REWARD_ICONS.map((item) => {
                    const Icon = item.icon;
                    const active = rewardForm.icon === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRewardForm({ ...rewardForm, icon: item.id })}
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer transition-all ${
                          active
                            ? 'bg-[#4355D6] border-[#4355D6] text-white'
                            : 'bg-white border-[#E2E8F0] text-[#454654] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Catalog Visibility
                </label>
                <label className="h-10 px-3 rounded-lg border border-[#E2E8F0] flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rewardForm.active}
                    onChange={(e) =>
                      setRewardForm({ ...rewardForm, active: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-[#4355D6]"
                  />
                  <span className="text-xs font-medium text-[#0B1C30]">
                    Available for students to claim now
                  </span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setSubView('main')}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0B1C30] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Reward
              </button>
            </div>
          </form>

          {/* Live Preview */}
          <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#0B1C30]">Live Preview</h3>
              <p className="text-xs text-[#64748B]">
                How this item appears in the Rewards Catalog.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#757685]">
                CATALOG LIST ROW
              </div>
              <div className="p-3 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center shrink-0">
                    <PreviewIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1C30] truncate">
                      {rewardForm.name || 'Untitled Reward'}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {rewardForm.type} • 0 claimed
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#4355D6] shrink-0">
                  {Number(rewardForm.costXp || 0).toLocaleString()} XP
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#757685]">
                CATALOG SUMMARY
              </div>
              <div className="rounded-xl border border-[#F1F5F9] divide-y divide-[#F1F5F9] text-xs">
                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-[#64748B]">Type</span>
                  <span className="font-semibold text-[#0B1C30]">{rewardForm.type}</span>
                </div>
                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-[#64748B]">Stock Policy</span>
                  <span className="font-semibold text-[#0B1C30]">
                    {rewardForm.stockPolicy}
                  </span>
                </div>
                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-[#64748B]">Visibility</span>
                  <span
                    className={`font-semibold ${
                      rewardForm.active ? 'text-[#16A34A]' : 'text-[#64748B]'
                    }`}
                  >
                    {rewardForm.active ? 'Active' : 'Hidden'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Main Rewarding System View (1979:26227) ---
  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-[#0B1C30] tracking-tight">
              Rewarding System
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3C7] text-[#B45309]">
              Season 4 Active
            </span>
          </div>
          <p className="text-sm text-[#454654] mt-1">
            Configure XP point rules, streak mechanics, badges, leaderboards, and monitor anti-cheat anomalies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSaveRules({ pointsRules, streakSettings })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold shadow-sm cursor-pointer self-start"
        >
          <Save className="w-4 h-4" />
          Save Rules
        </button>
      </div>

      {/* Row 1: Points Rules + Streak Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Points Rules</h2>
              <p className="text-xs text-[#64748B]">
                XP awarded for quizzes, mini-game wins, and study streaks.
              </p>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center">
              <Star className="w-4 h-4" />
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { key: 'correctAnswerXp', label: 'Correct Answer (XP)' },
              { key: 'completedQuizXp', label: 'Completed Quiz (XP)' },
              { key: 'gameWinXp', label: 'Game / 5v5 Win (XP)' },
              { key: 'streakBonusXp', label: 'Streak Bonus (XP)' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] font-semibold text-[#0B1C30] mb-1">
                  {field.label}
                </label>
                <input
                  type="number"
                  min={0}
                  value={pointsRules[field.key]}
                  onChange={(e) =>
                    setPointsRules({
                      ...pointsRules,
                      [field.key]: Number(e.target.value),
                    })
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-xs font-semibold text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Streak Settings</h2>
              <p className="text-xs text-[#64748B]">
                Bonus threshold and recovery behavior when a streak breaks.
              </p>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#0B1C30] mb-1">
                Days Before Bonus
              </label>
              <input
                type="number"
                min={1}
                value={streakSettings.daysBeforeBonus}
                onChange={(e) =>
                  setStreakSettings({
                    ...streakSettings,
                    daysBeforeBonus: Number(e.target.value),
                  })
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-xs font-semibold text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#0B1C30] mb-1">
                On Broken Streak
              </label>
              <select
                value={streakSettings.onBrokenStreak}
                onChange={(e) =>
                  setStreakSettings({
                    ...streakSettings,
                    onBrokenStreak: e.target.value,
                  })
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
              >
                <option>24h Grace Period (1x/mo)</option>
                <option>Freeze Token (500 XP)</option>
                <option>Reset to Day 0</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={streakSettings.notifyBeforeMidnight}
              onChange={(e) =>
                setStreakSettings({
                  ...streakSettings,
                  notifyBeforeMidnight: e.target.checked,
                })
              }
              className="w-4 h-4 rounded text-[#4355D6]"
            />
            <span className="text-xs text-[#454654]">
              Notify students 4 hours before midnight if daily goal is incomplete
            </span>
          </label>
        </div>
      </div>

      {/* Row 2: Badges & Achievements + Rewards Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Badges & Achievements */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">
                Badges &amp; Achievements
              </h2>
              <p className="text-xs text-[#64748B]">
                Create, edit, or disable unlockable badges.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubView('create-badge')}
              className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#EEF2FF] text-xs font-semibold text-[#4355D6] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Badge
            </button>
          </div>

          <div className="space-y-2.5">
            {config.badges.map((badge) => (
              <div
                key={badge.id}
                className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center shrink-0">
                    {badge.icon === 'flame' ? (
                      <Flame className="w-4 h-4 text-[#D97706]" />
                    ) : (
                      <Award className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1C30] truncate">
                      {badge.name}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {badge.description}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSubView('create-badge')}
                    className="p-1 text-[#64748B] hover:text-[#4355D6] cursor-pointer"
                    title="Edit Badge"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleBadge(badge.id, !badge.enabled)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                      badge.enabled
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {badge.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rewards Catalog */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Rewards Catalog</h2>
              <p className="text-xs text-[#64748B]">
                Claimable profile titles, avatar frames, and study themes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubView('add-reward')}
              className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#EEF2FF] text-xs font-semibold text-[#4355D6] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Reward
            </button>
          </div>

          <div className="space-y-2.5">
            {config.rewardsCatalog.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0B1C30] truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    {item.type} • {item.claimedCount} claimed
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#4355D6] shrink-0">
                  {Number(item.costXp).toLocaleString()} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Leaderboards + Anti-Cheat & Manual Adjustments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Leaderboards */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Leaderboards</h2>
              <p className="text-xs text-[#64748B]">
                Top performers across Global, Weekly, and 5v5 rankings.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setBoardReset(!boardReset);
                onNotify?.(
                  boardReset ? 'Leaderboard restored.' : 'Season leaderboard reset.'
                );
              }}
              className="px-3 py-1.5 rounded-lg border border-[#FECACA] text-[#DC2626] hover:bg-[#FEE2E2]/50 text-xs font-semibold cursor-pointer shrink-0"
            >
              {boardReset ? 'Restore Board' : 'Reset Board'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {['Global', 'Weekly', 'Team vs. Team (5v5)'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setLeaderboardTab(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  leaderboardTab === tab
                    ? 'bg-[#EEF2FF] text-[#4355D6]'
                    : 'text-[#64748B] hover:bg-slate-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {leaderboardEntries.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B] bg-[#FAFBFD] rounded-xl">
                Leaderboard has been reset for the new season.
              </div>
            ) : (
              leaderboardEntries.map((entry) => (
                <div
                  key={entry.rank + entry.name}
                  className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[#4355D6] w-6">
                      {entry.rank}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#0B1C30]">
                        {entry.name}
                      </div>
                      <div className="text-[11px] text-[#64748B]">{entry.meta}</div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0B1C30]">
                    {entry.xp}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Anti-Cheat & Manual Adjustments */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">
                Anti-Cheat &amp; Manual Adjustments
              </h2>
              <p className="text-xs text-[#64748B]">
                Flagged suspicious point spikes, manual XP edits, and badge revokes.
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEE2E2] text-[#DC2626] shrink-0">
              {config.flaggedAdjustments.filter((f) => f.isFlagged).length || 2} Flagged
            </span>
          </div>

          <div className="space-y-3">
            {config.flaggedAdjustments.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  item.isFlagged
                    ? 'bg-[#FEF2F2]/60 border-[#FECACA]'
                    : 'bg-[#FAFBFD] border-[#F1F5F9]'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-[#0B1C30]">
                    {item.userName} • {item.summary}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      item.isFlagged ? 'text-[#DC2626]' : 'text-[#64748B]'
                    }`}
                  >
                    {item.detail}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setAdjustTarget(item);
                      setDeltaXp(-500);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:bg-slate-50 text-xs font-semibold text-[#0B1C30] cursor-pointer"
                  >
                    Adjust XP
                  </button>
                  <button
                    type="button"
                    onClick={() => onRevokeBadge(item)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      item.isFlagged
                        ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                        : 'bg-white border border-[#E2E8F0] hover:bg-slate-50 text-[#0B1C30]'
                    }`}
                  >
                    Revoke Badge
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Adjust XP Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <form
            onSubmit={handleAdjustSubmit}
            className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0B1C30]">
                  Manual XP Adjustment
                </h3>
                <p className="text-xs text-[#64748B]">
                  Adjust XP balance for {adjustTarget.userName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="text-[#94A3B8] hover:text-[#0B1C30] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1C30] mb-1">
                XP Delta (use negative to deduct)
              </label>
              <input
                type="number"
                value={deltaXp}
                onChange={(e) => setDeltaXp(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] font-mono text-sm text-[#0B1C30]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1C30] mb-1">
                Audit Reason
              </label>
              <input
                type="text"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-xs text-[#0B1C30]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0B1C30] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#4355D6] text-white text-xs font-semibold cursor-pointer"
              >
                Apply XP Adjustment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
