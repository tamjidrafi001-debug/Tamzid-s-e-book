import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Highlighter,
  List,
  Square,
  Trash2,
  Type,
  Volume2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BookRecord,
  BookmarkRecord,
  EpubParsedBook,
  EpubThemeMode,
  HighlightColor,
  HighlightRecord,
  ReaderSettings,
  ReadingFontFamily,
} from '../types';
import { toBengaliDigits } from '../services/storage';
import {
  speakTextChunks,
  stripHtmlToText,
  type TtsController,
} from '../services/ttsService';

interface EpubReaderViewProps {
  book: BookRecord;
  epubData: EpubParsedBook;
  initialChapterIndex: number;
  settings: ReaderSettings;
  bookmarks: BookmarkRecord[];
  highlights: HighlightRecord[];
  onClose: () => void;
  onProgressChange: (chapterIndex: number, totalChapters: number) => void;
  onUpdateSettings: (next: ReaderSettings) => void;
  onAddBookmark: (unitIndex: number, label: string, note?: string) => void;
  onDeleteBookmark: (id: string) => void;
  onAddHighlight: (
    unitIndex: number,
    unitLabel: string,
    quote: string,
    color: HighlightColor,
    note?: string
  ) => void;
  onDeleteHighlight: (id: string) => void;
}

const EPUB_THEMES: Record<
  EpubThemeMode,
  { label: string; bg: string; text: string; bar: string; border: string; muted: string }
> = {
  white: {
    label: 'সাদা',
    bg: '#FFFFFF',
    text: '#18181B',
    bar: '#FAFAFA',
    border: '#E4E4E7',
    muted: '#52525B',
  },
  sepia: {
    label: 'সেপিয়া',
    bg: '#F4ECD8',
    text: '#3B2E1E',
    bar: '#ECE2C8',
    border: '#D9CCB0',
    muted: '#6E5940',
  },
  black: {
    label: 'কালো',
    bg: '#111113',
    text: '#E4E4E7',
    bar: '#18181B',
    border: '#27272A',
    muted: '#A1A1AA',
  },
};

const SWATCH_CLASS: Record<HighlightColor, string> = {
  yellow: 'bg-amber-200/80 text-[#18181B]',
  teal: 'bg-teal-200/80 text-[#18181B]',
  rose: 'bg-rose-200/80 text-[#18181B]',
};

