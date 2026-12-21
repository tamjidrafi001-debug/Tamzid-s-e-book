export type BookFormat = 'pdf' | 'epub';

export type ReadingStatus = 'unread' | 'reading' | 'finished';

export type HighlightColor = 'yellow' | 'teal' | 'rose';

export type AppThemeMode = 'system' | 'light' | 'dark';

export type EpubThemeMode = 'white' | 'sepia' | 'black';

export type PdfScrollMode = 'paged' | 'continuous';

export type ReadingFontFamily =
  | 'solaiman-lipi'
  | 'noto-sans-bengali'
  | 'noto-serif-bengali'
  | 'hind-siliguri'
  | 'lora';

export interface BookRecord {
  id: string;
  title: string;
  author?: string;
  format: BookFormat;
  fileName: string;
  /** Size in bytes */
  fileSize: number;
  /** Optional platform-style path label shown to user */
  displayPath: string;
  /** Cover thumbnail rendered from PDF page 1 or EPUB cover image (data URL) */
  coverDataUrl?: string;
  /** Total pages (PDF) or total chapters (EPUB) */
  totalUnits: number;
  /** Last read page (1-based for PDF) or chapter index (0-based for EPUB) */
  lastUnit: number;
  /** Progress from 0 to 100 */
  progressPercent: number;
  /** Optional manual override for reading status filter */
  statusOverride?: ReadingStatus;
  /** Last opened ISO timestamp */
  lastOpenedAt: string;
  /** Date added ISO timestamp */
  addedAt: string;
  /** Whether a persistent file handle was saved in IndexedDB (File System Access API) */
  hasFileHandle: boolean;
}

export interface BookmarkRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookFormat: BookFormat;
  /** 1-based page for PDF or 0-based chapter index for EPUB */
  unitIndex: number;
  label: string;
  note?: string;
  createdAt: string;
}

export interface HighlightRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookFormat: BookFormat;
  /** 1-based page for PDF or 0-based chapter index for EPUB */
  unitIndex: number;
  unitLabel: string;
  quote: string;
  note?: string;
  color: HighlightColor;
  createdAt: string;
}

export interface ReaderSettings {
  themeMode: AppThemeMode;
  defaultFontFamily: ReadingFontFamily;
  keepScreenAwake: boolean;
  pdfInvertInDark: boolean;
  pdfScrollMode: PdfScrollMode;
  epubTheme: EpubThemeMode;
  epubFontSize: number;
  epubLineHeight: number;
  epubMarginX: number;
  ttsRate: number;
}

export interface EpubTocItem {
  id: string;
  label: string;
  href: string;
  chapterIndex: number;
}

export interface EpubChapter {
  index: number;
  id: string;
  title: string;
  href: string;
  html: string;
}

export interface EpubParsedBook {
  title: string;
  author: string;
  coverDataUrl?: string;
  toc: EpubTocItem[];
  chapters: EpubChapter[];
}

export interface FlutterProjectFile {
  path: string;
  language: 'dart' | 'yaml' | 'xml' | 'kotlin' | 'markdown' | 'plist';
  category: 'config' | 'models' | 'services' | 'widgets' | 'screens' | 'native' | 'assets';
  descriptionBn: string;
  content: string;
}

export interface PdfSearchHit {
  pageNumber: number;
  snippet: string;
}

export type ActiveRoute = 'library' | 'bookmarks' | 'code' | 'release' | 'settings';
