export interface BonusHistoryItem {
  id: string;
  title: string;
  amountTZS: number;
  dataGB: number;
  status: 'Pending' | 'Active';
  grantedAt: string;
}

export interface WelcomeBonusState {
  amountTZS: number;
  dataGB: number;
  status: 'Pending' | 'Active';
  firstVisitAt: string;
  popupShown: boolean;
  history: BonusHistoryItem[];
}

const STORAGE_KEY = 'teno_play_welcome_bonus_v1';
const COOKIE_NAME = 'teno_play_bonus_v1';
const IDB_NAME = 'teno_play_wallet_store';
const IDB_STORE = 'wallet';
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export const INITIAL_WELCOME_BONUS_TZS = 25000;
export const INITIAL_WELCOME_BONUS_GB = 10;

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length));
      } catch {
        return null;
      }
    }
  }
  return null;
}

function writeCookie(name: string, value: string): void {
  if (typeof document === 'undefined') return;
  try {
    const encoded = encodeURIComponent(value);
    const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encoded}; Max-Age=${ONE_YEAR_SECONDS}; Path=/; SameSite=Lax${secureFlag}`;
  } catch {
    // Ignore cookie errors
  }
}

function isValidBonusState(parsed: unknown): parsed is WelcomeBonusState {
  if (!parsed || typeof parsed !== 'object') return false;
  const candidate = parsed as Partial<WelcomeBonusState>;
  return (
    typeof candidate.amountTZS === 'number' &&
    typeof candidate.dataGB === 'number' &&
    (candidate.status === 'Pending' || candidate.status === 'Active') &&
    typeof candidate.firstVisitAt === 'string' &&
    typeof candidate.popupShown === 'boolean' &&
    Array.isArray(candidate.history)
  );
}

function persistSync(state: WelcomeBonusState): void {
  const serialized = JSON.stringify(state);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore localStorage quota errors
  }
  writeCookie(COOKIE_NAME, serialized);
  void persistIndexedDB(state);
}

async function persistIndexedDB(state: WelcomeBonusState): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(state, STORAGE_KEY);
        tx.oncomplete = () => db.close();
      } catch {
        // ignore
      }
    };
  } catch {
    // ignore
  }
}

export async function readIndexedDBBackup(): Promise<WelcomeBonusState | null> {
  if (typeof indexedDB === 'undefined') return null;
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        try {
          const db = req.result;
          const tx = db.transaction(IDB_STORE, 'readonly');
          const getReq = tx.objectStore(IDB_STORE).get(STORAGE_KEY);
          getReq.onsuccess = () => {
            const val = getReq.result;
            db.close();
            resolve(isValidBonusState(val) ? val : null);
          };
          getReq.onerror = () => {
            db.close();
            resolve(null);
          };
        } catch {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function createFirstVisitBonusState(): WelcomeBonusState {
  const nowISO = new Date().toISOString();
  return {
    amountTZS: INITIAL_WELCOME_BONUS_TZS,
    dataGB: INITIAL_WELCOME_BONUS_GB,
    status: 'Pending',
    firstVisitAt: nowISO,
    popupShown: true,
    history: [
      {
        id: 'welcome-bonus-10gb-25k',
        title: 'Bonasi ya Karibu (Mara ya Kwanza)',
        amountTZS: INITIAL_WELCOME_BONUS_TZS,
        dataGB: INITIAL_WELCOME_BONUS_GB,
        status: 'Pending',
        grantedAt: nowISO,
      },
    ],
  };
}

/**
 * Loads existing persisted bonus synchronously on first paint so there is ZERO loading flicker.
 * If this is the very first visit, grants GB 10 + TSh 25,000 (Pending), persists permanently,
 * and signals showPopupNow: true (only once!).
 */
export function initializeOrLoadWelcomeBonus(): {
  state: WelcomeBonusState;
  showPopupNow: boolean;
} {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }

  if (!raw) {
    raw = readCookie(COOKIE_NAME);
  }

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (isValidBonusState(parsed)) {
        const synced: WelcomeBonusState = { ...parsed, popupShown: true };
        persistSync(synced);
        return { state: synced, showPopupNow: false };
      }
    } catch {
      // fall through to create
    }
  }

  const freshState = createFirstVisitBonusState();
  persistSync(freshState);
  return { state: freshState, showPopupNow: true };
}

export function syncWelcomeBonusAcrossStores(state: WelcomeBonusState): void {
  persistSync(state);
}
