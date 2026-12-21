import {
  BookOpen,
  Bookmark,
  Code2,
  FolderOpen,
  Rocket,
  Settings,
  AlertTriangle,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BookmarksView } from './components/BookmarksView';
import { EpubReaderView } from './components/EpubReaderView';
import { FlutterCodeView } from './components/FlutterCodeView';
import { LibraryView } from './components/LibraryView';
import { PdfReaderView } from './components/PdfReaderView';
import { ReleaseGuideView } from './components/ReleaseGuideView';
import { SettingsView } from './components/SettingsView';
import { parseEpubFile } from './services/epubService';
import {
  generatePdfCoverDataUrl,
  type LoadedPdfDoc,
  openPdfFromFile,
} from './services/pdfService';
import {
  deleteFileHandle,
  getFileHandle,
  loadBookmarks,
  loadBooks,
  loadHighlights,
  loadSettings,
  saveBookmarks,
  saveBooks,
  saveFileHandle,
  saveHighlights,
  saveSettings,
} from './services/storage';
import type {
  ActiveRoute,
  BookFormat,
  BookRecord,
  BookmarkRecord,
  EpubParsedBook,
  HighlightColor,
  HighlightRecord,
  ReaderSettings,
  ReadingStatus,
} from './types';

interface OpenReaderSession {
  book: BookRecord;
  initialUnit: number;
  pdfDoc?: LoadedPdfDoc;
  epubData?: EpubParsedBook;
}

