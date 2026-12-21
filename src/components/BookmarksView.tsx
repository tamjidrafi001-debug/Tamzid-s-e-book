import { BookOpen, FileText, Trash2 } from 'lucide-react';
import type { BookRecord, BookmarkRecord } from '../types';
import { toBengaliDigits } from '../services/storage';

interface BookmarksViewProps {
  bookmarks: BookmarkRecord[];
  books: BookRecord[];
  onOpenBookmark: (book: BookRecord, unitIndex: number) => void;
  onDeleteBookmark: (id: string) => void;
}

export function BookmarksView({
  bookmarks,
  books,
  onOpenBookmark,
  onDeleteBookmark,
}: BookmarksViewProps) {
  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-8 md:py-10">
      <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F2F5F7] md:text-3xl">
        সংরক্ষিত বুকমার্ক
      </h1>
      <p className="mt-1.5 text-sm text-[#526071] dark:text-[#9BA7B4]">
        বই পড়ার সময় যোগ করা গুরুত্বপূর্ণ পৃষ্ঠা ও অধ্যায়সমূহ।
      </p>

      {bookmarks.length === 0 ? (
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
      )}
    </div>
  );
}
