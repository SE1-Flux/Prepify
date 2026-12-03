import express from 'express';
import { User } from '../models/User.js';
import { getMongoStatus } from '../config/db.js';

const router = express.Router();

// Initial seed data matching the Admin Side Panel design
let adminUsers = [
  {
    id: 'usr-1',
    name: 'Alex Rivera',
    email: 'alex.rivera@prepify.edu',
    role: 'Student',
    status: 'Active',
    department: 'BS Biology • Year 3',
    signUpDate: 'Sep 04, 2026',
    lastActive: '12 mins ago',
    points: 14850,
    streak: 12,
    uploadedFiles: [
      { name: 'Cell_Biology_Ch4_Notes.pdf', size: '2.4 MB', concepts: 18 },
      { name: 'Organic_Chem_Reactions.pdf', size: '1.8 MB', concepts: 24 },
      { name: 'Midterm_Study_Guide.txt', size: '420 KB', concepts: 11 },
    ],
    quizAttempts: [
      { title: 'Cellular Respiration Quiz', meta: '18/20 • Nov 23', score: '92%' },
      { title: 'Mitosis & Meiosis Practice', meta: '17/20 • Nov 21', score: '85%' },
      { title: 'Enzyme Kinetics Drill', meta: '14/18 • Nov 18', score: '78%' },
    ],
    gameScores: [
      { title: 'Concept Match Blitz', meta: '1m 14s • Top 5%', score: '2,450 pts' },
      { title: '5v5 Squad Arena', meta: 'Win • 5-player match', score: '3,120 pts' },
    ],
  },
  {
    id: 'usr-2',
    name: 'Marcus Chen',
    email: 'm.chen@prepify.edu',
    role: 'Student',
    status: 'Pending',
    department: 'BS Computer Science',
    signUpDate: 'Nov 20, 2026',
    lastActive: 'Yesterday',
    points: 3420,
    streak: 4,
    uploadedFiles: [
      { name: 'Data_Structures_Trees.pdf', size: '1.2 MB', concepts: 15 },
    ],
    quizAttempts: [
      { title: 'Binary Search Trees Quiz', meta: '16/20 • Nov 20', score: '80%' },
    ],
    gameScores: [
      { title: 'Timed Flashcards', meta: '2m 05s • Top 18%', score: '1,420 pts' },
    ],
  },
  {
    id: 'usr-3',
    name: 'Priya Patel',
    email: 'priya.patel@prepify.edu',
    role: 'Admin',
    status: 'Active',
    department: 'Academic Technology',
    signUpDate: 'Aug 18, 2026',
    lastActive: '5 mins ago',
    points: 9840,
    streak: 21,
    uploadedFiles: [
      { name: 'Platform_Onboarding_Guide.pdf', size: '3.1 MB', concepts: 22 },
    ],
    quizAttempts: [
      { title: 'Faculty Demo Assessment', meta: '20/20 • Nov 22', score: '100%' },
    ],
    gameScores: [
      { title: '5v5 Squad Arena', meta: 'Win • 5-player match', score: '2,980 pts' },
    ],
  },
  {
    id: 'usr-4',
    name: 'Jordan Vance',
    email: 'j.vance@prepify.edu',
    role: 'Student',
    status: 'Suspended',
    department: 'BS Economics',
    signUpDate: 'Oct 12, 2026',
    lastActive: '4 days ago',
    points: 8900,
    streak: 0,
    suspendReason: 'Academic integrity / policy review',
    uploadedFiles: [
      { name: 'Macroeconomics_Week6.pdf', size: '2.1 MB', concepts: 19 },
    ],
    quizAttempts: [
      { title: 'IS-LM Equilibrium Quiz', meta: '20/20 • Nov 19', score: '100%' },
    ],
    gameScores: [
      { title: 'Concept Match Blitz', meta: 'Flagged anomaly', score: '4,200 pts' },
    ],
  },
  {
    id: 'usr-5',
    name: 'Guest Visitor #409',
    email: 'guest.409@prepify.edu',
    role: 'Guest',
    status: 'Active',
    department: 'Preview Access',
    signUpDate: 'Nov 23, 2026',
    lastActive: '18 mins ago',
    points: 450,
    streak: 1,
    uploadedFiles: [],
    quizAttempts: [
      { title: 'Sample Biology Demo', meta: '8/10 • Nov 23', score: '80%' },
    ],
    gameScores: [],
  },
  {
    id: 'usr-6',
    name: "Liam O'Connor",
    email: 'l.oconnor@prepify.edu',
    role: 'Student',
    status: 'Active',
    department: 'BS Economics',
    signUpDate: 'Nov 02, 2026',
    lastActive: '3 hours ago',
    points: 9740,
    streak: 8,
    uploadedFiles: [
      { name: 'Econometrics_Notes.pdf', size: '1.6 MB', concepts: 14 },
    ],
    quizAttempts: [
      { title: 'Regression Models Quiz', meta: '17/20 • Nov 22', score: '85%' },
    ],
    gameScores: [
      { title: '5v5 Squad Arena', meta: 'Win • 5-player match', score: '2,760 pts' },
    ],
  },
  {
    id: 'usr-7',
    name: 'Maya Lin',
    email: 'm.lin@prepify.edu',
    role: 'Student',
    status: 'Active',
    department: 'BS Psychology',
    signUpDate: 'Oct 29, 2026',
    lastActive: '30 mins ago',
    points: 11210,
    streak: 15,
    uploadedFiles: [
      { name: 'Cognitive_Neuroscience.pdf', size: '2.9 MB', concepts: 26 },
    ],
    quizAttempts: [
      { title: 'Memory & Cognition Quiz', meta: '19/20 • Nov 23', score: '95%' },
    ],
    gameScores: [
      { title: 'Matching Concepts', meta: '1m 08s • Top 3%', score: '2,890 pts' },
    ],
  },
];