export function EpubReaderView({
  book,
  epubData,
  initialChapterIndex,
  settings,
  bookmarks,
  highlights,
  onClose,
  onProgressChange,
  onUpdateSettings,
  onAddBookmark,
  onDeleteBookmark,
  onAddHighlight,
  onDeleteHighlight,
}: EpubReaderViewProps) {
  const totalChapters = epubData.chapters.length;
  const [chapterIndex, setChapterIndex] = useState(
    Math.max(0, Math.min(initialChapterIndex || 0, Math.max(0, totalChapters - 1)))
  );
  const [showToc, setShowToc] = useState(false);
  const [showTypography, setShowTypography] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showHighlights, setShowHighlights] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [selectedQuote, setSelectedQuote] = useState('');
  const [hlNote, setHlNote] = useState('');
  const [hlColor, setHlColor] = useState<HighlightColor>('yellow');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsMessage, setTtsMessage] = useState<string | null>(null);

  const contentRef = useRef<HTMLDivElement>(null);
  const ttsRef = useRef<TtsController | null>(null);

  const theme = EPUB_THEMES[settings.epubTheme];
  const currentChapter = epubData.chapters[chapterIndex];
  const bookBookmarks = bookmarks.filter((b) => b.bookId === book.id);
  const bookHighlights = highlights.filter((h) => h.bookId === book.id);

  const stopTts = useCallback(() => {
    ttsRef.current?.stop();
    ttsRef.current = null;
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => stopTts();
  }, [stopTts]);

  useEffect(() => {
    stopTts();
    onProgressChange(chapterIndex, totalChapters);
    contentRef.current?.scrollTo({ top: 0 });
  }, [chapterIndex, totalChapters, onProgressChange, stopTts]);

  const fontClass =
    settings.defaultFontFamily === 'solaiman-lipi'
      ? 'font-solaiman'
      : settings.defaultFontFamily === 'noto-serif-bengali'
        ? 'font-bengali-serif'
        : settings.defaultFontFamily === 'lora'
          ? 'font-lora'
          : 'font-bengali-sans';

  const goToChapter = (idx: number) => {
    const safe = Math.max(0, Math.min(totalChapters - 1, idx));
    setChapterIndex(safe);
    setShowToc(false);
  };

  const handleSelectionCapture = () => {
    const selection = window.getSelection()?.toString().trim() ?? '';
    if (selection.length >= 3) {
      setSelectedQuote(selection.slice(0, 500));
    }
  };

  const handleToggleTts = () => {
    if (isSpeaking) {
      stopTts();
      return;
    }
    setTtsMessage(null);
    const text = stripHtmlToText(currentChapter?.html ?? '');
    ttsRef.current = speakTextChunks(text, settings.ttsRate, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setTtsMessage(msg);
      },
    });
  };

  const chapterLabel =
    currentChapter?.title || `অধ্যায় ${toBengaliDigits(chapterIndex + 1)}`;

  return (
    <div
      className="flex h-screen flex-col transition-colors duration-200"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Top Bar */}
      <header
        className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 md:px-5"
        style={{ backgroundColor: theme.bar, borderColor: theme.border }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopTts();
              onClose();
            }}
            aria-label="লাইব্রেরিতে ফিরুন"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg hover:bg-black/5"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">{chapterLabel}</h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleToggleTts}
            title={isSpeaking ? 'অডিও বন্ধ করুন' : 'অধ্যায়টি পড়ে শোনান (TTS)'}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              isSpeaking ? 'bg-[#0F5C5C] text-white' : 'hover:bg-black/5'
            }`}
          >
            {isSpeaking ? (
              <Square className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{isSpeaking ? 'থামান' : 'শুনুন'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowToc((v) => !v);
              setShowTypography(false);
              setShowBookmarks(false);
              setShowHighlights(false);
            }}
            aria-label="অধ্যায়ের তালিকা"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg hover:bg-black/5"
          >
            <List className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowHighlights((v) => !v);
              setShowToc(false);
              setShowTypography(false);
              setShowBookmarks(false);
            }}
            aria-label="হাইলাইট ও নোট"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg hover:bg-black/5"
          >
            <Highlighter className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowTypography((v) => !v);
              setShowToc(false);
              setShowBookmarks(false);
              setShowHighlights(false);
            }}
            aria-label="ফন্ট ও থিম সেটিংস"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg hover:bg-black/5"
          >
            <Type className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowBookmarks((v) => !v);
              setShowToc(false);
              setShowTypography(false);
              setShowHighlights(false);
            }}
            aria-label="বুকমার্ক"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg hover:bg-black/5"
          >
            <Bookmark className="h-4 w-4" />
          </button>
        </div>
      </header>

      {ttsMessage && (
        <div
          className="flex items-center justify-between border-b px-4 py-2 text-xs"
          style={{ backgroundColor: theme.bar, borderColor: theme.border }}
        >
          <span>{ttsMessage}</span>
          <button type="button" onClick={() => setTtsMessage(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main reader body */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* TOC Side Drawer */}
        {showToc && (
          <aside
            className="absolute left-0 top-0 bottom-0 z-20 flex w-80 max-w-full flex-col border-r shadow-xl"
            style={{ backgroundColor: theme.bar, borderColor: theme.border }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: theme.border }}
            >
              <h2 className="text-sm font-semibold">অধ্যায়ের তালিকা (TOC)</h2>
              <button
                type="button"
                onClick={() => setShowToc(false)}
                className="rounded p-1 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-2">
              {epubData.toc.map((item) => {
                const active = item.chapterIndex === chapterIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToChapter(item.chapterIndex)}
                    className={`mb-1 w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      active ? 'font-semibold bg-black/10' : 'hover:bg-black/5'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Scrollable Chapter Content */}
        <main
          ref={contentRef}
          onMouseUp={handleSelectionCapture}
          onTouchEnd={handleSelectionCapture}
          className="flex-1 overflow-auto"
        >
          <article
            className={`epub-content mx-auto max-w-3xl py-10 md:py-14 ${fontClass}`}
            style={{
              fontSize: `${settings.epubFontSize}px`,
              lineHeight: settings.epubLineHeight,
              paddingLeft: `${settings.epubMarginX}px`,
              paddingRight: `${settings.epubMarginX}px`,
            }}
          >
            {currentChapter ? (
              <div
                // Content is sanitized via DOMParser in epubService.ts (scripts, iframes, inline event handlers removed)
                dangerouslySetInnerHTML={{ __html: currentChapter.html }}
              />
            ) : (
              <p className="py-12 text-center text-sm" style={{ color: theme.muted }}>
                এই EPUB ফাইলে কোনো অধ্যায় পাওয়া যায়নি।
              </p>
            )}
          </article>

          {/* Selection floating highlight action */}
          {selectedQuote && (
            <div className="fixed bottom-16 left-1/2 z-30 flex w-[92%] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-[#272F38] bg-[#161B20] px-4 py-2.5 text-xs text-white shadow-xl">
              <span className="truncate opacity-85">&ldquo;{selectedQuote}&rdquo;</span>
              <div className="flex shrink-0 items-center gap-1.5">
                {(['yellow', 'teal', 'rose'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    onClick={() => {
                      onAddHighlight(chapterIndex, chapterLabel, selectedQuote, c);
                      setSelectedQuote('');
                      window.getSelection()?.removeAllRanges();
                      setShowHighlights(true);
                    }}
                    className={`h-5 w-5 rounded-full ${
                      c === 'yellow'
                        ? 'bg-amber-300'
                        : c === 'teal'
                          ? 'bg-teal-300'
                          : 'bg-rose-300'
                    }`}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedQuote('')}
                  className="ml-1 rounded p-1 hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Highlights & Notes Panel */}
        {showHighlights && (
          <aside
            className="absolute right-0 top-0 bottom-0 z-20 flex w-80 max-w-full flex-col border-l shadow-xl"
            style={{ backgroundColor: theme.bar, borderColor: theme.border }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: theme.border }}
            >
              <h2 className="text-sm font-semibold">হাইলাইট ও নোট</h2>
              <button
                type="button"
                onClick={() => setShowHighlights(false)}
                className="rounded p-1 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="space-y-2 border-b p-3"
              style={{ borderColor: theme.border }}
            >
              <textarea
                rows={2}
                value={selectedQuote}
                onChange={(e) => setSelectedQuote(e.target.value)}
                placeholder="যেকোনো লেখা সিলেক্ট করুন বা এখানে লিখুন..."
                className="w-full resize-none rounded-lg border px-3 py-2 text-xs focus:outline-none"
                style={{
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderColor: theme.border,
                }}
              />
              <input
                type="text"
                value={hlNote}
                onChange={(e) => setHlNote(e.target.value)}
                placeholder="ঐচ্ছিক নোট..."
                className="w-full rounded-lg border px-3 py-2 text-xs focus:outline-none"
                style={{
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderColor: theme.border,
                }}
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {(['yellow', 'teal', 'rose'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setHlColor(c)}
                      className={`h-5 w-5 rounded-full ${
                        c === 'yellow'
                          ? 'bg-amber-300'
                          : c === 'teal'
                            ? 'bg-teal-300'
                            : 'bg-rose-300'
                      } ${hlColor === c ? 'ring-2 ring-[#0F5C5C]' : ''}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  disabled={!selectedQuote.trim()}
                  onClick={() => {
                    onAddHighlight(
                      chapterIndex,
                      chapterLabel,
                      selectedQuote.trim(),
                      hlColor,
                      hlNote.trim() || undefined
                    );
                    setSelectedQuote('');
                    setHlNote('');
                  }}
                  className="rounded-lg bg-[#0F5C5C] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
                >
                  সংরক্ষণ
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-3">
              {bookHighlights.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: theme.muted }}>
                  এখনো কোনো হাইলাইট নেই।
                </p>
              ) : (
                <div className="space-y-2.5">
                  {bookHighlights.map((hl) => (
                    <div
                      key={hl.id}
                      className="rounded-lg border p-2.5"
                      style={{ borderColor: theme.border }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => goToChapter(hl.unitIndex)}
                          className="truncate text-xs font-semibold"
                        >
                          {hl.unitLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteHighlight(hl.id)}
                          className="rounded p-1 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p
                        className={`mt-1.5 rounded px-2 py-1 text-xs leading-relaxed ${SWATCH_CLASS[hl.color]}`}
                      >
                        &ldquo;{hl.quote}&rdquo;
                      </p>
                      {hl.note && (
                        <p className="mt-1 text-xs" style={{ color: theme.muted }}>
                          {hl.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Typography & Theme Panel */}
        {showTypography && (
          <aside
            className="absolute right-0 top-0 bottom-0 z-20 flex w-80 max-w-full flex-col border-l shadow-xl"
            style={{ backgroundColor: theme.bar, borderColor: theme.border }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: theme.border }}
            >
              <h2 className="text-sm font-semibold">পাঠের সেটিংস</h2>
              <button
                type="button"
                onClick={() => setShowTypography(false)}
                className="rounded p-1 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-6 overflow-auto p-4 text-sm">
              {/* Themes */}
              <div>
                <div className="mb-2 text-xs font-semibold">থিম</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['white', 'sepia', 'black'] as const).map((t) => {
                    const active = settings.epubTheme === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, epubTheme: t })}
                        className={`rounded-lg border py-2.5 text-xs font-semibold transition-transform ${
                          active ? 'ring-2 ring-[#0F5C5C] scale-[1.02]' : ''
                        }`}
                        style={{
                          backgroundColor: EPUB_THEMES[t].bg,
                          color: EPUB_THEMES[t].text,
                          borderColor: EPUB_THEMES[t].border,
                        }}
                      >
                        {EPUB_THEMES[t].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font size */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold">ফন্ট সাইজ</span>
                  <span className="tabular-nums">{toBengaliDigits(settings.epubFontSize)} px</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={28}
                  step={1}
                  value={settings.epubFontSize}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      epubFontSize: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#0F5C5C]"
                />
              </div>

              {/* Line spacing */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold">লাইন স্পেসিং</span>
                  <span className="tabular-nums">{settings.epubLineHeight.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={1.3}
                  max={2.4}
                  step={0.05}
                  value={settings.epubLineHeight}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      epubLineHeight: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#0F5C5C]"
                />
              </div>

              {/* Margin */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold">পাশের মার্জিন</span>
                  <span className="tabular-nums">{toBengaliDigits(settings.epubMarginX)} px</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={72}
                  step={4}
                  value={settings.epubMarginX}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      epubMarginX: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#0F5C5C]"
                />
              </div>

              {/* TTS Speed */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold">অডিও পড়ার গতি (TTS)</span>
                  <span className="tabular-nums">
                    {toBengaliDigits(settings.ttsRate.toFixed(2))}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.1}
                  value={settings.ttsRate}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, ttsRate: Number(e.target.value) })
                  }
                  className="w-full accent-[#0F5C5C]"
                />
              </div>

              {/* Font family */}
              <div>
                <label
                  htmlFor="epub-font-family"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  ফন্ট ফ্যামিলি
                </label>
                <select
                  id="epub-font-family"
                  value={settings.defaultFontFamily}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      defaultFontFamily: e.target.value as ReadingFontFamily,
                    })
                  }
                  className="w-full rounded-lg border px-3 py-2 text-xs focus:outline-none"
                  style={{
                    backgroundColor: theme.bg,
                    color: theme.text,
                    borderColor: theme.border,
                  }}
                >
                  <option value="solaiman-lipi">SolaimanLipi</option>
                  <option value="noto-sans-bengali">Noto Sans Bengali</option>
                  <option value="noto-serif-bengali">Noto Serif Bengali</option>
                  <option value="hind-siliguri">Hind Siliguri</option>
                  <option value="lora">Lora</option>
                </select>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: theme.muted }}>
                  যুক্তাক্ষর নমুনা: বিজ্ঞান, ক্ষমা, রাষ্ট্রীয়, সুন্দর, স্বাস্থ্য।
                </p>
              </div>
            </div>
          </aside>
        )}

        {/* Bookmarks Panel */}
        {showBookmarks && (
          <aside
            className="absolute right-0 top-0 bottom-0 z-20 flex w-80 max-w-full flex-col border-l shadow-xl"
            style={{ backgroundColor: theme.bar, borderColor: theme.border }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: theme.border }}
            >
              <h2 className="text-sm font-semibold">বুকমার্ক</h2>
              <button
                type="button"
                onClick={() => setShowBookmarks(false)}
                className="rounded p-1 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="space-y-2 border-b p-3"
              style={{ borderColor: theme.border }}
            >
              <input
                type="text"
                value={bookmarkNote}
                onChange={(e) => setBookmarkNote(e.target.value)}
                placeholder="ঐচ্ছিক নোট লিখুন..."
                className="w-full rounded-lg border px-3 py-2 text-xs focus:outline-none"
                style={{
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderColor: theme.border,
                }}
              />
              <button
                type="button"
                onClick={() => {
                  onAddBookmark(
                    chapterIndex,
                    chapterLabel,
                    bookmarkNote.trim() || undefined
                  );
                  setBookmarkNote('');
                }}
                className="w-full rounded-lg bg-[#0F5C5C] py-2 text-xs font-medium text-white hover:bg-[#0A4545]"
              >
                এই অধ্যায় বুকমার্ক করুন
              </button>
            </div>
            <div className="flex-1 overflow-auto p-3">
              {bookBookmarks.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: theme.muted }}>
                  এখনো কোনো বুকমার্ক নেই।
                </p>
              ) : (
                <div className="space-y-2">
                  {bookBookmarks.map((bm) => (
                    <div
                      key={bm.id}
                      className="flex items-start justify-between gap-2 rounded-lg border p-2.5"
                      style={{ borderColor: theme.border }}
                    >
                      <button
                        type="button"
                        onClick={() => goToChapter(bm.unitIndex)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="text-xs font-semibold">{bm.label}</div>
                        {bm.note && (
                          <div className="mt-0.5 text-xs" style={{ color: theme.muted }}>
                            {bm.note}
                          </div>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBookmark(bm.id)}
                        className="rounded p-1 hover:text-red-500"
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

      {/* Bottom chapter bar */}
      <footer
        className="flex h-14 shrink-0 items-center justify-between gap-3 border-t px-4"
        style={{ backgroundColor: theme.bar, borderColor: theme.border }}
      >
        <button
          type="button"
          disabled={chapterIndex <= 0}
          onClick={() => goToChapter(chapterIndex - 1)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium hover:bg-black/5 disabled:opacity-40 whitespace-nowrap"
        >
          <ChevronLeft className="h-4 w-4" />
          আগের অধ্যায়
        </button>

        <button
          type="button"
          onClick={() => setShowToc(true)}
          className="text-xs font-medium tabular-nums"
          style={{ color: theme.muted }}
        >
          অধ্যায় {toBengaliDigits(chapterIndex + 1)} / {toBengaliDigits(totalChapters)}
        </button>

        <button
          type="button"
          disabled={chapterIndex >= totalChapters - 1}
          onClick={() => goToChapter(chapterIndex + 1)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium hover:bg-black/5 disabled:opacity-40 whitespace-nowrap"
        >
          পরের অধ্যায়
          <ChevronRight className="h-4 w-4" />
        </button>
      </footer>
    </div>
  );
}
