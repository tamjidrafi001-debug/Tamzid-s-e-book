import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FileText,
  FolderOpen,
  MoreVertical,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { BookRecord, ReadingStatus } from '../types';
import { formatBytes, getBookReadingStatus, toBengaliDigits } from '../services/storage';

interface LibraryViewProps {
  books: BookRecord[];
  isPicking: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  onPickBook: () => void;
  onOpenBook: (book: BookRecord) => void;
  onRelinkBook: (book: BookRecord) => void;
  onRemoveBook: (book: BookRecord) => void;
  onSetBookStatus: (bookId: string, status: ReadingStatus) => void;
  onOpenCodeExplorer: () => void;
}

const STATUS_LABELS: Record<ReadingStatus, string> = {
  reading: 'চলমান',
  unread: 'অপঠিত',
  finished: 'পড়া শেষ',
};

export function LibraryView({
  books,
  isPicking,
  errorMessage,
  onDismissError,
  onPickBook,
  onOpenBook,
  onRelinkBook,
  onRemoveBook,
  onSetBookStatus,
  onOpenCodeExplorer,
}: LibraryViewProps) {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | ReadingStatus>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | 'pdf' | 'epub'>('all');

  const counts = {
    all: books.length,
    reading: books.filter((b) => getBookReadingStatus(b) === 'reading').length,
    unread: books.filter((b) => getBookReadingStatus(b) === 'unread').length,
    finished: books.filter((b) => getBookReadingStatus(b) === 'finished').length,
  };

  const filteredBooks = books.filter((b) => {
    const matchesStatus =
      statusFilter === 'all' ? true : getBookReadingStatus(b) === statusFilter;
    const matchesFormat = formatFilter === 'all' ? true : b.format === formatFilter;
    return matchesStatus && matchesFormat;
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="shrink-0 text-xs font-medium underline underline-offset-2 hover:opacity-80"
          >
            বন্ধ করুন
          </button>
        </div>
      )}

      {/* Header row */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F2F5F7] md:text-3xl">
            সাম্প্রতিক বই
          </h1>
          <p className="mt-1.5 text-sm text-[#526071] dark:text-[#9BA7B4]">
            অ্যাপে কোনো বই বান্ডেল নেই। আপনার ডিভাইস থেকে PDF বা EPUB বেছে সরাসরি পড়ুন।
          </p>
        </div>

        {books.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter */}
            <div className="flex items-center gap-1 rounded-lg bg-[#E9ECEF] p-1 dark:bg-[#1D242B]">
              {(
                [
                  { id: 'all', label: `সবগুলো (${toBengaliDigits(counts.all)})` },
                  { id: 'reading', label: `চলমান (${toBengaliDigits(counts.reading)})` },
                  { id: 'unread', label: `অপঠিত (${toBengaliDigits(counts.unread)})` },
                  { id: 'finished', label: `পড়া শেষ (${toBengaliDigits(counts.finished)})` },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                      active
                        ? 'bg-white text-[#111827] shadow-xs dark:bg-[#12161B] dark:text-[#F2F5F7]'
                        : 'text-[#526071] hover:text-[#111827] dark:text-[#9BA7B4] dark:hover:text-[#F2F5F7]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Format Filter */}
            <select
              aria-label="ফরম্যাট ফিল্টার"
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as 'all' | 'pdf' | 'epub')}
              className="rounded-lg border border-[#D4D9E0] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] focus:border-[#0F5C5C] focus:outline-none dark:border-[#323C47] dark:bg-[#161B20] dark:text-[#F2F5F7]"
            >
              <option value="all">PDF ও EPUB</option>
              <option value="pdf">শুধু PDF</option>
              <option value="epub">শুধু EPUB</option>
            </select>
          </div>
        )}
      </div>

      {books.length === 0 ? (
        <div className="grid gap-8 rounded-2xl border border-[#E4E7EC] bg-white p-8 dark:border-[#272F38] dark:bg-[#161B20] md:grid-cols-12 md:p-12">
          <div className="flex flex-col justify-center md:col-span-7">
            <h2 className="max-w-lg text-2xl font-semibold leading-snug tracking-tight text-[#111827] text-balance dark:text-[#F2F5F7] md:text-3xl">
              বাংলা ও ইংরেজি PDF ও EPUB পড়ার পরিচ্ছন্ন অফলাইন রিডার
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
              ফাইল কপি না করেই শুধুমাত্র পাথ ও রেফারেন্স সংরক্ষণ করে। এখানে সরাসরি আপনার
              ডিভাইসের বই খুলে পড়া, অডিও শোনা (TTS) এবং হাইলাইট ও নোট করার অভিজ্ঞতা পরীক্ষা
              করুন অথবা সম্পূর্ণ Flutter প্রজেক্ট ডাউনলোড করুন।
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onPickBook}
                disabled={isPicking}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F5C5C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A4545] disabled:opacity-60 dark:bg-[#4BB3AC] dark:text-[#0B1414] dark:hover:bg-[#3CA099]"
              >
                <FolderOpen className="h-4 w-4" />
                {isPicking ? 'ফাইল খোলা হচ্ছে...' : 'PDF বা EPUB বেছে নিন'}
              </button>
              <button
                type="button"
                onClick={onOpenCodeExplorer}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D4D9E0] px-5 py-2.5 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F3F5F7] dark:border-[#323C47] dark:text-[#F2F5F7] dark:hover:bg-[#1E252D]"
              >
                Flutter প্রজেক্ট কোড দেখুন
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-5 border-t border-[#E4E7EC] pt-6 dark:border-[#272F38] md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <div>
              <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                অডিও পড়ে শোনানো (TTS) ও নোট
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
                বাংলা ও ইংরেজি বই পড়ে শোনানোর অডিও প্লেয়ার, গতি নিয়ন্ত্রণ এবং গুরুত্বপূর্ণ
                অংশ হাইলাইট ও নোট সংরক্ষণ।
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                SolaimanLipi ও বাংলা যুক্তাক্ষর
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
                SolaimanLipi, Noto Sans Bengali ও Noto Serif Bengali ফন্টে নিখুঁত যুক্তাক্ষর
                রেন্ডারিং এবং সাদা/সেপিয়া/কালো থিম।
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                স্বয়ংক্রিয় GitHub APK রিলিজ
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
                প্রতি পুশে ছোট split-per-abi APK ও AAB তৈরি হয়ে সরাসরি GitHub Releases থেকে
                ডাউনলোডের জন্য প্রস্তুত থাকে।
              </p>
            </div>
          </div>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="rounded-xl border border-[#E4E7EC] bg-white px-6 py-12 text-center text-sm text-[#526071] dark:border-[#272F38] dark:bg-[#161B20] dark:text-[#9BA7B4]">
          এই ফিল্টারে কোনো বই নেই।
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredBooks.map((book) => {
            const isPdf = book.format === 'pdf';
            const status = getBookReadingStatus(book);
            const percent = status === 'finished' ? 100 : Math.round(book.progressPercent);
            const menuOpen = menuOpenId === book.id;

            return (
              <article key={book.id} className="group relative flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenBook(book)}
                  className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-[#E4E7EC] bg-white text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C5C] dark:border-[#272F38] dark:bg-[#161B20]"
                >
                  {book.coverDataUrl ? (
                    <img
                      src={book.coverDataUrl}
                      alt={book.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div
                      className={`flex h-full w-full flex-col items-center justify-center p-4 text-center ${
                        isPdf
                          ? 'bg-[#EEF2F5] dark:bg-[#1B2229]'
                          : 'bg-[#E9F3F2] dark:bg-[#162726]'
                      }`}
                    >
                      {isPdf ? (
                        <FileText className="mb-3 h-8 w-8 text-[#0F5C5C] dark:text-[#4BB3AC]" />
                      ) : (
                        <BookOpen className="mb-3 h-8 w-8 text-[#0F5C5C] dark:text-[#4BB3AC]" />
                      )}
                      <span className="line-clamp-3 text-xs font-semibold leading-relaxed text-[#111827] dark:text-[#F2F5F7]">
                        {book.title}
                      </span>
                    </div>
                  )}
                </button>

                <div className="mt-3 flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenBook(book)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[#111827] group-hover:text-[#0F5C5C] dark:text-[#F2F5F7] dark:group-hover:text-[#4BB3AC]">
                      {book.title}
                    </h3>
                  </button>

                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => setMenuOpenId(menuOpen ? null : book.id)}
                      aria-label="বইয়ের অপশন"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-[#526071] transition-colors hover:bg-[#E9ECEF] hover:text-[#111827] dark:text-[#9BA7B4] dark:hover:bg-[#222A33] dark:hover:text-[#F2F5F7]"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {menuOpen && (
                      <div className="absolute right-0 top-9 z-20 w-52 rounded-lg border border-[#E4E7EC] bg-white py-1 shadow-lg dark:border-[#272F38] dark:bg-[#1B2128]">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            onSetBookStatus(book.id, 'reading');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[#111827] hover:bg-[#F3F5F7] dark:text-[#F2F5F7] dark:hover:bg-[#252D36]"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          চলমান হিসেবে চিহ্নিত করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            onSetBookStatus(book.id, 'finished');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[#111827] hover:bg-[#F3F5F7] dark:text-[#F2F5F7] dark:hover:bg-[#252D36]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          পড়া শেষ হিসেবে চিহ্নিত করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            onSetBookStatus(book.id, 'unread');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[#111827] hover:bg-[#F3F5F7] dark:text-[#F2F5F7] dark:hover:bg-[#252D36]"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          অপঠিত করুন
                        </button>
                        <div className="my-1 border-t border-[#E4E7EC] dark:border-[#272F38]" />
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            onRelinkBook(book);
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[#111827] hover:bg-[#F3F5F7] dark:text-[#F2F5F7] dark:hover:bg-[#252D36]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          ফাইল পুনরায় বেছে নিন
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            onRemoveBook(book);
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          তালিকা থেকে মুছুন
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#526071] tabular-nums dark:text-[#9BA7B4]">
                  <span>{STATUS_LABELS[status]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{toBengaliDigits(percent)}%</span>
                  <span aria-hidden="true">·</span>
                  <span>{book.format.toUpperCase()}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatBytes(book.fileSize)}</span>
                </div>

                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#E4E7EC] dark:bg-[#272F38]">
                  <div
                    className="h-full rounded-full bg-[#0F5C5C] transition-all dark:bg-[#4BB3AC]"
                    style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
