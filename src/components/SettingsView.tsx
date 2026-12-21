import type { AppThemeMode, ReaderSettings, ReadingFontFamily } from '../types';
import { toBengaliDigits } from '../services/storage';

interface SettingsViewProps {
  settings: ReaderSettings;
  onUpdate: (next: ReaderSettings) => void;
  wakeLockSupported: boolean;
}

const FONT_OPTIONS: Array<{ value: ReadingFontFamily; label: string; sample: string }> = [
  {
    value: 'solaiman-lipi',
    label: 'SolaimanLipi (জনপ্রিয় বাংলা ফন্ট)',
    sample: 'আমার সোনার বাংলা — যুক্তাক্ষর পরীক্ষা: ক্ষ, জ্ঞ, ন্ত্র, স্থ্য, বিজ্ঞান',
  },
  {
    value: 'noto-sans-bengali',
    label: 'Noto Sans Bengali',
    sample: 'আমার সোনার বাংলা — যুক্তাক্ষর পরীক্ষা: ক্ষ, জ্ঞ, ন্ত্র, স্থ্য, বিজ্ঞান',
  },
  {
    value: 'noto-serif-bengali',
    label: 'Noto Serif Bengali',
    sample: 'আমার সোনার বাংলা — যুক্তাক্ষর পরীক্ষা: ক্ষ, জ্ঞ, ন্ত্র, স্থ্য, বিজ্ঞান',
  },
  {
    value: 'hind-siliguri',
    label: 'Hind Siliguri',
    sample: 'আমার সোনার বাংলা — যুক্তাক্ষর পরীক্ষা: ক্ষ, জ্ঞ, ন্ত্র, স্থ্য, বিজ্ঞান',
  },
  {
    value: 'lora',
    label: 'Lora (ইংরেজি ও দ্বিভাষিক)',
    sample: 'Typography matters when reading for hours.',
  },
];