let auditLogs = [
  {
    id: 'log-1',
    actor: 'Rainier Cruz (Admin)',
    action: 'Created Student account',
    target: 'c.santos@prepify.edu',
    timestamp: 'Nov 24, 2026 • 04:12',
    status: 'Success',
  },
  {
    id: 'log-2',
    actor: 'Priya Patel (Admin)',
    action: 'Suspended user account',
    target: 'j.vance@prepify.edu',
    timestamp: 'Nov 23, 2026 • 18:45',
    status: 'Flagged',
  },
  {
    id: 'log-3',
    actor: 'System (PDF Parser)',
    action: 'PDF extraction failed (corrupt)',
    target: 'Scan_Lecture_12.pdf',
    timestamp: 'Nov 23, 2026 • 14:20',
    status: 'Error',
  },
  {
    id: 'log-4',
    actor: 'Rainier Cruz (Admin)',
    action: 'Exported 30-day usage CSV',
    target: 'prepify_usage_nov.csv',
    timestamp: 'Nov 22, 2026 • 09:05',
    status: 'Success',
  },
];

let rewardConfig = {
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
  badges: [
    {
      id: 'bdg-1',
      name: '7-Day Streak',
      description: 'Complete 7 consecutive study days • 1,240 earned',
      category: 'Streak',
      trigger: 'Consecutive Study Days',
      threshold: 7,
      bonusXp: 150,
      icon: 'flame',
      enabled: true,
    },
    {
      id: 'bdg-2',
      name: 'Perfect Score',
      description: 'Score 100% on any 20-item quiz • 890 earned',
      category: 'Mastery',
      trigger: 'Perfect Quiz Score',
      threshold: 100,
      bonusXp: 200,
      icon: 'award',
      enabled: true,
    },
    {
      id: 'bdg-3',
      name: 'Midnight Crammer',
      description: 'Finish 3 quizzes after 12:00 AM • Seasonal',
      category: 'Seasonal',
      trigger: 'Late Night Quizzes',
      threshold: 3,
      bonusXp: 100,
      icon: 'medal',
      enabled: false,
    },
  ],
  rewardsCatalog: [
    {
      id: 'rew-1',
      name: "Dean's List Title",
      type: 'Profile Title',
      description: 'Prestigious academic title displayed on leaderboards',
      costXp: 2500,
      claimedCount: 642,
      stockPolicy: 'Unlimited',
      maxClaims: '',
      icon: 'award',
      active: true,
    },
    {
      id: 'rew-2',
      name: 'Cobalt Scholar Avatar Frame',
      type: 'Avatar Cosmetic',
      description: 'Animated cobalt ring for your study profile avatar',
      costXp: 4000,
      claimedCount: 418,
      stockPolicy: 'Unlimited',
      maxClaims: '',
      icon: 'palette',
      active: true,
    },
    {
      id: 'rew-3',
      name: 'Midnight Library Theme',
      type: 'UI Theme',
      description: 'Dark-mode study workspace inspired by classic libraries',
      costXp: 6500,
      claimedCount: 289,
      stockPolicy: 'Unlimited',
      maxClaims: '',
      icon: 'sparkles',
      active: true,
    },
  ],
  flaggedAdjustments: [
    {
      id: 'flg-1',
      userId: 'usr-4',
      userName: 'Jordan Vance',
      summary: '+4,200 XP in 4 mins',
      detail: 'Flagged: Rapid quiz submissions (<3s per item)',
      isFlagged: true,
      points: 8900,
    },
    {
      id: 'flg-2',
      userId: 'usr-1',
      userName: 'Alex Rivera',
      summary: '14,850 XP',
      detail: '12-Day Streak • 5 badges earned',
      isFlagged: false,
      points: 14850,
    },
  ],
};

