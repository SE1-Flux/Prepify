import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  BarChart3,
  FileText,
  Trophy,
  Settings,
  GraduationCap,
  Bell,
  Search,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import UserManagementView from '../components/admin/UserManagementView';
import AnalyticalView from '../components/admin/AnalyticalView';
import ReportsView from '../components/admin/ReportsView';
import RewardingView from '../components/admin/RewardingView';
import {
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  resetAdminUserPassword,
  fetchAdminAuditLogs,
  logAdminAudit,
  fetchAdminRewards,
  saveAdminRewardRules,
  createAdminBadge,
  updateAdminBadge,
  createAdminRewardItem,
  adjustAdminUserXp,
  revokeAdminUserBadge,
} from '../services/api';

const NAV_ITEMS = [
  { id: 'user', label: 'User', title: 'User Management', icon: Users },
  { id: 'analytical', label: 'Analytical', title: 'Analytical', icon: BarChart3 },
  { id: 'reports', label: 'Reports', title: 'Reports', icon: FileText },
  { id: 'rewarding', label: 'Rewarding', title: 'Rewarding System', icon: Trophy },
  { id: 'settings', label: 'System Settings', title: 'System Settings', icon: Settings },
];

export default function AdminDashboard({ currentUser, onSignOut }) {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('user');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Data state
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [rewardConfig, setRewardConfig] = useState({
    pointsRules: {
      correctAnswerXp: 10,
      completedQuizXp: 50,
      gameWinXp: 120,
      streakBonusXp: 75,
    },
    streakSettings: {
      daysBeforeBonus: 7,
      onBrokenStreak: '24h Grace Period (1x/mo)',
      notifyBeforeMidnight: true,
    },
    badges: [],
    rewardsCatalog: [],
    flaggedAdjustments: [],
  });

  // System Settings local state
  const [sysSettings, setSysSettings] = useState({
    institutionName: 'Prepify Higher Ed',
    enforceEduEmail: true,
    enable5v5Multiplayer: true,
    aiChunkTokens: 1200,
    maintenanceMode: false,
  });

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.__prepifyToastTimer);
    window.__prepifyToastTimer = window.setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    Promise.all([
      fetchAdminUsers(),
      fetchAdminAuditLogs(),
      fetchAdminRewards(),
    ])
      .then(([uRes, lRes, rRes]) => {
        if (uRes?.success && uRes.users) setUsers(uRes.users);
        if (lRes?.success && lRes.logs) setAuditLogs(lRes.logs);
        if (rRes?.success && rRes.config) setRewardConfig(rRes.config);
      })
      .catch((err) => {
        console.error('Failed to load admin data:', err);
      });
  }, []);

  const refreshLogs = async () => {
    const res = await fetchAdminAuditLogs().catch(() => null);
    if (res?.success && res.logs) setAuditLogs(res.logs);
  };

  const handleCreateUser = async (form) => {
    const res = await createAdminUser(form);
    if (res?.success && res.user) {
      setUsers((prev) => [res.user, ...prev]);
      notify(`Created account for ${res.user.name}.`);
      refreshLogs();
    }
  };

  const handleUpdateUser = async (id, updates) => {
    const res = await updateAdminUser(id, updates);
    if (res?.success && res.user) {
      setUsers((prev) => prev.map((u) => (u.id === id ? res.user : u)));
      notify(`Updated ${res.user.name}.`);
      refreshLogs();
      return res.user;
    }
    return null;
  };

  const handleDeleteUser = async (id) => {
    const res = await deleteAdminUser(id);
    if (res?.success) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      notify('User account deleted.');
      refreshLogs();
    }
  };

  const handleResetPassword = async (user) => {
    const res = await resetAdminUserPassword(user.id);
    if (res?.success) {
      notify(res.message);
      refreshLogs();
    }
  };

  const handleLogAction = async (entry) => {
    const res = await logAdminAudit(entry);
    if (res?.success && res.logs) {
      setAuditLogs(res.logs);
    }
  };

  const handleSaveRules = async (rules) => {
    const res = await saveAdminRewardRules(rules);
    if (res?.success && res.config) {
      setRewardConfig(res.config);
      notify('Rewarding System rules saved.');
      refreshLogs();
    }
  };

  const handleCreateBadge = async (badge) => {
    const res = await createAdminBadge(badge);
    if (res?.success && res.config) {
      setRewardConfig(res.config);
      notify(`Created badge "${badge.name}".`);
      refreshLogs();
    }
  };

  const handleToggleBadge = async (id, enabled) => {
    const res = await updateAdminBadge(id, { enabled });
    if (res?.success && res.config) {
      setRewardConfig(res.config);
      notify(`Badge ${enabled ? 'enabled' : 'disabled'}.`);
      refreshLogs();
    }
  };

  const handleCreateReward = async (reward) => {
    const res = await createAdminRewardItem(reward);
    if (res?.success && res.config) {
      setRewardConfig(res.config);
      notify(`Added "${reward.name}" to Rewards Catalog.`);
      refreshLogs();
    }
  };

  const handleAdjustXp = async (payload) => {
    const res = await adjustAdminUserXp(payload);
    if (res?.success) {
      if (res.config) setRewardConfig(res.config);
      if (res.user) {
        setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
      }
      notify(`Adjusted XP (${payload.deltaXp >= 0 ? '+' : ''}${payload.deltaXp}).`);
      refreshLogs();
    }
  };

  const handleRevokeBadge = async (item) => {
    const res = await revokeAdminUserBadge({
      userId: item.userId,
      userName: item.userName,
    });
    if (res?.success && res.config) {
      setRewardConfig(res.config);
      notify(`Revoked flagged badge for ${item.userName}.`);
      refreshLogs();
    }
  };

  const currentNavMeta = NAV_ITEMS.find((n) => n.id === activeNav) || NAV_ITEMS[0];
  const adminProfile = currentUser || {
    name: 'Alex Rivera',
    fieldOfStudy: 'BS Biology',
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] text-[#0B1C30] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Left Sidebar (256px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[256px] bg-white border-r border-[#E5E7EB]/70 shadow-[0px_1px_4px_rgba(0,0,0,0.04)] flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-6 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#4355D6] text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base text-[#0B1C30] leading-none tracking-[-0.4px]">
                  Prepify
                </div>
                <div className="font-semibold text-[10px] text-[#273ABD] tracking-[0.55px] uppercase mt-1 leading-tight">
                  HIGHER ED
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1 text-[#64748B]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Section Label */}
          <div className="px-6 pt-6 pb-2 text-[11px] font-semibold tracking-[0.55px] uppercase text-[#757685]">
            ADMINISTRATION
          </div>

          {/* Nav Links */}
          <nav className="px-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setShowAddUser(false);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-lg text-sm transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#4355D6] text-[#DCDEFF] font-medium shadow-sm'
                      : 'text-[#454654] hover:bg-[#F8FAFC] hover:text-[#0B1C30]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile Card */}
        <div className="p-4">
          <div className="p-3.5 rounded-2xl bg-[#F4F6FF] border border-[#E0E7FF]/70 space-y-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-[#4355D6] text-white flex items-center justify-center font-bold text-xs">
                  {adminProfile.name
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n) => n[0].toUpperCase())
                    .join('')}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#16A34A] border-2 border-white" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0B1C30] truncate">
                  {adminProfile.name}
                </div>
                <div className="text-[11px] text-[#64748B] truncate">
                  {adminProfile.fieldOfStudy || 'BS Biology'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1">
              <button
                type="button"
                onClick={() => setActiveNav('settings')}
                className="font-semibold text-[#4355D6] hover:underline cursor-pointer"
              >
                Profile &amp; Account
              </button>
              <button
                type="button"
                onClick={() => {
                  onSignOut?.();
                  navigate('/');
                }}
                className="font-medium text-[#64748B] hover:text-[#DC2626] cursor-pointer"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 lg:pl-[256px] flex flex-col min-w-0">
        {/* Top Header (64px) */}
        <header className="sticky top-0 z-30 h-16 bg-[#F8F9FF]/85 backdrop-blur-md border-b border-[#E5E7EB]/60 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#454654] hover:bg-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-[13px]">
              <Link to="/" className="text-[#454654] hover:text-[#4355D6]">
                Prepify
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
              <span className="text-[#454654]">Admin</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
              <span className="font-semibold text-[#0B1C30]">
                {currentNavMeta.title}
              </span>
              {activeNav === 'user' && showAddUser && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                  <span className="font-semibold text-[#0B1C30]">Add User</span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {activeNav === 'user' && !showAddUser && (
              <div className="hidden md:flex relative w-72">
                <Search className="w-3.5 h-3.5 text-[#757685] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users by name, email, or ID..."
                  className="w-full h-8 pl-9 pr-3 rounded-lg bg-white border border-[#E5E7EB]/80 text-xs text-[#0B1C30] placeholder-[#757685] shadow-sm focus:outline-none focus:border-[#4355D6]"
                />
              </div>
            )}

            {activeNav === 'analytical' && (
              <div className="relative">
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="h-8 pl-3 pr-7 rounded-lg bg-white border border-[#E2E8F0] text-xs font-medium text-[#0B1C30] appearance-none cursor-pointer focus:outline-none focus:border-[#4355D6]"
                >
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                  <option>Last 90 Days</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="w-9 h-9 rounded-lg hover:bg-white flex items-center justify-center text-[#454654] relative cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-[#BA1A1A] absolute top-2 right-2" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-[#E5E7EB] shadow-xl p-3 space-y-2 z-50">
                  <div className="text-xs font-bold text-[#0B1C30] pb-1 border-b border-[#F1F5F9]">
                    Admin Notifications
                  </div>
                  <div className="text-xs text-[#454654] p-2 rounded-lg bg-[#FEF2F2]">
                    <span className="font-semibold text-[#DC2626]">Anti-Cheat:</span>{' '}
                    Jordan Vance flagged for +4,200 XP in 4 mins.
                  </div>
                  <div className="text-xs text-[#454654] p-2 rounded-lg bg-[#F8FAFF]">
                    <span className="font-semibold text-[#4355D6]">AI Quality:</span>{' '}
                    3 low answer-rate topics need prompt tuning.
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {activeNav === 'user' && (
            <UserManagementView
              users={users}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onCreateUser={handleCreateUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              onResetPassword={handleResetPassword}
              showAddUser={showAddUser}
              setShowAddUser={setShowAddUser}
            />
          )}

          {activeNav === 'analytical' && (
            <AnalyticalView dateRange={dateRange} onNotify={notify} />
          )}

          {activeNav === 'reports' && (
            <ReportsView
              auditLogs={auditLogs}
              onLogAction={handleLogAction}
              onNotify={notify}
            />
          )}

          {activeNav === 'rewarding' && (
            <RewardingView
              config={rewardConfig}
              onSaveRules={handleSaveRules}
              onCreateBadge={handleCreateBadge}
              onToggleBadge={handleToggleBadge}
              onCreateReward={handleCreateReward}
              onAdjustXp={handleAdjustXp}
              onRevokeBadge={handleRevokeBadge}
              onNotify={notify}
            />
          )}

          {activeNav === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl font-extrabold text-[#0B1C30] tracking-tight">
                    System Settings
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#15803D]">
                    Configured
                  </span>
                </div>
                <p className="text-sm text-[#454654] mt-1">
                  Manage institution identity, AI synthesis limits, and multiplayer permissions.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB]/80 shadow-sm space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                    Institution Workspace Name
                  </label>
                  <input
                    type="text"
                    value={sysSettings.institutionName}
                    onChange={(e) =>
                      setSysSettings({ ...sysSettings, institutionName: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                    Default PDF Chunk Size (Tokens)
                  </label>
                  <input
                    type="number"
                    value={sysSettings.aiChunkTokens}
                    onChange={(e) =>
                      setSysSettings({
                        ...sysSettings,
                        aiChunkTokens: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] font-mono text-sm text-[#0B1C30]"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sysSettings.enforceEduEmail}
                      onChange={(e) =>
                        setSysSettings({
                          ...sysSettings,
                          enforceEduEmail: e.target.checked,
                        })
                      }
                      className="w-4 h-4 rounded text-[#4355D6]"
                    />
                    <span className="text-xs font-medium text-[#0B1C30]">
                      Require verified university email for new student sign-ups
                    </span>
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sysSettings.enable5v5Multiplayer}
                      onChange={(e) =>
                        setSysSettings({
                          ...sysSettings,
                          enable5v5Multiplayer: e.target.checked,
                        })
                      }
                      className="w-4 h-4 rounded text-[#4355D6]"
                    />
                    <span className="text-xs font-medium text-[#0B1C30]">
                      Enable 5v5 Squad Arena &amp; Free-for-All multiplayer modes
                    </span>
                  </label>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] flex justify-end">
                  <button
                    type="button"
                    onClick={() => notify('System settings saved.')}
                    className="px-4 py-2 rounded-lg bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Save System Settings
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B1C30] text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