export function SettingsView({
  settings,
  onUpdate,
  wakeLockSupported,
}: SettingsViewProps) {
  const themeOptions: Array<{ value: AppThemeMode; label: string }> = [
    { value: 'light', label: 'লাইট' },
    { value: 'dark', label: 'ডার্ক' },
    { value: 'system', label: 'সিস্টেম' },
  ];

  const sampleFontClass =
    settings.defaultFontFamily === 'solaiman-lipi'
      ? 'font-solaiman'
      : settings.defaultFontFamily === 'noto-serif-bengali'
        ? 'font-bengali-serif'
        : settings.defaultFontFamily === 'lora'
          ? 'font-lora'
          : 'font-bengali-sans';

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-10">
      <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F2F5F7] md:text-3xl">
        গ্লোবাল সেটিংস
      </h1>
      <p className="mt-1.5 text-sm text-[#526071] dark:text-[#9BA7B4]">
        থিম, ডিফল্ট SolaimanLipi বাংলা ফন্ট, অডিও পড়ার গতি এবং স্ক্রিন আচরণ নির্ধারণ করুন।
      </p>

      <div className="mt-8 divide-y divide-[#E4E7EC] rounded-2xl border border-[#E4E7EC] bg-white dark:divide-[#272F38] dark:border-[#272F38] dark:bg-[#161B20]">
        {/* Theme */}
        <section className="p-6">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
            অ্যাপ থিম (Material 3)
          </h2>
          <p className="mt-1 text-xs text-[#526071] dark:text-[#9BA7B4]">
            লাইট, ডার্ক অথবা ডিভাইসের সিস্টেম থিম বেছে নিন।
          </p>
          <div className="mt-4 inline-flex rounded-lg bg-[#E9ECEF] p-1 dark:bg-[#1D242B]">
            {themeOptions.map((opt) => {
              const active = settings.themeMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdate({ ...settings, themeMode: opt.value })}
                  className={`min-h-[38px] whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white text-[#111827] shadow-xs dark:bg-[#12161B] dark:text-[#F2F5F7]'
                      : 'text-[#526071] hover:text-[#111827] dark:text-[#9BA7B4] dark:hover:text-[#F2F5F7]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Default font */}
        <section className="p-6">
          <label
            htmlFor="default-font-select"
            className="block text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]"
          >
            ডিফল্ট পাঠের ফন্ট
          </label>
          <p className="mt-1 text-xs text-[#526071] dark:text-[#9BA7B4]">
            বাংলা টেক্সট ও যুক্তাক্ষর নিখুঁতভাবে দেখার জন্য SolaimanLipi বা Noto ফন্ট নির্বাচন করুন।
          </p>
          <select
            id="default-font-select"
            value={settings.defaultFontFamily}
            onChange={(e) =>
              onUpdate({
                ...settings,
                defaultFontFamily: e.target.value as ReadingFontFamily,
              })
            }
            className="mt-3 block w-full rounded-lg border border-[#D4D9E0] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0F5C5C] focus:outline-none dark:border-[#323C47] dark:bg-[#12161B] dark:text-[#F2F5F7]"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>

          <p
            className={`mt-4 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] px-4 py-3 text-base text-[#111827] dark:border-[#272F38] dark:bg-[#11161B] dark:text-[#F2F5F7] ${sampleFontClass}`}
          >
            {FONT_OPTIONS.find((f) => f.value === settings.defaultFontFamily)?.sample}
          </p>
        </section>

        {/* Default TTS rate */}
        <section className="p-6">
          <div className="flex items-center justify-between text-sm">
            <h2 className="font-semibold text-[#111827] dark:text-[#F2F5F7]">
              অডিও পড়ার গতি (TTS Speed)
            </h2>
            <span className="font-medium text-[#0F5C5C] tabular-nums dark:text-[#4BB3AC]">
              {toBengaliDigits(settings.ttsRate.toFixed(2))}×
            </span>
          </div>
          <p className="mt-1 text-xs text-[#526071] dark:text-[#9BA7B4]">
            PDF ও EPUB অডিও করে শোনার সময় পড়ার গতি নির্ধারণ করুন।
          </p>
          <input
            type="range"
            min={0.6}
            max={1.8}
            step={0.1}
            value={settings.ttsRate}
            onChange={(e) => onUpdate({ ...settings, ttsRate: Number(e.target.value) })}
            className="mt-3 w-full accent-[#0F5C5C]"
          />
        </section>

        {/* Toggles */}
        <section className="space-y-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                পড়ার সময় স্ক্রিন বন্ধ না হওয়া
              </h2>
              <p className="mt-1 text-xs text-[#526071] dark:text-[#9BA7B4]">
                {wakeLockSupported
                  ? 'বই খোলা থাকলে ডিসপ্লে সচল রাখবে (Screen Wake Lock API)।'
                  : 'Flutter অ্যাপে wakelock_plus দিয়ে এই ফিচারটি সম্পূর্ণ কাজ করবে।'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.keepScreenAwake}
              onClick={() =>
                onUpdate({ ...settings, keepScreenAwake: !settings.keepScreenAwake })
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                settings.keepScreenAwake
                  ? 'bg-[#0F5C5C] dark:bg-[#4BB3AC]'
                  : 'bg-[#CBD5E1] dark:bg-[#334155]'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  settings.keepScreenAwake ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                ডার্ক মোডে PDF-এর রং উল্টে দিন
              </h2>
              <p className="mt-1 text-xs text-[#526071] dark:text-[#9BA7B4]">
                রাতে পড়ার সময় সাদা পাতাকে গাঢ় করে চোখের আরাম বাড়ায়।
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.pdfInvertInDark}
              onClick={() =>
                onUpdate({ ...settings, pdfInvertInDark: !settings.pdfInvertInDark })
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                settings.pdfInvertInDark
                  ? 'bg-[#0F5C5C] dark:bg-[#4BB3AC]'
                  : 'bg-[#CBD5E1] dark:bg-[#334155]'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  settings.pdfInvertInDark ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Privacy statement */}
        <section className="p-6">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
            অফলাইন প্রাইভেসি
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#526071] dark:text-[#9BA7B4]">
            ReadEase কোনো বই, হাইলাইট বা পড়ার ইতিহাস সার্ভারে পাঠায় না। সব ডেটা কেবল
            আপনার ডিভাইসেই সংরক্ষিত থাকে।
          </p>
        </section>
      </div>
    </div>
  );
}