function appendAudit(actor, action, target, status = 'Success') {
  const now = new Date();
  const formatted = now.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }) + ' • ' + now.toTimeString().slice(0, 5);

  auditLogs.unshift({
    id: 'log-' + Date.now(),
    actor: actor || 'Admin',
    action,
    target,
    timestamp: formatted,
    status,
  });
}

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    let usersList = [...adminUsers];
    if (getMongoStatus()) {
      const dbUsers = await User.find().sort({ createdAt: -1 }).lean();
      if (dbUsers.length > 0) {
        const existingEmails = new Set(usersList.map(u => u.email.toLowerCase()));
        dbUsers.forEach(u => {
          if (!existingEmails.has(u.email.toLowerCase())) {
            usersList.push({
              id: String(u._id),
              name: u.name,
              email: u.email,
              role: u.role || 'Student',
              status: u.status || 'Active',
              department: u.fieldOfStudy || u.educationLevel || 'General Studies',
              signUpDate: new Date(u.createdAt || Date.now()).toLocaleDateString('en-US', {
                month: 'short',
                day: '2-digit',
                year: 'numeric',
              }),
              lastActive: 'Recently',
              points: u.points || 0,
              streak: u.streak || 0,
              uploadedFiles: [],
              quizAttempts: [],
              gameScores: [],
            });
          }
        });
      }
    }
    res.json({ success: true, users: usersList });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/admin/users
