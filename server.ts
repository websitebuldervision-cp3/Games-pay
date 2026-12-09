import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  db,
  mapPaymentRowToPublic,
  mapUserRowToPublic,
} from './server/db.ts';
import type { ActivationPaymentRow, UserRow } from './server/db.ts';
import {
  constantTimeMatch,
  createAdminSession,
  createUserSession,
  getAuthenticatedUser,
  getAuthorizedTenomixxApiConfig,
  hasAdminConfigured,
  hashPassword,
  isAdminAuthenticated,
  revokeUserSession,
  verifyAdminPasscode,
  verifyPassword,
} from './server/auth.ts';
import {
  ACTIVATION_AMOUNT_TZS,
  REFERRAL_CODE,
  REFERRAL_REGISTRATION_URL,
  generateRegistrationDetails,
  isValidTanzaniaOrIntlPhone,
  normalizePhoneNumber,
} from './src/utils/registration.ts';
import type { PaymentNetworkName } from './src/utils/registration.ts';

dotenv.config();

const ALLOWED_NETWORKS = new Set<PaymentNetworkName>([
  'M-Pesa',
  'Tigo Pesa',
  'Airtel Money',
  'HaloPesa',
  'Azam Pesa',
]);

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  // Basic security headers for API responses
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Check availability of generated username, email, and phone before continuing
  app.get('/api/auth/check-availability', (req, res) => {
    const rawUsername = typeof req.query.username === 'string' ? req.query.username.trim() : '';
    const rawEmail = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    const rawPhone = typeof req.query.phone === 'string' ? req.query.phone.trim() : '';

    let usernameAvailable = true;
    let emailAvailable = true;
    let phoneAvailable = true;

    if (rawUsername) {
      const existingUsername = db
        .prepare('SELECT id FROM users WHERE username_lower = ?')
        .get(rawUsername.toLowerCase()) as { id: string } | undefined;
      usernameAvailable = !existingUsername;
    }

    if (rawEmail) {
      const existingEmail = db
        .prepare('SELECT id FROM users WHERE email = ?')
        .get(rawEmail) as { id: string } | undefined;
      emailAvailable = !existingEmail;
    }

    if (rawPhone) {
      const normalizedPhone = normalizePhoneNumber(rawPhone);
      if (normalizedPhone) {
        const existingPhone = db
          .prepare('SELECT id FROM users WHERE phone = ?')
          .get(normalizedPhone) as { id: string } | undefined;
        phoneAvailable = !existingPhone;
      }
    }

    res.json({
      usernameAvailable,
      emailAvailable,
      phoneAvailable,
    });
  });

  // 2. Register new account + generate username/email + preserve referral attribution
  app.post('/api/auth/register', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Taarifa za fomu hazipo sahihi.' });
      return;
    }

    const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : '';
    const middleName = typeof body.middleName === 'string' ? body.middleName.trim() : '';
    const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : '';
    const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const customUsername =
      typeof body.username === 'string' ? body.username.trim() : undefined;

    if (firstName.length < 2 || firstName.length > 50) {
      res.status(400).json({ error: 'Tafadhali jaza First Name sahihi (herufi 2–50).' });
      return;
    }
    if (middleName.length < 2 || middleName.length > 50) {
      res.status(400).json({ error: 'Tafadhali jaza Middle Name sahihi (herufi 2–50).' });
      return;
    }
    if (lastName.length < 2 || lastName.length > 50) {
      res.status(400).json({ error: 'Tafadhali jaza Last Name sahihi (herufi 2–50).' });
      return;
    }
    if (!isValidTanzaniaOrIntlPhone(rawPhone)) {
      res.status(400).json({ error: 'Tafadhali weka namba sahihi ya simu (mfano: 0712 345 678).' });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Nenosiri (Password) lazima liwe na angalau herufi au tarakimu 4.' });
      return;
    }

    const normalizedPhone = normalizePhoneNumber(rawPhone);
    const { username, email } = generateRegistrationDetails(
      firstName,
      middleName,
      lastName,
      customUsername
    );

    if (!/^[A-Za-z0-9_-]{3,30}$/.test(username)) {
      res.status(400).json({
        error:
          'Username inayotokana na Last Name lazima iwe na angalau herufi/namba 3 zisizo na alama zisizoruhusiwa.',
      });
      return;
    }

    if (!/^[a-z0-9]+@gmail\.com$/.test(email)) {
      res.status(400).json({
        error: 'Majina matatu lazima yawe na herufi au namba za kutosha kutengeneza email ya usajili.',
      });
      return;
    }

    const usernameLower = username.toLowerCase();

    // Prevent duplicate accounts
    const dupUsername = db
      .prepare('SELECT id FROM users WHERE username_lower = ?')
      .get(usernameLower) as { id: string } | undefined;
    if (dupUsername) {
      res.status(409).json({
        code: 'DUPLICATE_USERNAME',
        error: `Username "${username}" tayari imeshasajiliwa. Badilisha kidogo username yako au ingia kwenye account yako.`,
      });
      return;
    }

    const dupEmail = db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(email) as { id: string } | undefined;
    if (dupEmail) {
      res.status(409).json({
        code: 'DUPLICATE_EMAIL',
        error: `Barua pepe ya usajili "${email}" tayari ipo kwenye mfumo. Tafadhali ingia (Login) au tumia majina tofauti.`,
      });
      return;
    }

    const dupPhone = db
      .prepare('SELECT id FROM users WHERE phone = ?')
      .get(normalizedPhone) as { id: string } | undefined;
    if (dupPhone) {
      res.status(409).json({
        code: 'DUPLICATE_PHONE',
        error: 'Namba hii ya simu tayari ina account iliyosajiliwa. Tafadhali ingia (Login) kuona hali ya account yako.',
      });
      return;
    }

    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(password);
    const now = new Date().toISOString();

    let externalRegistrationStatus: 'pending_external_verification' | 'verified_on_tenomixx' =
      'pending_external_verification';
    let referralNextStep: {
      mode: 'official_api_submitted' | 'verification_required' | 'redirect_for_consent_and_verification';
      nextUrl: string;
      message: string;
      requiresCaptchaOrOtp: boolean;
    } = {
      mode: 'redirect_for_consent_and_verification',
      nextUrl: REFERRAL_REGISTRATION_URL,
      message:
        'Usajili wa awali umehifadhiwa pamoja na referral code 9398D28H. Ili account ya Tenomixx itengenezwe kihalali bila kuruka uthibitisho (Terms, 18+, au CAPTCHA/OTP), endelea kwenye hatua halisi ya Tenomixx hapa chini.',
      requiresCaptchaOrOtp: true,
    };

    // If an officially supported Tenomixx Partner API endpoint is configured, invoke it over HTTPS
    const officialApi = getAuthorizedTenomixxApiConfig();
    if (officialApi) {
      try {
        const apiRes = await fetch(officialApi.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${officialApi.apiKey}`,
          },
          body: JSON.stringify({
            referralCode: REFERRAL_CODE,
            referralUrl: REFERRAL_REGISTRATION_URL,
            username,
            email,
            phone: normalizedPhone,
          }),
        });

        const apiData = (await apiRes.json().catch(() => ({}))) as Record<string, unknown>;
        if (apiRes.ok && apiData.created === true) {
          externalRegistrationStatus = 'verified_on_tenomixx';
          referralNextStep = {
            mode: 'official_api_submitted',
            nextUrl:
              typeof apiData.nextUrl === 'string' && apiData.nextUrl.startsWith('https://')
                ? apiData.nextUrl
                : REFERRAL_REGISTRATION_URL,
            message: 'Taarifa zimewasilishwa kikamilifu kupitia mfumo rasmi wa referral.',
            requiresCaptchaOrOtp: Boolean(apiData.requiresVerification),
          };
        } else if (apiData.requiresVerification || apiData.nextUrl) {
          referralNextStep = {
            mode: 'verification_required',
            nextUrl:
              typeof apiData.nextUrl === 'string' && apiData.nextUrl.startsWith('https://')
                ? apiData.nextUrl
                : REFERRAL_REGISTRATION_URL,
            message:
              typeof apiData.message === 'string'
                ? apiData.message
                : 'Destination inahitaji uthibitisho wa ziada (CAPTCHA/OTP/Consent).',
            requiresCaptchaOrOtp: true,
          };
        }
      } catch {
        // Keep honest user-facing referral continuation if partner endpoint is unreachable
      }
    }

    db.prepare(
      `INSERT INTO users (
        id, first_name, middle_name, last_name, username, username_lower,
        email, phone, password_hash, referral_code, referral_url,
        external_registration_status, account_status, activation_fee_tzs,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Registered', ?, ?, ?)`
    ).run(
      userId,
      firstName,
      middleName,
      lastName,
      username,
      usernameLower,
      email,
      normalizedPhone,
      passwordHash,
      REFERRAL_CODE,
      REFERRAL_REGISTRATION_URL,
      externalRegistrationStatus,
      ACTIVATION_AMOUNT_TZS,
      now,
      now
    );

    const createdUser = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(userId) as unknown as UserRow;

    const token = createUserSession(userId);

    res.status(201).json({
      token,
      user: mapUserRowToPublic(createdUser),
      latestPayment: null,
      referralNextStep,
    });
  });

  // 3. Login existing user so they can log back in after logout and check status
  app.post('/api/auth/login', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const identifierRaw =
      typeof body?.identifier === 'string' ? body.identifier.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!identifierRaw || !password) {
      res.status(400).json({ error: 'Weka Username, Email, au Namba ya Simu na Nenosiri lako.' });
      return;
    }

    const identifierLower = identifierRaw.toLowerCase();
    const normalizedPhone = normalizePhoneNumber(identifierRaw);

    const user = db
      .prepare(
        `SELECT * FROM users
         WHERE username_lower = ? OR email = ? OR phone = ?
         LIMIT 1`
      )
      .get(identifierLower, identifierLower, normalizedPhone) as UserRow | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({
        error: 'Taarifa za kuingia si sahihi. Hakikisha username/simu/email na nenosiri lako.',
      });
      return;
    }

    const token = createUserSession(user.id);
    const latestPayment = db
      .prepare(
        'SELECT * FROM activation_payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1'
      )
      .get(user.id) as ActivationPaymentRow | undefined;

    res.json({
      token,
      user: mapUserRowToPublic(user),
      latestPayment: latestPayment ? mapPaymentRowToPublic(latestPayment) : null,
    });
  });

  // 4. Logout (revokes session token while keeping all database records intact)
  app.post('/api/auth/logout', (req, res) => {
    revokeUserSession(req);
    res.json({ ok: true });
  });

  // 5. Fetch authenticated user's own registration & activation status
  app.get('/api/account/me', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Tafadhali ingia kwenye account yako kwanza.' });
      return;
    }

    const latestPayment = db
      .prepare(
        'SELECT * FROM activation_payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1'
      )
      .get(user.id) as ActivationPaymentRow | undefined;

    res.json({
      user: mapUserRowToPublic(user),
      latestPayment: latestPayment ? mapPaymentRowToPublic(latestPayment) : null,
    });
  });

  // 6. User confirms they actually completed the external referral step (consent/CAPTCHA/OTP) on Tenomixx
  app.post('/api/account/confirm-external-registration', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Tafadhali ingia kwenye account yako kwanza.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (body?.confirmedExternalCompletion !== true) {
      res.status(400).json({
        error:
          'Thibitisha kwanza kuwa umekamilisha usajili na uthibitisho kwenye tovuti ya Tenomixx.',
      });
      return;
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE users
       SET external_registration_status = 'verified_on_tenomixx', updated_at = ?
       WHERE id = ?`
    ).run(now, user.id);

    const updated = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(user.id) as unknown as UserRow;
    const latestPayment = db
      .prepare(
        'SELECT * FROM activation_payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1'
      )
      .get(user.id) as ActivationPaymentRow | undefined;

    res.json({
      user: mapUserRowToPublic(updated),
      latestPayment: latestPayment ? mapPaymentRowToPublic(latestPayment) : null,
    });
  });

  // 7. Submit TSh 13,500 activation payment details -> moves status to 'Pending Activation' (never auto-Active)
  app.post('/api/account/submit-activation', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Tafadhali ingia kwenye account yako kwanza.' });
      return;
    }

    if (user.account_status === 'Active') {
      res.status(400).json({ error: 'Account yako tayari iko Active.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const network = typeof body?.network === 'string' ? body.network.trim() : '';
    const payerPhoneRaw = typeof body?.payerPhone === 'string' ? body.payerPhone.trim() : '';
    const transactionReference =
      typeof body?.transactionReference === 'string'
        ? body.transactionReference.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')
        : '';

    if (!ALLOWED_NETWORKS.has(network as PaymentNetworkName)) {
      res.status(400).json({ error: 'Chagua mtandao sahihi wa malipo (M-Pesa, Tigo Pesa, Airtel Money, HaloPesa, au Azam Pesa).' });
      return;
    }

    if (!isValidTanzaniaOrIntlPhone(payerPhoneRaw)) {
      res.status(400).json({ error: 'Weka namba sahihi ya simu iliyotuma malipo.' });
      return;
    }

    if (transactionReference.length < 6 || transactionReference.length > 40) {
      res.status(400).json({
        error: 'Weka kumbukumbu sahihi ya muamala (Transaction ID / Reference kutoka kwenye SMS ya malipo).',
      });
      return;
    }

    const existingRef = db
      .prepare('SELECT id, user_id FROM activation_payments WHERE transaction_reference = ?')
      .get(transactionReference) as { id: string; user_id: string } | undefined;

    if (existingRef) {
      res.status(409).json({
        error: 'Kumbukumbu hii ya muamala (Transaction ID) tayari imeshawasilishwa kwenye mfumo.',
      });
      return;
    }

    const payerPhone = normalizePhoneNumber(payerPhoneRaw);
    const paymentId = crypto.randomUUID();
    const now = new Date().toISOString();

    db.exec('BEGIN');
    try {
      db.prepare(
        `INSERT INTO activation_payments (
          id, user_id, network, payer_phone, transaction_reference,
          amount_tzs, verification_status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'Pending Verification', ?, ?)`
      ).run(
        paymentId,
        user.id,
        network,
        payerPhone,
        transactionReference,
        ACTIVATION_AMOUNT_TZS,
        now,
        now
      );

      db.prepare(
        `UPDATE users
         SET account_status = 'Pending Activation', updated_at = ?
         WHERE id = ? AND account_status != 'Active'`
      ).run(now, user.id);

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    const updatedUser = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(user.id) as unknown as UserRow;
    const savedPayment = db
      .prepare('SELECT * FROM activation_payments WHERE id = ?')
      .get(paymentId) as unknown as ActivationPaymentRow;

    res.status(201).json({
      user: mapUserRowToPublic(updatedUser),
      latestPayment: mapPaymentRowToPublic(savedPayment),
    });
  });

  // 8. Authorized payment gateway verification webhook (sets Active only upon secret-verified confirmation)
  app.post('/api/payments/verify-webhook', (req, res) => {
    const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      res.status(503).json({ error: 'Payment webhook secret is not configured.' });
      return;
    }

    const providedSecret =
      typeof req.headers['x-webhook-secret'] === 'string'
        ? req.headers['x-webhook-secret'].trim()
        : '';

    if (!providedSecret || !constantTimeMatch(providedSecret, webhookSecret)) {
      res.status(403).json({ error: 'Unauthorized webhook signature.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const transactionReference =
      typeof body?.transactionReference === 'string'
        ? body.transactionReference.trim().toUpperCase()
        : '';
    const amountTzs = typeof body?.amountTzs === 'number' ? body.amountTzs : 0;

    if (!transactionReference || amountTzs < ACTIVATION_AMOUNT_TZS) {
      res.status(400).json({ error: 'Invalid payment verification payload.' });
      return;
    }

    const payment = db
      .prepare('SELECT * FROM activation_payments WHERE transaction_reference = ?')
      .get(transactionReference) as ActivationPaymentRow | undefined;

    if (!payment) {
      res.status(404).json({ error: 'Activation payment reference not found.' });
      return;
    }

    const now = new Date().toISOString();
    db.exec('BEGIN');
    try {
      db.prepare(
        `UPDATE activation_payments
         SET verification_status = 'Verified', verified_at = ?, verified_by = 'payment_webhook', updated_at = ?
         WHERE id = ?`
      ).run(now, now, payment.id);

      db.prepare(
        `UPDATE users SET account_status = 'Active', updated_at = ? WHERE id = ?`
      ).run(now, payment.user_id);

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    res.json({ ok: true, status: 'Active' });
  });

  // 9. Admin Verification Endpoints (Protected by server-side passcode & admin bearer session)
  app.get('/api/admin/status', (_req, res) => {
    res.json(hasAdminConfigured());
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    const status = hasAdminConfigured();
    if (status.configured) {
      res.status(409).json({ error: 'Admin passcode tayari imeshasetiwa.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 100) {
      res.status(400).json({ error: 'Admin passcode lazima iwe na angalau herufi 6.' });
      return;
    }

    const now = new Date().toISOString();
    const hash = hashPassword(passcode);
    db.prepare(
      'INSERT INTO admin_credentials (id, password_hash, created_at) VALUES (1, ?, ?)'
    ).run(hash, now);

    const adminToken = createAdminSession();
    res.status(201).json({ adminToken });
  });

  app.post('/api/admin/login', (req, res) => {
    const status = hasAdminConfigured();
    if (!status.configured) {
      res.status(400).json({ error: 'Tafadhali weka Admin passcode kwanza.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode || !verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Passcode ya Admin si sahihi.' });
      return;
    }

    const adminToken = createAdminSession();
    res.json({ adminToken });
  });

  app.get('/api/admin/activations', (req, res) => {
    if (!isAdminAuthenticated(req)) {
      res.status(401).json({ error: 'Uthibitisho wa Admin unahitajika.' });
      return;
    }

    const rows = db
      .prepare(
        `SELECT
          p.id AS payment_id,
          p.user_id,
          p.network,
          p.payer_phone,
          p.transaction_reference,
          p.amount_tzs,
          p.verification_status,
          p.verified_at,
          p.notes,
          p.created_at AS payment_created_at,
          u.first_name,
          u.middle_name,
          u.last_name,
          u.username,
          u.email,
          u.phone,
          u.account_status,
          u.external_registration_status,
          u.referral_code
        FROM activation_payments p
        INNER JOIN users u ON u.id = p.user_id
        ORDER BY p.created_at DESC
        LIMIT 100`
      )
      .all();

    res.json({ activations: rows });
  });

  app.post('/api/admin/activations/:paymentId/verify', (req, res) => {
    if (!isAdminAuthenticated(req)) {
      res.status(401).json({ error: 'Uthibitisho wa Admin unahitajika.' });
      return;
    }

    const paymentId = req.params.paymentId;
    const payment = db
      .prepare('SELECT * FROM activation_payments WHERE id = ?')
      .get(paymentId) as ActivationPaymentRow | undefined;

    if (!payment) {
      res.status(404).json({ error: 'Rekodi ya malipo haijapatikana.' });
      return;
    }

    const now = new Date().toISOString();
    db.exec('BEGIN');
    try {
      db.prepare(
        `UPDATE activation_payments
         SET verification_status = 'Verified', verified_at = ?, verified_by = 'admin', updated_at = ?
         WHERE id = ?`
      ).run(now, now, payment.id);

      db.prepare(
        `UPDATE users SET account_status = 'Active', updated_at = ? WHERE id = ?`
      ).run(now, payment.user_id);

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    res.json({ ok: true, accountStatus: 'Active' });
  });

  app.post('/api/admin/activations/:paymentId/reject', (req, res) => {
    if (!isAdminAuthenticated(req)) {
      res.status(401).json({ error: 'Uthibitisho wa Admin unahitajika.' });
      return;
    }

    const paymentId = req.params.paymentId;
    const body = req.body as Record<string, unknown> | undefined;
    const notes =
      typeof body?.notes === 'string' && body.notes.trim().length > 0
        ? body.notes.trim().slice(0, 200)
        : 'Kumbukumbu ya muamala haijathibitishwa.';

    const payment = db
      .prepare('SELECT * FROM activation_payments WHERE id = ?')
      .get(paymentId) as ActivationPaymentRow | undefined;

    if (!payment) {
      res.status(404).json({ error: 'Rekodi ya malipo haijapatikana.' });
      return;
    }

    const now = new Date().toISOString();
    db.exec('BEGIN');
    try {
      db.prepare(
        `UPDATE activation_payments
         SET verification_status = 'Rejected', notes = ?, updated_at = ?
         WHERE id = ?`
      ).run(notes, now, payment.id);

      db.prepare(
        `UPDATE users
         SET account_status = 'Registered', updated_at = ?
         WHERE id = ? AND account_status != 'Active'`
      ).run(now, payment.user_id);

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    res.json({ ok: true, accountStatus: 'Registered' });
  });

  // Vite dev middleware or production static serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TENO PLAY server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TENO PLAY server:', err);
  process.exit(1);
});