declare global {
  interface Window {
    showOpenFilePicker?: (options?: {
      multiple?: boolean;
      types?: Array<{
        description: string;
        accept: Record<string, string[]>;
      }>;
    }) => Promise<FileSystemFileHandle[]>;
  }
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>('library');
  const [books, setBooks] = useState<BookRecord[]>(() => loadBooks());
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>(() => loadBookmarks());
  const [highlights, setHighlights] = useState<HighlightRecord[]>(() => loadHighlights());
  const [settings, setSettings] = useState<ReaderSettings>(() => loadSettings());

  const [isPicking, setIsPicking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [readerSession, setReaderSession] = useState<OpenReaderSession | null>(null);
  const [missingFileBook, setMissingFileBook] = useState<BookRecord | null>(null);
  const [relinkTargetId, setRelinkTargetId] = useState<string | null>(null);

  // In-memory session map for browsers without File System Access API (no file copying to disk)
  const sessionFilesRef = useRef<Map<string, File>>(new Map());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persist changes to localStorage
  useEffect(() => saveBooks(books), [books]);
  useEffect(() => saveBookmarks(bookmarks), [bookmarks]);
  useEffect(() => saveHighlights(highlights), [highlights]);
  useEffect(() => saveSettings(settings), [settings]);

  // Apply light/dark theme class on <html>
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDarkTheme =
    settings.themeMode === 'dark' ||
    (settings.themeMode === 'system' && systemPrefersDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkTheme);
  }, [isDarkTheme]);

  // Screen Wake Lock when reading and enabled
  const wakeLockSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  useEffect(() => {
    if (!readerSession || !settings.keepScreenAwake || !wakeLockSupported) {
      return;
    }
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    navigator.wakeLock
      .request('screen')
      .then((s) => {
        if (cancelled) {
          s.release().catch(() => {});
        } else {
          sentinel = s;
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      sentinel?.release().catch(() => {});
    };
  }, [readerSession, settings.keepScreenAwake, wakeLockSupported]);

  const detectFormat = (fileName: string): BookFormat | null => {
    const lower = fileName.toLowerCase();
    if (lower.endsWith('.pdf')) return 'pdf';
    if (lower.endsWith('.epub')) return 'epub';
    return null;
  };

  const openBookFromFile = useCallback(
    async (
      file: File,
      handle: FileSystemFileHandle | null,
      existingBook?: BookRecord,
      overrideUnit?: number
    ) => {
      const format = detectFormat(file.name);
      if (!format) {
        setErrorMessage('শুধুমাত্র .pdf অথবা .epub ফাইল নির্বাচন করুন।');
        return;
      }

      setErrorMessage(null);
      const bookId = existingBook?.id ?? crypto.randomUUID();
      sessionFilesRef.current.set(bookId, file);

      if (handle) {
        await saveFileHandle(bookId, handle);
      }

      try {
        if (format === 'pdf') {
          const pdfDoc = await openPdfFromFile(file);
          const coverDataUrl =
            existingBook?.coverDataUrl ?? (await generatePdfCoverDataUrl(pdfDoc));
          const initialPage =
            overrideUnit ?? (existingBook && existingBook.lastUnit > 0 ? existingBook.lastUnit : 1);
          const totalUnits = pdfDoc.numPages;

          const record: BookRecord = {
            id: bookId,
            title: existingBook?.title ?? file.name.replace(/\.pdf$/i, ''),
            format: 'pdf',
            fileName: file.name,
            fileSize: file.size,
            displayPath: existingBook?.displayPath ?? file.name,
            coverDataUrl,
            totalUnits,
            lastUnit: Math.min(initialPage, totalUnits),
            progressPercent:
              totalUnits > 0 ? (Math.min(initialPage, totalUnits) / totalUnits) * 100 : 0,
            lastOpenedAt: new Date().toISOString(),
            addedAt: existingBook?.addedAt ?? new Date().toISOString(),
            hasFileHandle: Boolean(handle || existingBook?.hasFileHandle),
          };

          setBooks((prev) => {
            const others = prev.filter((b) => b.id !== record.id);
            return [record, ...others];
          });

          setMissingFileBook(null);
          setReaderSession({
            book: record,
            initialUnit: record.lastUnit,
            pdfDoc,
          });
        } else {
          const epubData = await parseEpubFile(file);
          const totalUnits = epubData.chapters.length || 1;
          const initialChapter =
            overrideUnit ?? (existingBook ? existingBook.lastUnit : 0);
          const clampedChapter = Math.max(0, Math.min(initialChapter, totalUnits - 1));

          const record: BookRecord = {
            id: bookId,
            title: existingBook?.title ?? epubData.title,
            author: epubData.author,
            format: 'epub',
            fileName: file.name,
            fileSize: file.size,
            displayPath: existingBook?.displayPath ?? file.name,
            coverDataUrl: existingBook?.coverDataUrl ?? epubData.coverDataUrl,
            totalUnits,
            lastUnit: clampedChapter,
            progressPercent: ((clampedChapter + 1) / totalUnits) * 100,
            lastOpenedAt: new Date().toISOString(),
            addedAt: existingBook?.addedAt ?? new Date().toISOString(),
            hasFileHandle: Boolean(handle || existingBook?.hasFileHandle),
          };

          setBooks((prev) => {
            const others = prev.filter((b) => b.id !== record.id);
            return [record, ...others];
          });

          setMissingFileBook(null);
          setReaderSession({
            book: record,
            initialUnit: clampedChapter,
            epubData,
          });
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'ফাইলটি পড়তে সমস্যা হয়েছে। এটি বৈধ PDF বা EPUB কিনা যাচাই করুন।';
        setErrorMessage(msg);
      }
    },
    []
  );

  const triggerFilePicker = async (relinkBook?: BookRecord) => {
    setRelinkTargetId(relinkBook?.id ?? null);
    setErrorMessage(null);

    if (typeof window.showOpenFilePicker === 'function') {
      setIsPicking(true);
      try {
        const handles = await window.showOpenFilePicker({
          multiple: false,
          types: [
            {
              description: 'PDF & EPUB Books',
              accept: {
                'application/pdf': ['.pdf'],
                'application/epub+zip': ['.epub'],
              },
            },
          ],
        });
        const handle = handles[0];
        if (handle) {
          const file = await handle.getFile();
          await openBookFromFile(file, handle, relinkBook);
        }
      } catch (err) {
        // User cancelled picker or iframe blocked showOpenFilePicker -> fallback
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        fileInputRef.current?.click();
      } finally {
        setIsPicking(false);
        setRelinkTargetId(null);
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleHiddenInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const existing = relinkTargetId
      ? books.find((b) => b.id === relinkTargetId)
      : undefined;
    setRelinkTargetId(null);
    setIsPicking(true);
    try {
      await openBookFromFile(file, null, existing);
    } finally {
      setIsPicking(false);
    }
  };

  const handleOpenSavedBook = async (book: BookRecord, overrideUnit?: number) => {
    setErrorMessage(null);

    // 1. Check active session File reference first
    const sessionFile = sessionFilesRef.current.get(book.id);
    if (sessionFile) {
      await openBookFromFile(sessionFile, null, book, overrideUnit);
      return;
    }

    // 2. Try persisted FileSystemFileHandle without copying file bytes
    if (book.hasFileHandle) {
      const handle = await getFileHandle(book.id);
      if (handle) {
        try {
          const permHandle = handle as FileSystemFileHandle & {
            queryPermission?: (opts: { mode: string }) => Promise<string>;
            requestPermission?: (opts: { mode: string }) => Promise<string>;
          };
          const current = (await permHandle.queryPermission?.({ mode: 'read' })) ?? 'granted';
          const granted =
            current === 'granted' ||
            (await permHandle.requestPermission?.({ mode: 'read' })) === 'granted';

          if (granted) {
            const file = await handle.getFile();
            await openBookFromFile(file, handle, book, overrideUnit);
            return;
          }
        } catch {
          // File was moved, deleted, or permission revoked
        }
      }
    }

    // 3. Gracefully show missing/moved file recovery view
    setMissingFileBook(book);
  };

  const handleRemoveBook = async (book: BookRecord) => {
    sessionFilesRef.current.delete(book.id);
    await deleteFileHandle(book.id);
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
    setBookmarks((prev) => prev.filter((bm) => bm.bookId !== book.id));
    setHighlights((prev) => prev.filter((hl) => hl.bookId !== book.id));
    if (missingFileBook?.id === book.id) {
      setMissingFileBook(null);
    }
  };

  const handleSetBookStatus = (bookId: string, status: ReadingStatus) => {
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId
          ? {
              ...b,
              statusOverride: status,
              progressPercent: status === 'finished' ? 100 : status === 'unread' ? 0 : b.progressPercent,
            }
          : b
      )
    );
  };

  const handleProgressChange = useCallback(
    (unit: number, total: number) => {
      if (!readerSession) return;
      const targetId = readerSession.book.id;
      const isPdf = readerSession.book.format === 'pdf';
      const completed = isPdf ? unit : unit + 1;
      const percent = total > 0 ? Math.min(100, Math.max(0, (completed / total) * 100)) : 0;

      setBooks((prev) =>
        prev.map((b) =>
          b.id === targetId
            ? {
                ...b,
                lastUnit: unit,
                totalUnits: total,
                progressPercent: percent,
                statusOverride: undefined,
                lastOpenedAt: new Date().toISOString(),
              }
            : b
        )
      );
    },
    [readerSession]
  );

  const handleAddBookmark = (unitIndex: number, label: string, note?: string) => {
    if (!readerSession) return;
    const bm: BookmarkRecord = {
      id: crypto.randomUUID(),
      bookId: readerSession.book.id,
      bookTitle: readerSession.book.title,
      bookFormat: readerSession.book.format,
      unitIndex,
      label,
      note,
      createdAt: new Date().toISOString(),
    };
    setBookmarks((prev) => [bm, ...prev]);
  };

  const handleDeleteBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleAddHighlight = (
    unitIndex: number,
    unitLabel: string,
    quote: string,
    color: HighlightColor,
    note?: string
  ) => {
    if (!readerSession) return;
    const hl: HighlightRecord = {
      id: crypto.randomUUID(),
      bookId: readerSession.book.id,
      bookTitle: readerSession.book.title,
      bookFormat: readerSession.book.format,
      unitIndex,
      unitLabel,
      quote,
      note,
      color,
      createdAt: new Date().toISOString(),
    };
    setHighlights((prev) => [hl, ...prev]);
  };

  const handleDeleteHighlight = (id: string) => {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
  };

  const closeReader = () => {
    if (readerSession?.pdfDoc) {
      readerSession.pdfDoc.cleanup().catch(() => {});
    }
    setReaderSession(null);
  };

  // Active full-screen reader routes
  if (readerSession?.pdfDoc) {
    return (
      <PdfReaderView
        book={readerSession.book}
        pdfDoc={readerSession.pdfDoc}
        initialPage={readerSession.initialUnit}
        settings={settings}
        isDarkTheme={isDarkTheme}
        bookmarks={bookmarks}
        highlights={highlights}
        onClose={closeReader}
        onProgressChange={handleProgressChange}
        onUpdateSettings={setSettings}
        onAddBookmark={handleAddBookmark}
        onDeleteBookmark={handleDeleteBookmark}
        onAddHighlight={handleAddHighlight}
        onDeleteHighlight={handleDeleteHighlight}
      />
    );
  }

  if (readerSession?.epubData) {
    return (
      <EpubReaderView
        book={readerSession.book}
        epubData={readerSession.epubData}
        initialChapterIndex={readerSession.initialUnit}
        settings={settings}
        bookmarks={bookmarks}
        highlights={highlights}
        onClose={closeReader}
        onProgressChange={handleProgressChange}
        onUpdateSettings={setSettings}
        onAddBookmark={handleAddBookmark}
        onDeleteBookmark={handleDeleteBookmark}
        onAddHighlight={handleAddHighlight}
        onDeleteHighlight={handleDeleteHighlight}
      />
    );
  }

  const navItems: Array<{ id: ActiveRoute; label: string; shortLabel: string; icon: typeof BookOpen }> = [
    { id: 'library', label: 'লাইব্রেরি', shortLabel: 'বই', icon: BookOpen },
    { id: 'bookmarks', label: 'বুকমার্ক', shortLabel: 'বুকমার্ক', icon: Bookmark },
    { id: 'code', label: 'Flutter কোড', shortLabel: 'কোড', icon: Code2 },
    { id: 'release', label: 'রিলিজ ও পলিসি', shortLabel: 'রিলিজ', icon: Rocket },
    { id: 'settings', label: 'সেটিংস', shortLabel: 'সেটিংস', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] dark:bg-[#0E1114] dark:text-[#F2F5F7]">
      {/* Hidden fallback file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.epub,application/pdf,application/epub+zip"
        className="hidden"
        onChange={handleHiddenInputChange}
      />

      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-[#E4E7EC] bg-white/95 px-5 backdrop-blur-md dark:border-[#272F38] dark:bg-[#161B20]/95 md:px-8">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => setRoute('library')}
          className="whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-[#111827] dark:text-[#F2F5F7]"
        >
          ReadEase
        </button>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoute(item.id)}
                className={`whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
                  active
                    ? 'text-[#0F5C5C] underline decoration-2 underline-offset-[10px] dark:text-[#4BB3AC]'
                    : 'text-[#526071] hover:text-[#111827] dark:text-[#9BA7B4] dark:hover:text-[#F2F5F7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            disabled={isPicking}
            onClick={() => triggerFilePicker()}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0F5C5C] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0A4545] disabled:opacity-60 dark:bg-[#4BB3AC] dark:text-[#0B1414] dark:hover:bg-[#3CA099]"
          >
            <FolderOpen className="h-4 w-4" />
            বই যোগ করুন
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20 md:pb-12">
        {route === 'library' && (
          <LibraryView
            books={books}
            isPicking={isPicking}
            errorMessage={errorMessage}
            onDismissError={() => setErrorMessage(null)}
            onPickBook={() => triggerFilePicker()}
            onOpenBook={(book) => handleOpenSavedBook(book)}
            onRelinkBook={(book) => triggerFilePicker(book)}
            onRemoveBook={handleRemoveBook}
            onSetBookStatus={handleSetBookStatus}
            onOpenCodeExplorer={() => setRoute('code')}
          />
        )}

        {route === 'bookmarks' && (
          <BookmarksView
            bookmarks={bookmarks}
            highlights={highlights}
            books={books}
            onOpenBookmark={(book, unitIndex) => handleOpenSavedBook(book, unitIndex)}
            onDeleteBookmark={handleDeleteBookmark}
            onDeleteHighlight={handleDeleteHighlight}
          />
        )}

        {route === 'code' && <FlutterCodeView />}

        {route === 'release' && <ReleaseGuideView />}

        {route === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdate={setSettings}
            wakeLockSupported={wakeLockSupported}
          />
        )}
      </main>

      {/* Missing / moved file recovery dialog */}
      {missingFileBook && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E4E7EC] bg-white p-6 shadow-xl dark:border-[#272F38] dark:bg-[#161B20]">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <h2 className="text-base font-bold text-[#111827] dark:text-[#F2F5F7]">
                  ফাইলটি পাওয়া যায়নি
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
                  &ldquo;{missingFileBook.fileName}&rdquo; ফাইলটি মুছে ফেলা হয়েছে, অন্য
                  ফোল্ডারে সরানো হয়েছে অথবা ব্রাউজারের অস্থায়ী অ্যাক্সেস শেষ হয়েছে। ReadEase
                  মূল ফাইল কপি করে না — তাই পুনরায় বেছে নিলেই আগের পৃষ্ঠা থেকে শুরু হবে।
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => handleRemoveBook(missingFileBook)}
                className="rounded-lg px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                তালিকা থেকে মুছুন
              </button>
              <button
                type="button"
                onClick={() => setMissingFileBook(null)}
                className="rounded-lg border border-[#D4D9E0] px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F3F5F7] dark:border-[#323C47] dark:text-[#F2F5F7] dark:hover:bg-[#222A33]"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = missingFileBook;
                  setMissingFileBook(null);
                  triggerFilePicker(target);
                }}
                className="rounded-lg bg-[#0F5C5C] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A4545] dark:bg-[#4BB3AC] dark:text-[#0B1414]"
              >
                পুনরায় বেছে নিন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom navigation bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid h-14 grid-cols-5 border-t border-[#E4E7EC] bg-white/95 backdrop-blur-md dark:border-[#272F38] dark:bg-[#161B20]/95 md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setRoute(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active
                  ? 'text-[#0F5C5C] dark:text-[#4BB3AC]'
                  : 'text-[#526071] dark:text-[#9BA7B4]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
