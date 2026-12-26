// Exact ClaimEase Web Design System Tokens (from Claim-Ease-Frondend/src/index.css & Tailwind v4)
export const COLORS = {
  // Brand Palette
  navy: '#032b56',
  navyLight: '#073a6a',
  navySoft: '#f1f5f9',
  maroon: '#930302',

  // Primary Interactive Blue (Tailwind blue-600 / blue-700)
  primary: '#2563eb',
  primaryDark: '#1d4ed8',
  primarySoft: '#eff6ff',
  primaryBorder: '#bfdbfe',

  // Surfaces & Slate Scale
  bg: '#f8fafc',       // slate-50
  card: '#ffffff',
  surface: '#f1f5f9',  // slate-100
  border: '#e2e8f0',   // slate-200
  borderStrong: '#cbd5e1', // slate-300

  // Typography
  text: '#0f172a',     // slate-900
  textSecondary: '#334155', // slate-700
  textMuted: '#64748b',     // slate-500
  textSubtle: '#94a3b8',    // slate-400

  // Semantic Status Colors
  emerald: '#059669',
  emeraldBg: '#ecfdf5',
  emeraldBorder: '#a7f3d0',

  amber: '#d97706',
  amberBg: '#fffbeb',
  amberBorder: '#fde68a',

  rose: '#e11d48',
  roseBg: '#fff1f2',
  roseBorder: '#fecdd3',

  indigo: '#4f46e5',
  indigoBg: '#eef2ff',
  indigoBorder: '#c7d2fe',

  violet: '#7c3aed',
  violetBg: '#f5f3ff',
  violetBorder: '#ddd6fe',

  cyan: '#0891b2',
  cyanBg: '#ecfeff',
  cyanBorder: '#a5f3fc',
};

export const RADIUS = {
  sm: 6,
  md: 8,   // matches web low-level border-radius (rounded-lg)
  lg: 10,
  xl: 12,
  full: 999,
};

export const SHADOW = {
  card: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  header: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
};

export const STATUS_COLORS = {
  REPORTED: { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', label: 'Reported' },
  ASSESSOR_ASSIGNED: { bg: '#eef2ff', text: '#4338ca', border: '#c7d2fe', label: 'Assessor Assigned' },
  ASSESSMENT_SUBMITTED: { bg: '#f5f3ff', text: '#6d28d9', border: '#ddd6fe', label: 'Assessment Submitted' },
  UNDER_REVIEW: { bg: '#ecfeff', text: '#0e7490', border: '#a5f3fc', label: 'Under Review' },
  ESTIMATES_REQUESTED: { bg: '#fffbeb', text: '#b45309', border: '#fde68a', label: 'Estimates Requested' },
  ESTIMATES_SUBMITTED: { bg: '#fef3c7', text: '#92400e', border: '#fcd34d', label: 'Estimates Submitted' },
  PENDING_APPROVAL: { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa', label: 'Pending Approval' },
  APPROVED: { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', label: 'Approved' },
  FINAL_BILL_SUBMITTED: { bg: '#f0fdfa', text: '#0f766e', border: '#99f6e4', label: 'Final Bill Submitted' },
  PAID: { bg: '#dcfce7', text: '#166534', border: '#86efac', label: 'Paid & Settled' },
  REJECTED: { bg: '#fff1f2', text: '#be123c', border: '#fecdd3', label: 'Rejected' },
  ACTIVE: { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', label: 'Active' },
  EXPIRED: { bg: '#fff1f2', text: '#be123c', border: '#fecdd3', label: 'Expired' },
  CANCELLED: { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1', label: 'Cancelled' },
  SUSPENDED: { bg: '#fffbeb', text: '#b45309', border: '#fde68a', label: 'Suspended' },
  FLAGGED: { bg: '#fff1f2', text: '#be123c', border: '#fda4af', label: 'Suspicious Flag' },
  CLEARED: { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', label: 'Cleared' },
  CONFIRMED_FRAUD: { bg: '#881337', text: '#ffffff', border: '#881337', label: 'Confirmed Fraud' },
  REQUESTED: { bg: '#fffbeb', text: '#b45309', border: '#fde68a', label: 'Quote Requested' },
  SUBMITTED: { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', label: 'Quote Submitted' },
  SELECTED: { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', label: 'Awarded' },
  NOT_SELECTED: { bg: '#f1f5f9', text: '#64748b', border: '#cbd5e1', label: 'Not Selected' },
  PENDING: { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa', label: 'Pending' },
  SENT: { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', label: 'Sent' },
  MOCK_SENT: { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', label: 'Mock Sent' },
  FAILED: { bg: '#fff1f2', text: '#be123c', border: '#fecdd3', label: 'Failed' },
};
