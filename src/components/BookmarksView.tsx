import { BookOpen, FileText, Highlighter, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { BookRecord, BookmarkRecord, HighlightRecord } from '../types';
import { toBengaliDigits } from '../services/storage';

interface BookmarksViewProps {
  bookmarks: BookmarkRecord[];
  highlights: HighlightRecord[];
  books: BookRecord[];
  onOpenBookmark: (book: BookRecord, unitIndex: number) => void;
  onDeleteBookmark: (id: string) => void;
  onDeleteHighlight: (id: string) => void;
}

const HIGHLIGHT_SWATCH: Record<HighlightRecord['color'], string> = {
  yellow: 'bg-amber-200/70 dark:bg-amber-500/25',
  teal: 'bg-teal-200/70 dark:bg-teal-500/25',
  rose: 'bg-rose-200/70 dark:bg-rose-500/25',
};

export function BookmarksView({
  bookmarks,
  highlights,
  books,
  onOpenBookmark,
  onDeleteBookmark,
  onDeleteHighlight,
}: BookmarksViewProps) {
  const [tab, setTab] = useState<'bookmarks' | 'highlights'>('bookmarks');

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-8 md:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F2F5F7] md:text-3xl">
            বুকমার্ক ও হাইলাইট
          </h1>
          <p className="mt-1.5 text-sm text-[#526071] dark:text-[#9BA7B4]">
            বই পড়ার সময় সংরক্ষিত পৃষ্ঠা, উদ্ধৃতি ও নোটসমূহ।
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-[#E9ECEF] p-1 dark:bg-[#1D242B]">
          <button
            type="button"
            onClick={() => setTab('bookmarks')}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
              tab === 'bookmarks'
                ? 'bg-white text-[#111827] shadow-xs dark:bg-[#12161B] dark:text-[#F2F5F7]'
                : 'text-[#526071] hover:text-[#111827] dark:text-[#9BA7B4] dark:hover:text-[#F2F5F7]'
            }`}
          >
            বুকমার্ক ({toBengaliDigits(bookmarks.length)})
          </button>
          <button
            type="button"
            onClick={() => setTab('highlights')}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
              tab === 'highlights'
                ? 'bg-white text-[#111827] shadow-xs dark:bg-[#12161B] dark:text-[#F2F5F7]'
                : 'text-[#526071] hover:text-[#111827] dark:text-[#9BA7B4] dark:hover:text-[#F2F5F7]'
            }`}
          >
            হাইলাইট ও নোট ({toBengaliDigits(highlights.length)})
          </button>
        </div>
      </div>

      {tab === 'bookmarks' ? (
        bookmarks.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E4E7EC] bg-white px-6 py-16 text-center dark:border-[#272F38] dark:bg-[#161B20]">
            <p className="text-sm leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
              এখনো কোনো বুকমার্ক সংরক্ষণ করা হয়নি। PDF বা EPUB পড়ার সময় বুকমার্ক বাটনে ক্লিক করে যোগ করুন।
            </p>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-[#E4E7EC] rounded-2xl border border-[#E4E7EC] bg-white dark:divide-[#272F38] dark:border-[#272F38] dark:bg-[#161B20]">
            {bookmarks.map((bm) => {
              const matchedBook = books.find((b) => b.id === bm.bookId);
              return (
                <div
                  key={bm.id}
                  className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#F7F8FA] dark:hover:bg-[#1B2229]"
                >
                  <button
                    type="button"
                    disabled={!matchedBook}
                    onClick={() => matchedBook && onOpenBookmark(matchedBook, bm.unitIndex)}
                    className="flex min-w-0 flex-1 items-start gap-3.5 text-left disabled:opacity-60"
                  >
                    <span className="mt-0.5 shrink-0 text-[#0F5C5C] dark:text-[#4BB3AC]">
                      {bm.bookFormat === 'pdf' ? (
                        <FileText className="h-5 w-5" />
                      ) : (
                        <BookOpen className="h-5 w-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                        {bm.bookTitle}
                      </div>
                      <div className="mt-0.5 text-xs text-[#526071] dark:text-[#9BA7B4]">
                        {bm.label}
                        {bm.note ? ` · ${bm.note}` : ''}
                      </div>
                      <div className="mt-1 text-xs text-[#6B7280] tabular-nums dark:text-[#7E8C9B]">
                        {bm.bookFormat.toUpperCase()} ·{' '}
                        {toBengaliDigits(
                          new Date(bm.createdAt).toLocaleDateString('bn-BD', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        )}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteBookmark(bm.id)}
                    aria-label="বুকমার্ক মুছুন"
                    className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-[#526071] transition-colors hover:bg-red-50 hover:text-red-600 dark:text-[#9BA7B4] dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : highlights.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E4E7EC] bg-white px-6 py-16 text-center dark:border-[#272F38] dark:bg-[#161B20]">
          <p className="text-sm leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
            এখনো কোনো হাইলাইট বা নোট সংরক্ষিত নেই। EPUB-এ লেখা সিলেক্ট করে অথবা PDF-এর নোট প্যানেল থেকে যুক্ত করুন।
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {highlights.map((hl) => {
            const matchedBook = books.find((b) => b.id === hl.bookId);
            return (
              <article
                key={hl.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#E4E7EC] bg-white p-5 dark:border-[#272F38] dark:bg-[#161B20]"
              >
                <button
                  type="button"
                  disabled={!matchedBook}
                  onClick={() => matchedBook && onOpenBookmark(matchedBook, hl.unitIndex)}
                  className="min-w-0 flex-1 text-left disabled:opacity-60"
                >
                  <div className="flex items-center gap-2 text-xs text-[#526071] dark:text-[#9BA7B4]">
                    <Highlighter className="h-3.5 w-3.5 shrink-0 text-[#0F5C5C] dark:text-[#4BB3AC]" />
                    <span className="truncate font-semibold text-[#111827] dark:text-[#F2F5F7]">
                      {hl.bookTitle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{hl.unitLabel}</span>
                  </div>
                  <p
                    className={`mt-2.5 inline-block rounded px-2 py-1 text-sm leading-relaxed text-[#111827] dark:text-[#F2F5F7] ${HIGHLIGHT_SWATCH[hl.color]}`}
                  >
                    &ldquo;{hl.quote}&rdquo;
                  </p>
                  {hl.note && (
                    <p className="mt-2 text-xs leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
                      নোট: {hl.note}
                    </p>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteHighlight(hl.id)}
                  aria-label="হাইলাইট মুছুন"
                  className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-[#526071] transition-colors hover:bg-red-50 hover:text-red-600 dark:text-[#9BA7B4] dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