router.post('/users', async (req, res) => {
  try {
    const { firstName, lastName, email, department, role, status } = req.body;
    if (!firstName || !lastName || !email) {
      return res.status(400).json({ success: false, message: 'First name, last name, and email are required.' });
    }
    const fullName = `${firstName.trim()} ${lastName.trim()}`;
    const newUser = {
      id: 'usr-' + Date.now(),
      name: fullName,
      email: email.trim().toLowerCase(),
      role: role || 'Student',
      status: status || 'Active',
      department: department || 'General Studies',
      signUpDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      lastActive: 'Just now',
      points: 0,
      streak: 0,
      uploadedFiles: [],
      quizAttempts: [],
      gameScores: [],
    };
    adminUsers.unshift(newUser);

    if (getMongoStatus()) {
      await User.findOneAndUpdate(
        { email: newUser.email },
        {
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          status: newUser.status,
          fieldOfStudy: newUser.department,
          onboardingCompleted: true,
        },
        { upsert: true, new: true }
      );
    }

    appendAudit('Admin', `Created ${newUser.role} account`, newUser.email, 'Success');
    res.status(201).json({ success: true, user: newUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/admin/users/:id
router.patch('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, status, department, suspendReason } = req.body;
    const idx = adminUsers.findIndex(u => u.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    const prevStatus = adminUsers[idx].status;
    adminUsers[idx] = {
      ...adminUsers[idx],
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(role !== undefined && { role }),
      ...(status !== undefined && { status }),
      ...(department !== undefined && { department }),
      ...(suspendReason !== undefined && { suspendReason }),
    };

    if (status && status !== prevStatus) {
      appendAudit(
        'Admin',
        status === 'Suspended' ? 'Suspended user account' : `Updated account status to ${status}`,
        adminUsers[idx].email,
        status === 'Suspended' ? 'Flagged' : 'Success'
      );
    } else if (role) {
      appendAudit('Admin', `Updated user role to ${role}`, adminUsers[idx].email, 'Success');
    }

    res.json({ success: true, user: adminUsers[idx] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const target = adminUsers.find(u => u.id === id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    adminUsers = adminUsers.filter(u => u.id !== id);
    appendAudit('Admin', 'Deleted user account', target.email, 'Flagged');
    res.json({ success: true, message: 'User deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/admin/users/:id/reset-password
router.post('/users/:id/reset-password', (req, res) => {
  const { id } = req.params;
  const target = adminUsers.find(u => u.id === id);
  if (!target) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  appendAudit('Admin', 'Sent password reset link', target.email, 'Success');
  res.json({ success: true, message: `Password reset email sent to ${target.email}.` });
});

// GET /api/admin/audit-logs
router.get('/audit-logs', (req, res) => {
  res.json({ success: true, logs: auditLogs });
});

// POST /api/admin/audit-logs
router.post('/audit-logs', (req, res) => {
  const { actor, action, target, status } = req.body;
  appendAudit(actor, action, target, status);
  res.status(201).json({ success: true, logs: auditLogs });
});

// GET /api/admin/rewards
router.get('/rewards', (req, res) => {
  res.json({ success: true, config: rewardConfig });
});

// PUT /api/admin/rewards/rules
router.put('/rewards/rules', (req, res) => {
  const { pointsRules, streakSettings } = req.body;
  if (pointsRules) rewardConfig.pointsRules = { ...rewardConfig.pointsRules, ...pointsRules };
  if (streakSettings) rewardConfig.streakSettings = { ...rewardConfig.streakSettings, ...streakSettings };
  appendAudit('Admin', 'Updated Rewarding System rules', 'Season 4 Config', 'Success');
  res.json({ success: true, config: rewardConfig });
});

// POST /api/admin/rewards/badges
router.post('/rewards/badges', (req, res) => {
  const { name, description, category, trigger, threshold, bonusXp, icon, enabled } = req.body;
  const newBadge = {
    id: 'bdg-' + Date.now(),
    name,
    description: description || `${trigger} (${threshold})`,
    category: category || 'Milestone',
    trigger: trigger || 'Quizzes Completed',
    threshold: Number(threshold) || 10,
    bonusXp: Number(bonusXp) || 250,
    icon: icon || 'medal',
    enabled: enabled !== undefined ? enabled : true,
  };
  rewardConfig.badges.unshift(newBadge);
  appendAudit('Admin', 'Created new badge', newBadge.name, 'Success');
  res.status(201).json({ success: true, badge: newBadge, config: rewardConfig });
});

// PATCH /api/admin/rewards/badges/:id
router.patch('/rewards/badges/:id', (req, res) => {
  const { id } = req.params;
  const idx = rewardConfig.badges.findIndex(b => b.id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Badge not found.' });
  rewardConfig.badges[idx] = { ...rewardConfig.badges[idx], ...req.body };
  appendAudit('Admin', 'Updated badge settings', rewardConfig.badges[idx].name, 'Success');
  res.json({ success: true, badge: rewardConfig.badges[idx], config: rewardConfig });
});

// POST /api/admin/rewards/catalog
router.post('/rewards/catalog', (req, res) => {
  const { name, type, description, costXp, stockPolicy, maxClaims, icon, active } = req.body;
  const newReward = {
    id: 'rew-' + Date.now(),
    name,
    type: type || 'Profile Title',
    description: description || '',
    costXp: Number(costXp) || 1000,
    claimedCount: 0,
    stockPolicy: stockPolicy || 'Unlimited',
    maxClaims: maxClaims || '',
    icon: icon || 'award',
    active: active !== undefined ? active : true,
  };
  rewardConfig.rewardsCatalog.unshift(newReward);
  appendAudit('Admin', 'Added reward to catalog', newReward.name, 'Success');
  res.status(201).json({ success: true, reward: newReward, config: rewardConfig });
});

// POST /api/admin/rewards/adjust-xp
router.post('/rewards/adjust-xp', (req, res) => {
  const { userId, deltaXp, reason } = req.body;
  const user = adminUsers.find(u => u.id === userId);
  if (user) {
    user.points = Math.max(0, (user.points || 0) + Number(deltaXp || 0));
  }
  const flag = rewardConfig.flaggedAdjustments.find(f => f.userId === userId);
  if (flag && user) {
    flag.points = user.points;
    flag.summary = `${user.points.toLocaleString()} XP`;
  }
  appendAudit('Admin', `Adjusted XP (${deltaXp >= 0 ? '+' : ''}${deltaXp})`, user?.email || userId, 'Flagged');
  res.json({ success: true, user, config: rewardConfig });
});

// POST /api/admin/rewards/revoke-badge
router.post('/rewards/revoke-badge', (req, res) => {
  const { userId, userName } = req.body;
  rewardConfig.flaggedAdjustments = rewardConfig.flaggedAdjustments.map(f =>
    f.userId === userId ? { ...f, isFlagged: false, detail: 'Badge revoked by Admin' } : f
  );
  appendAudit('Admin', 'Revoked flagged badge', userName || userId, 'Flagged');
  res.json({ success: true, config: rewardConfig });
});

export default router;
