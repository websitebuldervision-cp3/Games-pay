import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  AccountStatus,
  ActivationPaymentInfo,
  ExternalRegistrationStatus,
  PaymentNetworkName,
  PaymentVerificationStatus,
  PublicUserAccount,
} from '../src/utils/registration.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'gamespay.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    middle_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    username TEXT NOT NULL,
    username_lower TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    referral_code TEXT NOT NULL DEFAULT '9398D28H',
    referral_url TEXT NOT NULL DEFAULT 'https://tenomixx.com/r/9398D28H',
    external_registration_status TEXT NOT NULL DEFAULT 'pending_external_verification',
    account_status TEXT NOT NULL DEFAULT 'Registered',
    activation_fee_tzs INTEGER NOT NULL DEFAULT 13500,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS activation_payments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    network TEXT NOT NULL,
    payer_phone TEXT NOT NULL,
    transaction_reference TEXT NOT NULL UNIQUE,
    amount_tzs INTEGER NOT NULL DEFAULT 13500,
    verification_status TEXT NOT NULL DEFAULT 'Pending Verification',
    verified_at TEXT,
    verified_by TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS admin_credentials (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
`);

export interface UserRow {
  id: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  username: string;
  username_lower: string;
  email: string;
  phone: string;
  password_hash: string;
  referral_code: string;
  referral_url: string;
  external_registration_status: ExternalRegistrationStatus;
  account_status: AccountStatus;
  activation_fee_tzs: number;
  created_at: string;
  updated_at: string;
}

export interface ActivationPaymentRow {
  id: string;
  user_id: string;
  network: PaymentNetworkName;
  payer_phone: string;
  transaction_reference: string;
  amount_tzs: number;
  verification_status: PaymentVerificationStatus;
  verified_at: string | null;
  verified_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function mapUserRowToPublic(row: UserRow): PublicUserAccount {
  return {
    id: row.id,
    firstName: row.first_name,
    middleName: row.middle_name,
    lastName: row.last_name,
    username: row.username,
    email: row.email,
    phone: row.phone,
    referralCode: row.referral_code,
    referralUrl: row.referral_url,
    externalRegistrationStatus: row.external_registration_status,
    accountStatus: row.account_status,
    activationFeeTzs: row.activation_fee_tzs,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapPaymentRowToPublic(row: ActivationPaymentRow): ActivationPaymentInfo {
  return {
    id: row.id,
    userId: row.user_id,
    network: row.network,
    payerPhone: row.payer_phone,
    transactionReference: row.transaction_reference,
    amountTzs: row.amount_tzs,
    verificationStatus: row.verification_status,
    verifiedAt: row.verified_at,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export function cleanupExpiredSessions(): void {
  const now = new Date().toISOString();
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now);
}
