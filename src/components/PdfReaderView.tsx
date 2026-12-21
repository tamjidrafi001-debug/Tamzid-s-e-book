import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Contrast,
  Layers,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BookRecord,
  BookmarkRecord,
  PdfSearchHit,
  ReaderSettings,
} from '../types';
import {
  type LoadedPdfDoc,
  renderPdfPageToCanvas,
  searchPdfText,
} from '../services/pdfService';
import { toBengaliDigits } from '../services/storage';

interface PdfReaderViewProps {
  book: BookRecord;
  pdfDoc: LoadedPdfDoc;
  initialPage: number;
  settings: ReaderSettings;
  isDarkTheme: boolean;
  bookmarks: BookmarkRecord[];
  onClose: () => void;
  onProgressChange: (page: number, totalPages: number) => void;
  onUpdateSettings: (next: ReaderSettings) => void;
  onAddBookmark: (unitIndex: number, label: string, note?: string) => void;
  onDeleteBookmark: (id: string) => void;
}

function ContinuousPdfPage({
  pdfDoc,
  pageNumber,
  scale,
  invert,
  onVisible,
}: {
  pdfDoc: LoadedPdfDoc;
  pageNumber: number;
  scale: number;
  invert: boolean;
  onVisible: (page: number) => void;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderedKey, setRenderedKey] = useState<string>('');
  const [shouldRender, setShouldRender] = useState(pageNumber <= 2);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldRender(true);
            if (entry.intersectionRatio >= 0.35) {
              onVisible(pageNumber);
            }
          }
        }
      },
      { rootMargin: '600px 0px', threshold: [0.01, 0.35, 0.6] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [pageNumber, onVisible]);

  useEffect(() => {
    if (!shouldRender || !canvasRef.current) return;
    const key = `${pageNumber}-${scale.toFixed(2)}`;
    if (renderedKey === key) return;

    const signal = { cancelled: false };
    renderPdfPageToCanvas(pdfDoc, pageNumber, canvasRef.current, scale, signal)
      .then(() => {
        if (!signal.cancelled) setRenderedKey(key);
      })
      .catch(() => {});

    return () => {
      signal.cancelled = true;
    };
  }, [pdfDoc, pageNumber, scale, shouldRender, renderedKey]);

  return (
    <div
      ref={wrapperRef}
      data-pdf-page={pageNumber}
      className="mx-auto mb-6 flex min-h-[420px] flex-col items-center"
    >
      <div className="overflow-hidden rounded-lg border border-[#E4E7EC] bg-white shadow-sm dark:border-[#272F38]">
        <canvas
          ref={canvasRef}
          className={`block max-w-full ${invert ? 'pdf-invert-canvas' : ''}`}
        />
      </div>
      <span className="mt-2 text-xs text-[#6B7280] tabular-nums dark:text-[#8895A4]">
        পৃষ্ঠা {toBengaliDigits(pageNumber)}
      </span>
    </div>
  );
}

