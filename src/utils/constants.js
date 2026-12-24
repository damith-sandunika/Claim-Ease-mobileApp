export const ROLES = {
  POLICYHOLDER: 'POLICYHOLDER',
  ASSESSOR: 'ASSESSOR',
  GARAGE: 'GARAGE',
  CLAIMS_OFFICER: 'CLAIMS_OFFICER',
  CLAIMS_MANAGER: 'CLAIMS_MANAGER',
  ADMIN: 'ADMIN',
};

export const ROLE_LABELS = {
  POLICYHOLDER: 'Policyholder',
  ASSESSOR: 'Field Assessor',
  GARAGE: 'Approved Garage',
  CLAIMS_OFFICER: 'Claims Officer',
  CLAIMS_MANAGER: 'Claims Manager',
  ADMIN: 'System Admin',
};

export const SRI_LANKA_DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle',
];

export const DAMAGE_SEVERITIES = ['MINOR', 'MODERATE', 'SEVERE', 'TOTAL_LOSS'];

export const ASSESSMENT_RECOMMENDATIONS = [
  'PROCEED_WITH_REPAIR',
  'TOTAL_LOSS',
  'FURTHER_INVESTIGATION',
  'REJECT',
];

export const LINE_ITEM_CATEGORIES = ['PARTS', 'LABOR', 'PAINT', 'TOWING', 'OTHER'];

export const PAYMENT_METHODS = ['BANK_TRANSFER', 'CHEQUE', 'CASH_VOUCHER'];
export const RECIPIENT_TYPES = ['GARAGE', 'POLICYHOLDER'];

export const SUSPICIOUS_CATEGORIES = [
  'INCONSISTENT_DAMAGE',
  'INFLATED_ESTIMATE',
  'SUSPICIOUS_TIMING',
  'DOCUMENT_DISCREPANCY',
  'OTHER',
];

export const ALLOWED_IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export function formatRs(amount) {
  if (amount === null || amount === undefined || amount === '') return 'Rs. 0.00';
  const num = Number(amount);
  if (Number.isNaN(num)) return 'Rs. 0.00';
  return `Rs. ${num.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateTime(value) {
  if (!value) return '—';
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString('en-LK', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(value);
  }
}

export function formatDate(value) {
  if (!value) return '—';
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString('en-LK', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  } catch {
    return String(value);
  }
}
