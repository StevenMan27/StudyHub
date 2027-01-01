import type { QuizDifficulty, QuizIndexEntry, QuizScope, SavedQuizSession } from '../../../types';

export const QUIZ_INDEX_KEY = 'sem3_quiz_index_v1';

export function buildQuizStorageKey(scope: QuizScope, targetId: string, level: QuizDifficulty): string {
  return `sem3_quiz_state_v1::${scope}::${targetId}::${level}`;
}

function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(storage: Storage, key: string, value: unknown): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode issues
  }
}

export function loadQuizIndex(): QuizIndexEntry[] {
  const fromLocal = readJson<QuizIndexEntry[]>(localStorage, QUIZ_INDEX_KEY);
  if (Array.isArray(fromLocal)) return fromLocal;
  const fromSession = readJson<QuizIndexEntry[]>(sessionStorage, QUIZ_INDEX_KEY);
  return Array.isArray(fromSession) ? fromSession : [];
}

export function saveQuizIndex(entries: QuizIndexEntry[]): void {
  writeJson(localStorage, QUIZ_INDEX_KEY, entries);
  writeJson(sessionStorage, QUIZ_INDEX_KEY, entries);
}

export function saveQuizSession(session: SavedQuizSession): void {
  writeJson(localStorage, session.storageKey, session);
  writeJson(sessionStorage, session.storageKey, session);

  const index = loadQuizIndex();
  const nextEntry: QuizIndexEntry = {
    sessionId: session.sessionId,
    storageKey: session.storageKey,
    title: session.title,
    scope: session.scope,
    courseSlug: session.courseSlug,
    difficulty: session.difficulty,
    status: session.status,
    scorePercent: session.scorePercent,
    correctCount: session.correctCount,
    totalCount: session.totalCount,
    updatedAt: session.updatedAt,
    submittedAt: session.submittedAt,
  };
  const filtered = index.filter((item) => item.sessionId !== session.sessionId);
  filtered.unshift(nextEntry);
  saveQuizIndex(filtered.slice(0, 60));
}

export function loadQuizSessionById(sessionId: string): SavedQuizSession | null {
  const index = loadQuizIndex();
  const entry = index.find((item) => item.sessionId === sessionId);
  if (entry) {
    const localSession = readJson<SavedQuizSession>(localStorage, entry.storageKey);
    if (localSession && localSession.sessionId === sessionId) return localSession;
    const sessionSession = readJson<SavedQuizSession>(sessionStorage, entry.storageKey);
    if (sessionSession && sessionSession.sessionId === sessionId) return sessionSession;
  }

  // Fallback scan in case index was rebuilt or partially cleared
  for (const store of [localStorage, sessionStorage]) {
    try {
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && k.startsWith('sem3_quiz_state_v1::')) {
          const parsed = readJson<SavedQuizSession>(store, k);
          if (parsed && parsed.sessionId === sessionId) return parsed;
        }
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export function loadAllQuizSessions(): Record<string, SavedQuizSession> {
  const out: Record<string, SavedQuizSession> = {};
  for (const entry of loadQuizIndex()) {
    const sess = loadQuizSessionById(entry.sessionId);
    if (sess) out[entry.storageKey] = sess;
  }
  return out;
}

export function clearAllQuizData(): void {
  const keysToRemove: string[] = [QUIZ_INDEX_KEY];
  for (const store of [localStorage, sessionStorage]) {
    try {
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && k.startsWith('sem3_quiz_state_v1::')) {
          keysToRemove.push(k);
        }
      }
      for (const k of keysToRemove) {
        store.removeItem(k);
      }
    } catch {
      // ignore
    }
  }
}

export function restoreQuizSessions(
  entries: QuizIndexEntry[],
  sessions: Record<string, SavedQuizSession>,
): void {
  clearAllQuizData();
  saveQuizIndex(entries);
  for (const [k, sess] of Object.entries(sessions)) {
    writeJson(localStorage, k, sess);
    writeJson(sessionStorage, k, sess);
  }
}