export function PdfReaderView({
  book,
  pdfDoc,
  initialPage,
  settings,
  isDarkTheme,
  bookmarks,
  onClose,
  onProgressChange,
  onUpdateSettings,
  onAddBookmark,
  onDeleteBookmark,
}: PdfReaderViewProps) {
  const totalPages = pdfDoc.numPages;
  const [currentPage, setCurrentPage] = useState(
    Math.max(1, Math.min(initialPage || 1, totalPages))
  );
  const [scale, setScale] = useState(1.25);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchHits, setSearchHits] = useState<PdfSearchHit[]>([]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [jumpInput, setJumpInput] = useState(String(currentPage));

  const singleCanvasRef = useRef<HTMLCanvasElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const invertColors = isDarkTheme && settings.pdfInvertInDark;
  const isContinuous = settings.pdfScrollMode === 'continuous';
  const bookBookmarks = bookmarks.filter((b) => b.bookId === book.id);

  // Sync progress to parent storage
  useEffect(() => {
    setJumpInput(String(currentPage));
    onProgressChange(currentPage, totalPages);
  }, [currentPage, totalPages, onProgressChange]);

  // Render single page mode
  useEffect(() => {
    if (isContinuous || !singleCanvasRef.current) return;
    const signal = { cancelled: false };
    renderPdfPageToCanvas(pdfDoc, currentPage, singleCanvasRef.current, scale, signal).catch(
      () => {}
    );
    return () => {
      signal.cancelled = true;
    };
  }, [pdfDoc, currentPage, scale, isContinuous]);

  // Ctrl + wheel zoom support
  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setScale((prev) => Math.max(0.6, Math.min(3.0, prev + (e.deltaY < 0 ? 0.12 : -0.12))));
    }
  };

  const goToPage = useCallback(
    (page: number) => {
      const clamped = Math.max(1, Math.min(totalPages, page));
      setCurrentPage(clamped);
      if (isContinuous && scrollContainerRef.current) {
        const el = scrollContainerRef.current.querySelector(
          `[data-pdf-page="${clamped}"]`
        );
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    },
    [totalPages, isContinuous]
  );

  // Initial scroll to saved page in continuous mode
  useEffect(() => {
    if (isContinuous && initialPage > 1 && scrollContainerRef.current) {
      const timer = setTimeout(() => {
        const el = scrollContainerRef.current?.querySelector(
          `[data-pdf-page="${initialPage}"]`
        );
        el?.scrollIntoView({ block: 'start' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isContinuous, initialPage]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const hits = await searchPdfText(pdfDoc, searchQuery);
      setSearchHits(hits);
    } finally {
      setSearching(false);
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (Number.isFinite(num)) {
      goToPage(num);
    }
  };

  const handleVisiblePage = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  return (
    <div className="flex h-screen flex-col bg-[#F1F3F5] dark:bg-[#0B0E11]">
      {/* Top reader toolbar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E4E7EC] bg-white px-3 dark:border-[#272F38] dark:bg-[#161B20] md:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="লাইব্রেরিতে ফিরুন"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-[#111827] hover:bg-[#F3F5F7] dark:text-[#F2F5F7] dark:hover:bg-[#222A33]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="truncate text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
            {book.title}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                pdfScrollMode: isContinuous ? 'paged' : 'continuous',
              })
            }
            title={isContinuous ? 'পেজ মোডে যান' : 'কন্টিনিউয়াস স্ক্রল মোড'}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isContinuous
                ? 'bg-[#E8F3F2] text-[#0F5C5C] dark:bg-[#173332] dark:text-[#4BB3AC]'
                : 'text-[#526071] hover:bg-[#F3F5F7] dark:text-[#9BA7B4] dark:hover:bg-[#222A33]'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span className="hidden sm:inline">
              {isContinuous ? 'স্ক্রল মোড' : 'পেজ মোড'}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                pdfInvertInDark: !settings.pdfInvertInDark,
              })
            }
            title="ডার্ক মোডে PDF-এর রং উল্টে দিন"
            className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
              settings.pdfInvertInDark
                ? 'bg-[#E8F3F2] text-[#0F5C5C] dark:bg-[#173332] dark:text-[#4BB3AC]'
                : 'text-[#526071] hover:bg-[#F3F5F7] dark:text-[#9BA7B4] dark:hover:bg-[#222A33]'
            }`}
          >
            <Contrast className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowSearch((v) => !v);
              setShowBookmarks(false);
            }}
            aria-label="সার্চ"
            className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
              showSearch
                ? 'bg-[#E8F3F2] text-[#0F5C5C] dark:bg-[#173332] dark:text-[#4BB3AC]'
                : 'text-[#526071] hover:bg-[#F3F5F7] dark:text-[#9BA7B4] dark:hover:bg-[#222A33]'
            }`}
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowBookmarks((v) => !v);
              setShowSearch(false);
            }}
            aria-label="বুকমার্ক"
            className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
              showBookmarks
                ? 'bg-[#E8F3F2] text-[#0F5C5C] dark:bg-[#173332] dark:text-[#4BB3AC]'
                : 'text-[#526071] hover:bg-[#F3F5F7] dark:text-[#9BA7B4] dark:hover:bg-[#222A33]'
            }`}
          >
            <Bookmark className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main content area + optional side panel */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <div
          ref={scrollContainerRef}
          onWheel={handleWheel}
          className="flex-1 overflow-auto p-4 md:p-8"
        >
          {isContinuous ? (
            <div className="mx-auto max-w-4xl">
              {Array.from({ length: totalPages }, (_, idx) => (
                <ContinuousPdfPage
                  key={idx + 1}
                  pdfDoc={pdfDoc}
                  pageNumber={idx + 1}
                  scale={scale}
                  invert={invertColors}
                  onVisible={handleVisiblePage}
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-full items-start justify-center">
              <div className="overflow-hidden rounded-lg border border-[#E4E7EC] bg-white shadow-sm dark:border-[#272F38]">
                <canvas
                  ref={singleCanvasRef}
                  className={`block max-w-full ${invertColors ? 'pdf-invert-canvas' : ''}`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Search Drawer */}
        {showSearch && (
          <aside className="absolute right-0 top-0 bottom-0 z-20 flex w-80 max-w-full flex-col border-l border-[#E4E7EC] bg-white shadow-xl dark:border-[#272F38] dark:bg-[#161B20]">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] px-4 py-3 dark:border-[#272F38]">
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                PDF-এ খুঁজুন
              </h2>
              <button
                type="button"
                onClick={() => setShowSearch(false)}
                className="rounded-md p-1 text-[#526071] hover:bg-[#F3F5F7] dark:text-[#9BA7B4] dark:hover:bg-[#222A33]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSearch} className="flex gap-2 p-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="শব্দ লিখুন..."
                className="min-w-0 flex-1 rounded-lg border border-[#D4D9E0] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#0F5C5C] focus:outline-none dark:border-[#323C47] dark:bg-[#12161B] dark:text-[#F2F5F7]"
              />
              <button
                type="submit"
                disabled={searching}
                className="shrink-0 rounded-lg bg-[#0F5C5C] px-3 py-2 text-xs font-medium text-white hover:bg-[#0A4545] disabled:opacity-60 dark:bg-[#4BB3AC] dark:text-[#0B1414]"
              >
                খুঁজুন
              </button>
            </form>
            <div className="flex-1 overflow-auto px-3 pb-4">
              {searching ? (
                <p className="py-6 text-center text-xs text-[#526071] dark:text-[#9BA7B4]">
                  পৃষ্ঠাগুলো অনুসন্ধান করা হচ্ছে...
                </p>
              ) : searchHits.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#526071] dark:text-[#9BA7B4]">
                  কোনো ফলাফল পাওয়া যায়নি।
                </p>
              ) : (
                <div className="space-y-2">
                  {searchHits.map((hit, idx) => (
                    <button
                      key={`${hit.pageNumber}-${idx}`}
                      type="button"
                      onClick={() => goToPage(hit.pageNumber)}
                      className="w-full rounded-lg border border-[#E4E7EC] p-2.5 text-left transition-colors hover:bg-[#F7F8FA] dark:border-[#272F38] dark:hover:bg-[#1C232B]"
                    >
                      <div className="text-xs font-semibold text-[#0F5C5C] tabular-nums dark:text-[#4BB3AC]">
                        পৃষ্ঠা {toBengaliDigits(hit.pageNumber)}
                      </div>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
                        {hit.snippet}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Bookmarks Drawer */}
        {showBookmarks && (
          <aside className="absolute right-0 top-0 bottom-0 z-20 flex w-80 max-w-full flex-col border-l border-[#E4E7EC] bg-white shadow-xl dark:border-[#272F38] dark:bg-[#161B20]">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] px-4 py-3 dark:border-[#272F38]">
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                বুকমার্ক (পৃষ্ঠা {toBengaliDigits(currentPage)})
              </h2>
              <button
                type="button"
                onClick={() => setShowBookmarks(false)}
                className="rounded-md p-1 text-[#526071] hover:bg-[#F3F5F7] dark:text-[#9BA7B4] dark:hover:bg-[#222A33]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 border-b border-[#E4E7EC] p-3 dark:border-[#272F38]">
              <input
                type="text"
                value={bookmarkNote}
                onChange={(e) => setBookmarkNote(e.target.value)}
                placeholder="ঐচ্ছিক নোট লিখুন..."
                className="w-full rounded-lg border border-[#D4D9E0] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#0F5C5C] focus:outline-none dark:border-[#323C47] dark:bg-[#12161B] dark:text-[#F2F5F7]"
              />
              <button
                type="button"
                onClick={() => {
                  onAddBookmark(
                    currentPage,
                    `পৃষ্ঠা ${toBengaliDigits(currentPage)}`,
                    bookmarkNote.trim() || undefined
                  );
                  setBookmarkNote('');
                }}
                className="w-full rounded-lg bg-[#0F5C5C] py-2 text-xs font-medium text-white hover:bg-[#0A4545] dark:bg-[#4BB3AC] dark:text-[#0B1414]"
              >
                বর্তমান পৃষ্ঠা বুকমার্ক করুন
              </button>
            </div>
            <div className="flex-1 overflow-auto p-3">
              {bookBookmarks.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#526071] dark:text-[#9BA7B4]">
                  এই বইয়ে এখনো কোনো বুকমার্ক নেই।
                </p>
              ) : (
                <div className="space-y-2">
                  {bookBookmarks.map((bm) => (
                    <div
                      key={bm.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-[#E4E7EC] p-2.5 dark:border-[#272F38]"
                    >
                      <button
                        type="button"
                        onClick={() => goToPage(bm.unitIndex)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="text-xs font-semibold text-[#111827] dark:text-[#F2F5F7]">
                          {bm.label}
                        </div>
                        {bm.note && (
                          <div className="mt-0.5 text-xs text-[#526071] dark:text-[#9BA7B4]">
                            {bm.note}
                          </div>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBookmark(bm.id)}
                        className="rounded p-1 text-[#526071] hover:text-red-600 dark:text-[#9BA7B4]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Bottom control bar */}
      <footer className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-[#E4E7EC] bg-white px-4 dark:border-[#272F38] dark:bg-[#161B20]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => goToPage(currentPage - 1)}
            aria-label="আগের পৃষ্ঠা"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#111827] hover:bg-[#F3F5F7] disabled:opacity-40 dark:text-[#F2F5F7] dark:hover:bg-[#222A33]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <form onSubmit={handleJumpSubmit} className="flex items-center gap-1.5 text-xs">
            <input
              type="text"
              inputMode="numeric"
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              aria-label="পেজ নম্বর"
              className="w-12 rounded-md border border-[#D4D9E0] bg-white px-2 py-1 text-center text-xs tabular-nums text-[#111827] focus:border-[#0F5C5C] focus:outline-none dark:border-[#323C47] dark:bg-[#12161B] dark:text-[#F2F5F7]"
            />
            <span className="text-[#526071] tabular-nums dark:text-[#9BA7B4]">
              / {toBengaliDigits(totalPages)}
            </span>
          </form>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => goToPage(currentPage + 1)}
            aria-label="পরের পৃষ্ঠা"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#111827] hover:bg-[#F3F5F7] disabled:opacity-40 dark:text-[#F2F5F7] dark:hover:bg-[#222A33]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.6, +(s - 0.15).toFixed(2)))}
            aria-label="জুম আউট"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#111827] hover:bg-[#F3F5F7] dark:text-[#F2F5F7] dark:hover:bg-[#222A33]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[44px] text-center text-xs font-medium text-[#526071] tabular-nums dark:text-[#9BA7B4]">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(3.0, +(s + 0.15).toFixed(2)))}
            aria-label="জুম ইন"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#111827] hover:bg-[#F3F5F7] dark:text-[#F2F5F7] dark:hover:bg-[#222A33]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
