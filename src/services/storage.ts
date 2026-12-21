import type {
  BookRecord,
  BookmarkRecord,
  HighlightRecord,
  ReaderSettings,
  ReadingStatus,
} from '../types';

const BOOKS_KEY = 'readease_books_v1';
const BOOKMARKS_KEY = 'readease_bookmarks_v1';
const HIGHLIGHTS_KEY = 'readease_highlights_v1';
const SETTINGS_KEY = 'readease_settings_v1';

const DB_NAME = 'readease_handles_db';
const DB_VERSION = 1;
const STORE_HANDLES = 'file_handles';

export const DEFAULT_SETTINGS: ReaderSettings = {
  themeMode: 'light',
  defaultFontFamily: 'solaiman-lipi',
  keepScreenAwake: false,
  pdfInvertInDark: false,
  pdfScrollMode: 'paged',
  epubTheme: 'sepia',
  epubFontSize: 18,
  epubLineHeight: 1.85,
  epubMarginX: 32,
  ttsRate: 1.0,
};

export function getBookReadingStatus(book: BookRecord): ReadingStatus {
  if (book.statusOverride) return book.statusOverride;
  if (book.progressPercent >= 99) return 'finished';
  const startedUnit = book.format === 'pdf' ? 1 : 0;
  if (book.lastUnit > startedUnit) return 'reading';
  return 'unread';
}

export function loadBooks(): BookRecord[] {
  try {
    const raw = localStorage.getItem(BOOKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBooks(books: BookRecord[]): void {
  try {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
  } catch {
    // Handle storage quota gracefully
  }
}

export function loadBookmarks(): BookmarkRecord[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookmarks(bookmarks: BookmarkRecord[]): void {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
  } catch {
    // Ignore quota failures
  }
}

export function loadHighlights(): HighlightRecord[] {
  try {
    const raw = localStorage.getItem(HIGHLIGHTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHighlights(highlights: HighlightRecord[]): void {
  try {
    localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(highlights));
  } catch {
    // Ignore quota failures
  }
}

export function loadSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota failures
  }
}

/* -------------------------------------------------------------------------- */
/* File System Access API Handle Storage (stores reference, NOT file bytes)   */
/* -------------------------------------------------------------------------- */

function openHandleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_HANDLES)) {
        db.createObjectStore(STORE_HANDLES);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveFileHandle(
  bookId: string,
  handle: FileSystemFileHandle
): Promise<void> {
  try {
    const db = await openHandleDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_HANDLES, 'readwrite');
      tx.objectStore(STORE_HANDLES).put(handle, bookId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Browser may restrict IndexedDB handles in private/iframe mode
  }
}

export async function getFileHandle(
  bookId: string
): Promise<FileSystemFileHandle | null> {
  try {
    const db = await openHandleDb();
    const result = await new Promise<FileSystemFileHandle | null>((resolve, reject) => {
      const tx = db.transaction(STORE_HANDLES, 'readonly');
      const req = tx.objectStore(STORE_HANDLES).get(bookId);
      req.onsuccess = () => resolve((req.result as FileSystemFileHandle) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export async function deleteFileHandle(bookId: string): Promise<void> {
  try {
    const db = await openHandleDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_HANDLES, 'readwrite');
      tx.objectStore(STORE_HANDLES).delete(bookId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? Math.round(val) : val.toFixed(1)} ${units[idx]}`;
}

export function toBengaliDigits(value: number | string): string {
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return String(value).replace(/\d/g, (d) => map[d] ?? d);
}
