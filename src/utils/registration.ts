export type AccountStatus = 'Registered' | 'Pending Activation' | 'Active';

export type ExternalRegistrationStatus =
  | 'pending_external_verification'
  | 'verified_on_tenomixx';

export type PaymentNetworkName =
  | 'M-Pesa'
  | 'Tigo Pesa'
  | 'Airtel Money'
  | 'HaloPesa'
  | 'Azam Pesa';

export type PaymentVerificationStatus =
  | 'Pending Verification'
  | 'Verified'
  | 'Rejected';

export interface PublicUserAccount {
  id: string;
  firstName: string;
  middleName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  referralCode: string;
  referralUrl: string;
  externalRegistrationStatus: ExternalRegistrationStatus;
  accountStatus: AccountStatus;
  activationFeeTzs: number;
  createdAt: string;
  updatedAt: string;
}

export interface ActivationPaymentInfo {
  id: string;
  userId: string;
  network: PaymentNetworkName;
  payerPhone: string;
  transactionReference: string;
  amountTzs: number;
  verificationStatus: PaymentVerificationStatus;
  verifiedAt: string | null;
  notes: string | null;
  createdAt: string;
}

export const REFERRAL_CODE = '9398D28H';
export const REFERRAL_REGISTRATION_URL = 'https://tenomixx.com/r/9398D28H';
export const ACTIVATION_AMOUNT_TZS = 13500;

function stripDiacritics(input: string): string {
  return input.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Removes whitespace and unsupported characters for email local-parts (lowercase alphanumeric).
 */
export function cleanEmailSegment(value: string): string {
  return stripDiacritics(value)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Cleans last name (or custom username) into valid Tenomixx username characters [A-Za-z0-9_-].
 */
export function cleanUsernameSegment(value: string): string {
  return stripDiacritics(value)
    .trim()
    .replace(/[^A-Za-z0-9_-]/g, '');
}

export interface GeneratedRegistrationDetails {
  username: string;
  email: string;
}

/**
 * Generates proposed registration username and Gmail address from three names:
 * - Username: Last name (e.g. Peter Jackson John -> John)
 * - Email: middle + first + last + @gmail.com (e.g. jacksonpeterjohn@gmail.com)
 * Note: Generated Gmail addresses are proposed registration details only, not newly created Gmail accounts.
 */
export function generateRegistrationDetails(
  firstName: string,
  middleName: string,
  lastName: string,
  customUsername?: string
): GeneratedRegistrationDetails {
  const rawUsername = customUsername && customUsername.trim().length > 0 ? customUsername : lastName;
  const username = cleanUsernameSegment(rawUsername).slice(0, 30);

  const middleClean = cleanEmailSegment(middleName);
  const firstClean = cleanEmailSegment(firstName);
  const lastClean = cleanEmailSegment(lastName);
  const localPart = `${middleClean}${firstClean}${lastClean}`;
  const email = localPart.length > 0 ? `${localPart}@gmail.com` : '';

  return { username, email };
}

/**
 * Normalizes Tanzania & international phone numbers for consistent storage and duplicate checking.
 */
export function normalizePhoneNumber(rawPhone: string): string {
  const trimmed = rawPhone.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 10) {
    return `255${digits.slice(1)}`;
  }
  if (digits.startsWith('255') && digits.length === 12) {
    return digits;
  }
  if ((digits.startsWith('6') || digits.startsWith('7')) && digits.length === 9) {
    return `255${digits}`;
  }
  return digits;
}

export function formatPhoneForDisplay(normalizedPhone: string): string {
  if (normalizedPhone.startsWith('255') && normalizedPhone.length === 12) {
    return `0${normalizedPhone.slice(3)}`;
  }
  return normalizedPhone;
}

export function isValidTanzaniaOrIntlPhone(rawPhone: string): boolean {
  const normalized = normalizePhoneNumber(rawPhone);
  return normalized.length >= 9 && normalized.length <= 15;
}
