import { Check, Copy, Download, FileCode, Folder } from 'lucide-react';
import { useState } from 'react';
import {
  downloadFlutterProjectZip,
  FLUTTER_PROJECT_FILES,
} from '../data/flutterProject';
import type { FlutterProjectFile } from '../types';

const CATEGORY_LABELS: Record<FlutterProjectFile['category'], string> = {
  config: 'কনফিগ',
  models: 'lib/models',
  services: 'lib/services',
  widgets: 'lib/widgets',
  screens: 'lib/screens',
  native: 'Android / iOS',
  assets: 'assets/fonts',
};

const CATEGORY_ORDER: FlutterProjectFile['category'][] = [
  'config',
  'models',
  'services',
  'widgets',
  'screens',
  'native',
  'assets',
];

export function FlutterCodeView() {
  const [selectedPath, setSelectedPath] = useState(
    FLUTTER_PROJECT_FILES.find((f) => f.path === 'pubspec.yaml')?.path ??
      FLUTTER_PROJECT_FILES[0].path
  );
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const activeFile =
    FLUTTER_PROJECT_FILES.find((f) => f.path === selectedPath) ??
    FLUTTER_PROJECT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback omitted in restricted sandbox
    }
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadFlutterProjectZip();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F2F5F7] md:text-3xl">
            Flutter প্রজেক্ট সোর্স কোড
          </h1>
          <p className="mt-1.5 text-sm text-[#526071] dark:text-[#9BA7B4]">
            Riverpod, Hive (ম্যানুয়াল TypeAdapter), Material 3, Android persistable URI ও বাংলা ফন্টসহ সম্পূর্ণ {FLUTTER_PROJECT_FILES.length}টি ফাইল।
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloading}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0F5C5C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4545] disabled:opacity-60 whitespace-nowrap dark:bg-[#4BB3AC] dark:text-[#0B1414] dark:hover:bg-[#3CA099]"
        >
          <Download className="h-4 w-4" />
          {downloading ? 'ZIP তৈরি হচ্ছে...' : 'সম্পূর্ণ প্রজেক্ট (.zip)'}
        </button>
      </div>

      <div className="grid min-h-[620px] overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white dark:border-[#272F38] dark:bg-[#161B20] lg:grid-cols-12">
        {/* File Tree */}
        <aside className="max-h-72 overflow-auto border-b border-[#E4E7EC] bg-[#FAFBFD] p-3 dark:border-[#272F38] dark:bg-[#12161B] lg:col-span-4 lg:max-h-[760px] lg:border-r lg:border-b-0 xl:col-span-3">
          {CATEGORY_ORDER.map((category) => {
            const items = FLUTTER_PROJECT_FILES.filter(
              (f) => f.category === category
            );
            if (items.length === 0) return null;

            return (
              <div key={category} className="mb-4 last:mb-0">
                <div className="mb-1.5 flex items-center gap-1.5 px-2 text-xs font-semibold text-[#526071] dark:text-[#9BA7B4]">
                  <Folder className="h-3.5 w-3.5 shrink-0" />
                  <span>{CATEGORY_LABELS[category]}</span>
                </div>
                <div className="space-y-0.5">
                  {items.map((file) => {
                    const active = file.path === activeFile.path;
                    const shortName = file.path.split('/').pop() ?? file.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-[#E8F3F2] font-semibold text-[#0F5C5C] dark:bg-[#173332] dark:text-[#4BB3AC]'
                            : 'text-[#374151] hover:bg-[#EEF1F4] dark:text-[#CBD5E1] dark:hover:bg-[#1D242C]'
                        }`}
                      >
                        <FileCode className="h-3.5 w-3.5 shrink-0 opacity-80" />
                        <span className="truncate font-mono">{shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* Code Viewer */}
        <section className="flex min-w-0 flex-col lg:col-span-8 xl:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] px-4 py-3 dark:border-[#272F38]">
            <div className="min-w-0">
              <div className="truncate font-mono text-xs font-semibold text-[#111827] dark:text-[#F2F5F7]">
                {activeFile.path}
              </div>
              <p className="mt-0.5 text-xs text-[#526071] dark:text-[#9BA7B4]">
                {activeFile.descriptionBn}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4D9E0] px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F3F5F7] whitespace-nowrap dark:border-[#323C47] dark:text-[#F2F5F7] dark:hover:bg-[#222A33]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  কপি হয়েছে
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  কপি করুন
                </>
              )}
            </button>
          </div>

          <div className="max-h-[680px] flex-1 overflow-auto bg-[#0F1419] p-4 text-[12.5px] leading-relaxed text-[#E6EDF3]">
            <pre className="font-mono whitespace-pre">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
