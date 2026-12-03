import React, { useMemo, useState } from 'react';
import {
  Users,
  Zap,
  UserPlus,
  Ban,
  Search,
  ChevronDown,
  Eye,
  Pencil,
  KeyRound,
  Trash2,
  CheckCircle2,
  X,
  ArrowLeft,
  FileText,
  Award,
  Flame,
  Save,
  TrendingUp,
  Clock,
  Flag,
} from 'lucide-react';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('') || 'U';
}

const ROLE_STYLES = {
  Student: 'bg-[#EEF2FF] text-[#4F46E5]',
  Admin: 'bg-[#4355D6] text-white',
  Guest: 'bg-[#F1F5F9] text-[#475569]',
};

const STATUS_STYLES = {
  Active: { bg: 'bg-[#DCFCE7] text-[#15803D]', dot: 'bg-[#16A34A]' },
  Pending: { bg: 'bg-[#FEF3C7] text-[#B45309]', dot: 'bg-[#D97706]' },
  Suspended: { bg: 'bg-[#FEE2E2] text-[#B91C1C]', dot: 'bg-[#DC2626]' },
};

export default function UserManagementView({
  users,
  searchQuery,
  setSearchQuery,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onResetPassword,
  showAddUser,
  setShowAddUser,
}) {
  const [activeTab, setActiveTab] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All Dates');
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 7;

  // Detail drawer & Modals
  const [drawerUser, setDrawerUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [disableUser, setDisableUser] = useState(null);
  const [disableReason, setDisableReason] = useState('Academic integrity / policy review');
  const [showCreateConfirm, setShowCreateConfirm] = useState(false);

  // Add user form state
  const [newUserForm, setNewUserForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    role: 'Student',
    status: 'Active',
    passwordSetup: 'Send email invitation link',
    sendWelcome: true,
  });

  // Edit role form state
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    role: 'Student',
    status: 'Active',
    department: '',
  });

  const counts = useMemo(() => {
    const baseTotal = 4822 + users.length;
    const students = users.filter((u) => u.role === 'Student').length;
    const guests = users.filter((u) => u.role === 'Guest').length;
    const admins = users.filter((u) => u.role === 'Admin').length;
    const suspended = users.filter((u) => u.status === 'Suspended').length;
    return {
      all: baseTotal,
      students: 4464 + students,
      guests: 341 + guests,
      admins: 17 + admins,
      suspended: 11 + suspended,
      activeThisWeek: 1846,
      newSignups: 184,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (activeTab === 'Students' && u.role !== 'Student') return false;
      if (activeTab === 'Guests' && u.role !== 'Guest') return false;
      if (activeTab === 'Admins' && u.role !== 'Admin') return false;
      if (activeTab === 'Suspended' && u.status !== 'Suspended') return false;

      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [users, activeTab, roleFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedUsers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedUsers.map((u) => u.id));
    }
  };

  const openEditModal = (user) => {
    setEditUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      department: user.department || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editUser) return;
    const updated = await onUpdateUser(editUser.id, editForm);
    if (drawerUser && drawerUser.id === editUser.id && updated) {
      setDrawerUser(updated);
    }
    setEditUser(null);
  };

  const handleConfirmDisable = async () => {
    if (!disableUser) return;
    const nextStatus = disableUser.status === 'Suspended' ? 'Active' : 'Suspended';
    const updated = await onUpdateUser(disableUser.id, {
      status: nextStatus,
      suspendReason: nextStatus === 'Suspended' ? disableReason : '',
    });
    if (drawerUser && drawerUser.id === disableUser.id && updated) {
      setDrawerUser(updated);
    }
    setDisableUser(null);
  };

  const handleConfirmCreateUser = async () => {
    await onCreateUser(newUserForm);
    setShowCreateConfirm(false);
    setShowAddUser(false);
    setNewUserForm({
      firstName: '',
      lastName: '',
      email: '',
      department: '',
      role: 'Student',
      status: 'Active',
      passwordSetup: 'Send email invitation link',
      sendWelcome: true,
    });
  };

  // --- Sub-view: Add New User (1979:24069) ---
  if (showAddUser) {
    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => setShowAddUser(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4355D6] hover:underline mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to User Management
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-[#0B1C30] tracking-tight">
                Add New User
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4355D6]">
                Account Provisioning
              </span>
            </div>
            <p className="text-sm text-[#454654] mt-1">
              Create a new Prepify account, assign role permissions, and send an onboarding invite link.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setShowCreateConfirm(true);
          }}
          className="bg-white rounded-2xl border border-[#E5E7EB]/80 shadow-sm max-w-4xl divide-y divide-[#F1F5F9]"
        >
          {/* Account Details */}
          <div className="p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Account Details</h2>
              <p className="text-xs text-[#64748B]">
                Identity and university email used for sign-in and quiz tracking.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  value={newUserForm.firstName}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, firstName: e.target.value })
                  }
                  placeholder="e.g., Camille"
                  className="w-full h-10 px-3.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Last Name
                </label>
                <input
                  type="text"
                  required
                  value={newUserForm.lastName}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, lastName: e.target.value })
                  }
                  placeholder="e.g., Santos"
                  className="w-full h-10 px-3.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, email: e.target.value })
                  }
                  placeholder="c.santos@prepify.edu"
                  className="w-full h-10 px-3.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Department / Program
                </label>
                <input
                  type="text"
                  value={newUserForm.department}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, department: e.target.value })
                  }
                  placeholder="e.g., BS Computer Science"
                  className="w-full h-10 px-3.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
            </div>
          </div>

          {/* Role & Access Control */}
          <div className="p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Role & Access Control</h2>
              <p className="text-xs text-[#64748B]">
                Determines permissions for document uploads, AI study guides, and 5v5 multiplayer.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  role: 'Student',
                  desc: 'Full access to upload PDFs, generate quizzes, and join 5v5 matches.',
                },
                {
                  role: 'Guest',
                  desc: 'Limited preview access to sample study guides and demo quizzes.',
                },
                {
                  role: 'Admin',
                  desc: 'Manage users, review flagged accounts, and configure platform settings.',
                },
              ].map((item) => {
                const selected = newUserForm.role === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => setNewUserForm({ ...newUserForm, role: item.role })}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      selected
                        ? 'border-[#4355D6] bg-[#EEF2FF]/40 ring-1 ring-[#4355D6]'
                        : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-sm text-[#0B1C30]">{item.role}</span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          selected ? 'border-[#4355D6] bg-[#4355D6]' : 'border-[#CBD5E1]'
                        }`}
                      >
                        {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Initial Status
                </label>
                <select
                  value={newUserForm.status}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, status: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option value="Active">Active (Immediate Sign-in)</option>
                  <option value="Pending">Pending (Email Verification)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1C30] mb-1.5">
                  Password Setup
                </label>
                <select
                  value={newUserForm.passwordSetup}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, passwordSetup: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#0B1C30] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option>Send email invitation link</option>
                  <option>Generate temporary password</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notifications & Actions */}
          <div className="p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30] mb-2">Notifications</h2>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newUserForm.sendWelcome}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, sendWelcome: e.target.checked })
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#4355D6] focus:ring-[#4355D6]"
                />
                <div>
                  <div className="text-xs font-semibold text-[#0B1C30]">
                    Send welcome email with quick-start guide
                  </div>
                  <div className="text-xs text-[#64748B]">
                    Includes instructions for uploading lecture PDFs and joining 5v5 study matches.
                  </div>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setShowAddUser(false)}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0B1C30] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Create User
              </button>
            </div>
          </div>
        </form>

        {/* Create User Confirmation Modal (1979:25104) */}
        {showCreateConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
            <div className="bg-white border border-[#E5E7EB] rounded-[12px] max-w-[448px] w-full p-6 shadow-xl space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold text-[#111827] leading-tight">
                    Create this user account?
                  </h3>
                  <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                    Please verify the details below before provisioning access to Prepify.
                  </p>
                </div>
              </div>

              <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-[8px] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280]">Full Name</span>
                  <span className="font-semibold text-[#111827]">
                    {newUserForm.firstName} {newUserForm.lastName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280]">Email</span>
                  <span className="font-mono font-medium text-[#111827]">
                    {newUserForm.email}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280]">Role &amp; Status</span>
                  <span className="font-semibold text-[#4F46E5]">
                    {newUserForm.role} • {newUserForm.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreateConfirm(false)}
                  className="px-4 py-2 rounded-[8px] border border-[#E5E7EB] text-[13px] font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer"
                >
                  Go Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCreateUser}
                  className="px-4 py-2 rounded-[8px] bg-[#3446DB] hover:bg-[#2A39C2] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Yes, Create User
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-[#0B1C30] tracking-tight">
              User Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4355D6]">
              Directory Active
            </span>
          </div>
          <p className="text-sm text-[#454654] mt-1">
            Manage student, guest, and admin accounts, monitor study activity, and review uploaded materials.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddUser(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer self-start"
        >
          <UserPlus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-[#E5E7EB]/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#757685]">
              TOTAL USERS
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center">
              <Users className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#0B1C30]">
              {counts.all.toLocaleString()}
            </span>
            <span className="text-xs text-[#64748B]">registered</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-[#16A34A] mt-1.5">
            <TrendingUp className="w-3 h-3" />
            +12.4% vs. last month
          </div>
          <div className="h-1 bg-[#E2E8F0] rounded-full mt-3 overflow-hidden">
            <div className="h-full w-3/4 bg-[#4355D6] rounded-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#E5E7EB]/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#757685]">
              ACTIVE THIS WEEK
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
              <Zap className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#0B1C30]">
              {counts.activeThisWeek.toLocaleString()}
            </span>
            <span className="text-xs text-[#64748B]">active</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-[#16A34A] mt-1.5">
            <CheckCircle2 className="w-3 h-3" />
            98.4% quiz completion
          </div>
          <div className="h-1 bg-[#E2E8F0] rounded-full mt-3 overflow-hidden">
            <div className="h-full w-2/3 bg-[#16A34A] rounded-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#E5E7EB]/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#757685]">
              NEW SIGN-UPS
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center">
              <UserPlus className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#0B1C30]">
              {counts.newSignups}
            </span>
            <span className="text-xs text-[#64748B]">this week</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-[#4355D6] mt-1.5">
            <Clock className="w-3 h-3" />
            +28 in the last 24h
          </div>
          <div className="h-1 bg-[#E2E8F0] rounded-full mt-3 overflow-hidden">
            <div className="h-full w-1/2 bg-[#4355D6] rounded-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#E5E7EB]/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#757685]">
              SUSPENDED
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
              <Ban className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#0B1C30]">
              {counts.suspended}
            </span>
            <span className="text-xs text-[#64748B]">accounts</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-[#DC2626] mt-1.5">
            <Flag className="w-3 h-3" />
            3 require admin review
          </div>
          <div className="h-1 bg-[#E2E8F0] rounded-full mt-3 overflow-hidden">
            <div className="h-full w-1/4 bg-[#DC2626] rounded-full" />
          </div>
        </div>
      </div>

      {/* Main Content Area: Table + Optional Right Detail Drawer */}
      <div className="flex flex-col xl:flex-row gap-5 items-start">
        <div className="flex-1 w-full bg-white rounded-2xl border border-[#E5E7EB]/80 shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="px-5 pt-4 pb-3 border-b border-[#F1F5F9] flex flex-wrap items-center gap-2">
            {[
              { id: 'All', label: 'All Users', count: counts.all.toLocaleString(), badgeClass: 'bg-[#EEF2FF] text-[#4355D6]' },
              { id: 'Students', label: 'Students', count: counts.students.toLocaleString() },
              { id: 'Guests', label: 'Guests', count: counts.guests },
              { id: 'Admins', label: 'Admins', count: counts.admins },
              { id: 'Suspended', label: 'Suspended', count: counts.suspended, badgeClass: 'bg-[#FEE2E2] text-[#DC2626]' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EEF2FF]/60 text-[#4355D6] border border-[#C7D2FE]'
                      : 'text-[#454654] hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                      tab.badgeClass || 'bg-slate-100 text-[#64748B]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Filter Controls */}
          <div className="p-4 border-b border-[#F1F5F9] flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[#757685] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search users by name or email..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0B1C30] placeholder-[#757685] focus:outline-none focus:border-[#4355D6]"
              />
            </div>

            <div className="relative">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-9 pl-3 pr-8 rounded-lg border border-[#E2E8F0] bg-white text-xs font-medium text-[#0B1C30] appearance-none cursor-pointer focus:outline-none focus:border-[#4355D6]"
              >
                <option value="All">Role: All</option>
                <option value="Student">Role: Student</option>
                <option value="Guest">Role: Guest</option>
                <option value="Admin">Role: Admin</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 pl-3 pr-8 rounded-lg border border-[#E2E8F0] bg-white text-xs font-medium text-[#0B1C30] appearance-none cursor-pointer focus:outline-none focus:border-[#4355D6]"
              >
                <option value="All">Status: All</option>
                <option value="Active">Status: Active</option>
                <option value="Pending">Status: Pending</option>
                <option value="Suspended">Status: Suspended</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="h-9 pl-3 pr-8 rounded-lg border border-[#E2E8F0] bg-white text-xs font-medium text-[#0B1C30] appearance-none cursor-pointer focus:outline-none focus:border-[#4355D6]"
              >
                <option>Sign-up: All Dates</option>
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#757685] bg-[#FAFBFD]">
                  <th className="py-3 pl-5 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={
                        paginatedUsers.length > 0 &&
                        selectedIds.length === paginatedUsers.length
                      }
                      onChange={toggleSelectAll}
                      className="w-3.5 h-3.5 rounded border-[#CBD5E1] text-[#4355D6] cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-3">USER</th>
                  <th className="py-3 px-3">ROLE</th>
                  <th className="py-3 px-3">STATUS</th>
                  <th className="py-3 px-3">{drawerUser ? 'JOINED' : 'SIGN-UP DATE'}</th>
                  <th className="py-3 px-3">{drawerUser ? 'ACTIVITY' : 'LAST ACTIVE'}</th>
                  <th className="py-3 pr-5 pl-3 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs">
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#64748B]">
                      No users match the selected filters.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user) => {
                    const isSelected = selectedIds.includes(user.id) || drawerUser?.id === user.id;
                    const st = STATUS_STYLES[user.status] || STATUS_STYLES.Active;
                    return (
                      <tr
                        key={user.id}
                        onClick={() => setDrawerUser(user)}
                        className={`transition-colors cursor-pointer ${
                          drawerUser?.id === user.id
                            ? 'bg-[#EEF2FF]/40'
                            : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <td
                          className="py-3.5 pl-5 pr-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelect(user.id);
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="w-3.5 h-3.5 rounded border-[#CBD5E1] text-[#4355D6] cursor-pointer"
                          />
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                                user.role === 'Admin'
                                  ? 'bg-[#4355D6] text-white'
                                  : 'bg-[#EEF2FF] text-[#4355D6]'
                              }`}
                            >
                              {getInitials(user.name)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-[#0B1C30] truncate">
                                {user.name}
                              </div>
                              <div className="text-[11px] text-[#757685] truncate">
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              ROLE_STYLES[user.role] || ROLE_STYLES.Student
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.bg}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                            {user.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-[#454654]">
                          {user.signUpDate}
                        </td>
                        <td className="py-3.5 px-3 text-[11px] text-[#64748B]">
                          {user.lastActive}
                        </td>
                        <td
                          className="py-3.5 pr-5 pl-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5 text-[#64748B]">
                            <button
                              type="button"
                              title="View User Details"
                              onClick={() => setDrawerUser(user)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-[#4355D6] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Edit Role"
                              onClick={() => openEditModal(user)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-[#4355D6] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title={
                                user.status === 'Suspended'
                                  ? 'Reactivate Account'
                                  : 'Disable Account'
                              }
                              onClick={() => setDisableUser(user)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-[#DC2626] cursor-pointer"
                            >
                              {user.status === 'Suspended' ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                              ) : (
                                <Ban className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              title="Reset Password"
                              onClick={() => onResetPassword(user)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-[#4355D6] cursor-pointer"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Delete User"
                              onClick={() => {
                                onDeleteUser(user.id);
                                if (drawerUser?.id === user.id) setDrawerUser(null);
                              }}
                              className="p-1.5 rounded-lg hover:bg-red-50 hover:text-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-5 py-3.5 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Showing {paginatedUsers.length} of {filteredUsers.length} entries
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-lg font-semibold cursor-pointer ${
                    currentPage === page
                      ? 'bg-[#4355D6] text-white'
                      : 'border border-[#E2E8F0] text-[#454654] hover:bg-slate-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* User Detail Side Panel (Admin - User - Actions 1979:24349) */}
        {drawerUser && (
          <div className="w-full xl:w-[340px] shrink-0 bg-white rounded-2xl border border-[#E5E7EB]/80 shadow-sm p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#4355D6] text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {getInitials(drawerUser.name)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-[#0B1C30] truncate">
                    {drawerUser.name}
                  </h3>
                  <p className="text-[11px] text-[#64748B] truncate">{drawerUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerUser(null)}
                className="p-1 text-[#94A3B8] hover:text-[#0B1C30] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] pb-4 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-full font-semibold ${
                    ROLE_STYLES[drawerUser.role] || ROLE_STYLES.Student
                  }`}
                >
                  {drawerUser.role}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
                    (STATUS_STYLES[drawerUser.status] || STATUS_STYLES.Active).bg
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      (STATUS_STYLES[drawerUser.status] || STATUS_STYLES.Active).dot
                    }`}
                  />
                  {drawerUser.status}
                </span>
              </div>
              <span className="text-[#64748B]">Joined {drawerUser.signUpDate}</span>
            </div>

            {/* Points & Streak */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9]">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#64748B] mb-1">
                  <Award className="w-3.5 h-3.5 text-[#4355D6]" />
                  POINTS
                </div>
                <div className="text-sm font-extrabold font-mono text-[#0B1C30]">
                  {(drawerUser.points || 0).toLocaleString()} XP
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9]">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#64748B] mb-1">
                  <Flame className="w-3.5 h-3.5 text-[#D97706]" />
                  STREAK
                </div>
                <div className="text-sm font-extrabold font-mono text-[#0B1C30]">
                  {drawerUser.streak || 0} Days
                </div>
              </div>
            </div>

            {/* Uploaded Files */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  UPLOADED FILES
                </span>
                <span className="text-[10px] text-[#94A3B8]">
                  {drawerUser.uploadedFiles?.length || 0} files
                </span>
              </div>
              <div className="space-y-1.5">
                {(drawerUser.uploadedFiles || []).length === 0 ? (
                  <div className="text-xs text-[#94A3B8] py-2">No uploaded files yet.</div>
                ) : (
                  drawerUser.uploadedFiles.map((file, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#F1F5F9] flex items-start gap-2.5"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#4355D6] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#0B1C30] truncate">
                          {file.name}
                        </div>
                        <div className="text-[10px] text-[#64748B]">
                          {file.size} • {file.concepts} concepts
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quiz Attempts */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  QUIZ ATTEMPTS
                </span>
                <span className="text-[10px] text-[#94A3B8]">
                  {drawerUser.quizAttempts?.length || 0} recent
                </span>
              </div>
              <div className="space-y-1.5">
                {(drawerUser.quizAttempts || []).map((q, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#F1F5F9] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0B1C30] truncate">
                        {q.title}
                      </div>
                      <div className="text-[10px] text-[#64748B]">{q.meta}</div>
                    </div>
                    <span className="text-xs font-bold font-mono text-[#16A34A] shrink-0">
                      {q.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Game Scores */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  GAME SCORES
                </span>
                <span className="text-[10px] text-[#94A3B8]">Best Runs</span>
              </div>
              <div className="space-y-1.5">
                {(drawerUser.gameScores || []).length === 0 ? (
                  <div className="text-xs text-[#94A3B8] py-1">No game runs yet.</div>
                ) : (
                  drawerUser.gameScores.map((g, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#F1F5F9] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#0B1C30] truncate">
                          {g.title}
                        </div>
                        <div className="text-[10px] text-[#64748B]">{g.meta}</div>
                      </div>
                      <span className="text-xs font-bold font-mono text-[#4355D6] shrink-0">
                        {g.score}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-[#F1F5F9] grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onResetPassword(drawerUser)}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0B1C30] hover:bg-slate-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Reset Password
              </button>
              <button
                type="button"
                onClick={() => openEditModal(drawerUser)}
                className="px-3 py-2 rounded-lg bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Role
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Role Modal (1979:25182) */}
      {editUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white border border-[#E5E7EB] rounded-[12px] max-w-[512px] w-full p-6 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#4355D6] text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {getInitials(editForm.name)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#111827]">Edit Role</h3>
                  <p className="text-xs text-[#6B7280]">
                    Update account details and account role.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditUser(null)}
                className="text-[#9CA3AF] hover:text-[#111827] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#111827] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#111827] focus:outline-none focus:border-[#4355D6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Role
                </label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#111827] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option value="Student">Student</option>
                  <option value="Guest">Guest</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Account Status
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#111827] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Department / Program
              </label>
              <input
                type="text"
                value={editForm.department}
                onChange={(e) =>
                  setEditForm({ ...editForm, department: e.target.value })
                }
                placeholder="BS Biology • Year 3"
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm text-[#111827] focus:outline-none focus:border-[#4355D6]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setEditUser(null)}
                className="px-4 py-2 rounded-[8px] border border-[#E5E7EB] text-xs font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-[8px] bg-[#3446DB] hover:bg-[#2A39C2] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Disable / Reactivate Account Modal (1979:25138) */}
      {disableUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] max-w-[448px] w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  disableUser.status === 'Suspended'
                    ? 'bg-[#DCFCE7] text-[#16A34A]'
                    : 'bg-[#FEE2E2] text-[#DC2626]'
                }`}
              >
                {disableUser.status === 'Suspended' ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Ban className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-[18px] font-semibold text-[#111827] leading-tight">
                  {disableUser.status === 'Suspended'
                    ? 'Reactivate this user account?'
                    : 'Disable this user account?'}
                </h3>
                <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                  {disableUser.status === 'Suspended'
                    ? 'The user will regain access to upload notes, play quizzes, and join 5v5 matches.'
                    : 'The user will be signed out immediately and unable to upload notes, play quizzes, or join 5v5 matches until reactivated.'}
                </p>
              </div>
            </div>

            <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-[8px] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">User</span>
                <span className="font-semibold text-[#111827]">{disableUser.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">Email</span>
                <span className="font-mono font-medium text-[#111827]">
                  {disableUser.email}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">Role</span>
                <span className="font-semibold text-[#4F46E5]">{disableUser.role}</span>
              </div>
            </div>

            {disableUser.status !== 'Suspended' && (
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Reason (Optional)
                </label>
                <select
                  value={disableReason}
                  onChange={(e) => setDisableReason(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-xs text-[#111827] bg-white focus:outline-none focus:border-[#4355D6]"
                >
                  <option>Academic integrity / policy review</option>
                  <option>Suspicious XP / anti-cheat flag</option>
                  <option>User requested temporary deactivation</option>
                  <option>Administrative hold</option>
                </select>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDisableUser(null)}
                className="px-4 py-2 rounded-[8px] border border-[#E5E7EB] text-[13px] font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDisable}
                className={`px-4 py-2 rounded-[8px] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  disableUser.status === 'Suspended'
                    ? 'bg-[#16A34A] hover:bg-[#15803D]'
                    : 'bg-[#DC2626] hover:bg-[#B91C1C]'
                }`}
              >
                <Ban className="w-3.5 h-3.5" />
                {disableUser.status === 'Suspended' ? 'Reactivate User' : 'Disable User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
