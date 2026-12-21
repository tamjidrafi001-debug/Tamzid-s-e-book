import { Check, Copy, Download } from 'lucide-react';
import { useState } from 'react';

const PRIVACY_POLICY_BN = `প্রাইভেসি পলিসি — ReadEase
সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬

ReadEase একটি সম্পূর্ণ অফলাইন ই-বুক রিডার (PDF ও EPUB)। আমরা আপনার গোপনীয়তাকে সর্বোচ্চ গুরুত্ব দিই।

১. কোনো ডেটা সংগ্রহ করা হয় না
ReadEase কোনো ব্যক্তিগত তথ্য, নাম, ইমেইল, লোকেশন, ডিভাইস আইডি, রিডিং হিস্টোরি বা অ্যানালিটিক্স সংগ্রহ করে না। অ্যাপটিতে কোনো থার্ড-পার্টি ট্র্যাকার, বিজ্ঞাপন SDK বা সার্ভার সংযোগ নেই।

২. ইন্টারনেট পারমিশন নেই
Android সংস্করণে কোনো INTERNET পারমিশন যোগ করা হয়নি। আপনার বই, বুকমার্ক ও পাঠের অগ্রগতি কখনোই আপনার ডিভাইসের বাইরে পাঠানো হয় না।

৩. ফাইল অ্যাক্সেস
আপনি নিজে যে PDF বা EPUB ফাইল বেছে নেন, ReadEase শুধুমাত্র সেটি পড়ার জন্য অস্থায়ী বা স্থায়ী (Android persistable URI) রিড-অনলি পারমিশন ব্যবহার করে। মূল ফাইল কপি করা হয় না। শুধুমাত্র বইয়ের নাম, শেষ পড়া পৃষ্ঠা/অধ্যায়, বুকমার্ক ও PDF-এর ছোট কভার থাম্বনেইল আপনার ডিভাইসের লোকাল স্টোরেজে (Hive) সংরক্ষিত থাকে।

৪. ডেটা মুছে ফেলা
অ্যাপ থেকে কোনো বই মুছে ফেললে তার মেটাডেটা, কভার থাম্বনেইল ও বুকমার্ক তাৎক্ষণিকভাবে মুছে যাবে এবং URI পারমিশন বাতিল হবে। অ্যাপ আনইনস্টল করলে সমস্ত লোকাল ডেটা সম্পূর্ণ মুছে যায়।

৫. শিশুদের গোপনীয়তা
অ্যাপটি কোনো তথ্য সংগ্রহ না করায় এটি সকল বয়সের ব্যবহারকারীর জন্য নিরাপদ।

৬. যোগাযোগ
যেকোনো প্রশ্ন থাকলে যোগাযোগ করুন: [আপনার-ইমেইল@example.com]`;

const PRIVACY_POLICY_EN = `Privacy Policy — ReadEase
Last updated: December 2026

ReadEase is a 100% offline PDF and EPUB e-book reader. Your privacy is fundamental to our design.

1. No Data Collection
ReadEase does not collect, store, or transmit any personal information, usage analytics, crash reports, advertising IDs, or reading history. There are no third-party SDKs, trackers, or backend servers.

2. Offline by Design
The Android build declares no INTERNET permission. Your documents, bookmarks, and preferences never leave your device.

3. Local File Access
ReadEase only opens PDF and EPUB files you explicitly select using system file pickers (Android Storage Access Framework persistable read-only URI / iOS document picker). Source books are not copied into app storage. Only lightweight metadata (title, file reference, last read position, bookmarks, and optional small PDF page-1 cover thumbnails) is stored locally on your device using Hive.

4. Data Deletion
Removing a book from ReadEase deletes its local metadata, bookmarks, and cover thumbnail immediately and releases the associated persistable URI permission. Uninstalling the app removes all local app data permanently.

5. Children's Privacy
Because ReadEase collects zero data, it is safe for users of all ages.

6. Contact
If you have questions about this policy, contact: [your-email@example.com]`;

function downloadBrandPng(kind: 'icon' | 'splash') {
  const size = kind === 'icon' ? 1024 : 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (kind === 'icon') {
    ctx.fillStyle = '#0F5C5C';
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#0F5C5C';
    const r = Math.round(size * 0.22);
    const pad = Math.round(size * 0.14);
    const w = size - pad * 2;
    ctx.beginPath();
    ctx.roundRect(pad, pad, w, w, r);
    ctx.fill();
  }

  // Minimalist open-book geometric mark in crisp white
  const cx = size / 2;
  const cy = size / 2;
  const s = kind === 'icon' ? 1 : 0.42;

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.round(38 * s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Left page
  ctx.beginPath();
  ctx.moveTo(cx, cy - 135 * s);
  ctx.quadraticCurveTo(cx - 120 * s, cy - 190 * s, cx - 255 * s, cy - 135 * s);
  ctx.lineTo(cx - 255 * s, cy + 160 * s);
  ctx.quadraticCurveTo(cx - 120 * s, cy + 115 * s, cx, cy + 170 * s);
  ctx.stroke();

  // Right page
  ctx.beginPath();
  ctx.moveTo(cx, cy - 135 * s);
  ctx.quadraticCurveTo(cx + 120 * s, cy - 190 * s, cx + 255 * s, cy - 135 * s);
  ctx.lineTo(cx + 255 * s, cy + 160 * s);
  ctx.quadraticCurveTo(cx + 120 * s, cy + 115 * s, cx, cy + 170 * s);
  ctx.stroke();

  // Center spine + subtle bookmark notch
  ctx.beginPath();
  ctx.moveTo(cx, cy - 135 * s);
  ctx.lineTo(cx, cy + 170 * s);
  ctx.stroke();

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = kind === 'icon' ? 'readease_icon.png' : 'readease_splash.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function ReleaseGuideView() {
  const [section, setSection] = useState<'android' | 'ios' | 'privacy' | 'assets'>(
    'android'
  );
  const [policyLang, setPolicyLang] = useState<'bn' | 'en'>('bn');
  const [copiedPolicy, setCopiedPolicy] = useState(false);

  const policyText = policyLang === 'bn' ? PRIVACY_POLICY_BN : PRIVACY_POLICY_EN;

  const copyPolicy = async () => {
    try {
      await navigator.clipboard.writeText(policyText);
      setCopiedPolicy(true);
      setTimeout(() => setCopiedPolicy(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-8 md:py-10">
      <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F2F5F7] md:text-3xl">
        রিলিজ বিল্ড, আইকন ও প্রাইভেসি পলিসি
      </h1>
      <p className="mt-1.5 text-sm text-[#526071] dark:text-[#9BA7B4]">
        Google Play ও Apple App Store-এ প্রকাশের জন্য ধাপে ধাপে নির্দেশিকা এবং প্রস্তুত প্রাইভেসি পলিসি।
      </p>

      {/* Segmented switcher */}
      <div className="mt-6 flex flex-wrap gap-1 rounded-xl bg-[#E9ECEF] p-1 dark:bg-[#1D242B]">
        {(
          [
            { id: 'android', label: 'Android AAB' },
            { id: 'ios', label: 'iOS Xcode' },
            { id: 'privacy', label: 'প্রাইভেসি পলিসি' },
            { id: 'assets', label: 'আইকন ও স্প্ল্যাশ' },
          ] as const
        ).map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`min-h-[38px] whitespace-nowrap rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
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

      <div className="mt-6 rounded-2xl border border-[#E4E7EC] bg-white p-6 dark:border-[#272F38] dark:bg-[#161B20] md:p-8">
        {section === 'android' && (
          <div className="space-y-6 text-sm leading-relaxed text-[#374151] dark:text-[#CBD5E1]">
            <div>
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F2F5F7]">
                ১. রিলিজ Keystore তৈরি করুন
              </h2>
              <p className="mt-1.5">
                নিচের কমান্ডটি চালিয়ে একটি আপলোড keystore তৈরি করুন এবং পাসওয়ার্ড নিরাপদ স্থানে সংরক্ষণ করুন।
              </p>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0F1419] p-4 font-mono text-xs text-[#E6EDF3]">
{`keytool -genkey -v -keystore ~/upload-keystore.jks \\
  -keyalg RSA -keysize 2048 -validity 10000 -alias upload`}
              </pre>
            </div>

            <div>
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F2F5F7]">
                ২. android/key.properties ফাইল তৈরি করুন
              </h2>
              <p className="mt-1.5">
                এই ফাইলটি কখনো Git-এ কমিট করবেন না (.gitignore-এ যোগ করুন)।
              </p>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0F1419] p-4 font-mono text-xs text-[#E6EDF3]">
{`storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=upload
storeFile=/Users/you/upload-keystore.jks`}
              </pre>
            </div>

            <div>
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F2F5F7]">
                ৩. android/app/build.gradle.kts-এ signingConfig যুক্ত করুন
              </h2>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0F1419] p-4 font-mono text-xs text-[#E6EDF3]">
{`import java.util.Properties
import java.io.FileInputStream

val keystoreProperties = Properties()
val keystorePropertiesFile = rootProject.file("key.properties")
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(FileInputStream(keystorePropertiesFile))
}

android {
    signingConfigs {
        create("release") {
            keyAlias = keystoreProperties.getProperty("keyAlias")
            keyPassword = keystoreProperties.getProperty("keyPassword")
            storeFile = keystoreProperties.getProperty("storeFile")?.let { file(it) }
            storePassword = keystoreProperties.getProperty("storePassword")
        }
    }
    buildTypes {
        getByName("release") {
            signingConfig = signingConfigs.getByName("release")
            isMinifyEnabled = true
            isShrinkResources = true
        }
    }
}`}
              </pre>
            </div>

            <div>
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F2F5F7]">
                ৪. Signed Release AAB বিল্ড করুন
              </h2>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0F1419] p-4 font-mono text-xs text-[#E6EDF3]">
{`flutter clean
flutter pub get
dart run flutter_launcher_icons
dart run flutter_native_splash:create
flutter build appbundle --release`}
              </pre>
              <p className="mt-2 text-xs text-[#526071] dark:text-[#9BA7B4]">
                আউটপুট ফাইল: <code className="font-mono">build/app/outputs/bundle/release/app-release.aab</code> — এটি Google Play Console-এর Production/Internal testing-এ আপলোড করুন।
              </p>
            </div>
          </div>
        )}

        {section === 'ios' && (
          <div className="space-y-5 text-sm leading-relaxed text-[#374151] dark:text-[#CBD5E1]">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F2F5F7]">
              iOS Xcode আর্কাইভ ও App Store Connect ধাপসমূহ
            </h2>
            <ol className="list-decimal space-y-3 pl-5">
              <li>
                Mac-এ প্রজেক্ট ফোল্ডারে গিয়ে নির্ভরতা আপডেট করুন:
                <pre className="mt-2 overflow-x-auto rounded-lg bg-[#0F1419] p-3 font-mono text-xs text-[#E6EDF3]">
{`flutter pub get
cd ios && pod install && cd ..
flutter build ios --release --no-codesign`}
                </pre>
              </li>
              <li>
                Xcode-এ <code className="font-mono">ios/Runner.xcworkspace</code> খুলুন (কখনো <code>.xcodeproj</code> নয়)।
              </li>
              <li>
                বাম প্যানেলে <strong>Runner</strong> সিলেক্ট করে <strong>Signing &amp; Capabilities</strong> ট্যাবে আপনার Apple Developer Team এবং ইউনিক <strong>Bundle Identifier</strong> (যেমন: <code>com.yourname.readease</code>) দিন।
              </li>
              <li>
                <strong>General</strong> ট্যাবে অ্যাপের Version (<code>1.0.0</code>) ও Build (<code>1</code>) যাচাই করুন এবং Deployment Target ন্যূনতম <code>iOS 13.0</code> রাখুন।
              </li>
              <li>
                উপরের ডিভাইস সিলেক্টরে <strong>Any iOS Device (arm64)</strong> বেছে নিন।
              </li>
              <li>
                মেনু থেকে <strong>Product → Archive</strong> ক্লিক করুন। আর্কাইভ শেষ হলে Organizer উইন্ডো খুলবে।
              </li>
              <li>
                <strong>Distribute App → App Store Connect → Upload</strong> নির্বাচন করে TestFlight ও App Store পর্যালোচনার জন্য আপলোড করুন।
              </li>
            </ol>
          </div>
        )}

        {section === 'privacy' && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-lg bg-[#E9ECEF] p-1 dark:bg-[#1D242B]">
                <button
                  type="button"
                  onClick={() => setPolicyLang('bn')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    policyLang === 'bn'
                      ? 'bg-white text-[#111827] shadow-xs dark:bg-[#12161B] dark:text-[#F2F5F7]'
                      : 'text-[#526071] dark:text-[#9BA7B4]'
                  }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setPolicyLang('en')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    policyLang === 'en'
                      ? 'bg-white text-[#111827] shadow-xs dark:bg-[#12161B] dark:text-[#F2F5F7]'
                      : 'text-[#526071] dark:text-[#9BA7B4]'
                  }`}
                >
                  English
                </button>
              </div>

              <button
                type="button"
                onClick={copyPolicy}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4D9E0] px-3.5 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F3F5F7] dark:border-[#323C47] dark:text-[#F2F5F7] dark:hover:bg-[#222A33]"
              >
                {copiedPolicy ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    কপি হয়েছে
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    পলিসি কপি করুন
                  </>
                )}
              </button>
            </div>

            <pre className="whitespace-pre-wrap rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-5 font-sans text-sm leading-relaxed text-[#111827] dark:border-[#272F38] dark:bg-[#11161B] dark:text-[#E6EDF3]">
              {policyText}
            </pre>
            <p className="mt-3 text-xs text-[#526071] dark:text-[#9BA7B4]">
              Google Play Data Safety ফর্মে &ldquo;No data collected&rdquo; এবং App Store Privacy Nutrition Label-এ &ldquo;Data Not Collected&rdquo; নির্বাচন করুন।
            </p>
          </div>
        )}

        {section === 'assets' && (
          <div className="grid gap-8 md:grid-cols-2">
            {/* App icon preview */}
            <div className="flex flex-col items-center rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-6 text-center dark:border-[#272F38] dark:bg-[#12161B]">
              <svg
                width="112"
                height="112"
                viewBox="0 0 1024 1024"
                className="rounded-3xl shadow-md"
                role="img"
                aria-label="ReadEase App Icon Preview"
              >
                <rect width="1024" height="1024" rx="220" fill="#0F5C5C" />
                <g
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="42"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M512 377 Q392 322 257 377 L257 672 Q392 627 512 682" />
                  <path d="M512 377 Q632 322 767 377 L767 672 Q632 627 512 682" />
                  <line x1="512" y1="377" x2="512" y2="682" />
                </g>
              </svg>
              <h3 className="mt-4 text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                অ্যাপ আইকন (1024×1024 PNG)
              </h3>
              <p className="mt-1 text-xs text-[#526071] dark:text-[#9BA7B4]">
                assets/icon/readease_icon.png হিসেবে ব্যবহার করুন।
              </p>
              <button
                type="button"
                onClick={() => downloadBrandPng('icon')}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0F5C5C] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A4545] dark:bg-[#4BB3AC] dark:text-[#0B1414]"
              >
                <Download className="h-3.5 w-3.5" />
                আইকন ডাউনলোড
              </button>
            </div>

            {/* Splash preview */}
            <div className="flex flex-col items-center rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-6 text-center dark:border-[#272F38] dark:bg-[#12161B]">
              <div className="flex h-28 w-48 flex-col items-center justify-center rounded-xl border border-[#E4E7EC] bg-white shadow-sm dark:border-[#272F38] dark:bg-[#0E1114]">
                <svg
                  width="44"
                  height="44"
                  viewBox="0 0 1024 1024"
                  className="rounded-xl"
                  role="img"
                  aria-label="ReadEase Splash Preview"
                >
                  <rect width="1024" height="1024" rx="220" fill="#0F5C5C" />
                  <g
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="48"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M512 377 Q392 322 257 377 L257 672 Q392 627 512 682" />
                    <path d="M512 377 Q632 322 767 377 L767 672 Q632 627 512 682" />
                    <line x1="512" y1="377" x2="512" y2="682" />
                  </g>
                </svg>
                <span className="mt-2 text-xs font-bold tracking-tight text-[#111827] dark:text-[#F2F5F7]">
                  ReadEase
                </span>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-[#111827] dark:text-[#F2F5F7]">
                স্প্ল্যাশ মার্ক (512×512 PNG)
              </h3>
              <p className="mt-1 text-xs text-[#526071] dark:text-[#9BA7B4]">
                assets/icon/readease_splash.png হিসেবে সেভ করুন।
              </p>
              <button
                type="button"
                onClick={() => downloadBrandPng('splash')}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#D4D9E0] px-4 py-2 text-xs font-medium text-[#111827] hover:bg-[#ECEFF3] dark:border-[#323C47] dark:text-[#F2F5F7] dark:hover:bg-[#1E252D]"
              >
                <Download className="h-3.5 w-3.5" />
                স্প্ল্যাশ ডাউনলোড
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
