import type { FlutterProjectFile } from '../types';

export const FLUTTER_CONFIG_AND_NATIVE_FILES: FlutterProjectFile[] = [
  {
    path: 'pubspec.yaml',
    language: 'yaml',
    category: 'config',
    descriptionBn: 'সকল প্যাকেজ, বাংলা ফন্ট (Noto Sans Bengali), অ্যাপ আইকন ও স্প্ল্যাশ স্ক্রিন কনফিগারেশন',
    content: `name: readease
description: "ReadEase — Offline-first Bengali & English PDF/EPUB e-book reader."
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: ^3.5.0

dependencies:
  flutter:
    sdk: flutter
  flutter_localizations:
    sdk: flutter

  # State management
  flutter_riverpod: ^2.6.1

  # Local storage (fast NoSQL, no codegen required with manual adapters)
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  path_provider: ^2.1.5
  path: ^1.9.1

  # File picking & utilities
  file_picker: ">=8.1.7 <11.0.0"
  uuid: ^4.5.1
  wakelock_plus: ^1.2.10

  # PDF reader (paged & continuous scroll, zoom, search, page rendering)
  pdfrx: ^1.0.99

  # Pure-Dart EPUB archive & XML parsing (no epubx image/archive conflict)
  archive: ">=3.6.0 <5.0.0"
  xml: ">=6.5.0 <8.0.0"
  flutter_html: ^3.0.0

  cupertino_icons: ^1.0.8

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^5.0.0
  flutter_launcher_icons: ^0.14.3
  flutter_native_splash: ^2.4.4

flutter:
  uses-material-design: true

  assets:
    - assets/icon/

  fonts:
    - family: NotoSansBengali
      fonts:
        - asset: assets/fonts/NotoSansBengali-Regular.ttf
          weight: 400
        - asset: assets/fonts/NotoSansBengali-Medium.ttf
          weight: 500
        - asset: assets/fonts/NotoSansBengali-SemiBold.ttf
          weight: 600
        - asset: assets/fonts/NotoSansBengali-Bold.ttf
          weight: 700
    - family: NotoSerifBengali
      fonts:
        - asset: assets/fonts/NotoSerifBengali-Regular.ttf
          weight: 400
        - asset: assets/fonts/NotoSerifBengali-Bold.ttf
          weight: 700

# Run: dart run flutter_launcher_icons
flutter_launcher_icons:
  android: true
  ios: true
  image_path: "assets/icon/readease_icon.png"
  adaptive_icon_background: "#0F5C5C"
  adaptive_icon_foreground: "assets/icon/readease_icon_foreground.png"
  min_sdk_android: 21

# Run: dart run flutter_native_splash:create
flutter_native_splash:
  color: "#F7F8FA"
  color_dark: "#0E1114"
  image: assets/icon/readease_splash.png
  android_12:
    image: assets/icon/readease_splash.png
    color: "#F7F8FA"
    color_dark: "#0E1114"
`,
  },
  {
    path: 'android/app/src/main/AndroidManifest.xml',
    language: 'xml',
    category: 'native',
    descriptionBn: 'Android ম্যানিফেস্ট — কোনো ইন্টারনেট পারমিশন নেই (১০০% অফলাইন প্রাইভেসি)',
    content: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Note: Deliberately NO INTERNET permission. ReadEase works 100% offline. -->

    <application
        android:label="ReadEase"
        android:name="\${applicationName}"
        android:icon="@mipmap/ic_launcher"
        android:allowBackup="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:taskAffinity=""
            android:theme="@style/LaunchTheme"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:windowSoftInputMode="adjustResize">

            <meta-data
                android:name="io.flutter.embedding.android.NormalTheme"
                android:resource="@style/NormalTheme" />

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- Allow opening PDF / EPUB directly from file manager -->
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="application/pdf" />
                <data android:mimeType="application/epub+zip" />
            </intent-filter>
        </activity>

        <meta-data
            android:name="flutterEmbedding"
            android:value="2" />
    </application>
</manifest>
`,
  },
  {
    path: 'android/app/src/main/kotlin/com/readease/readease/MainActivity.kt',
    language: 'kotlin',
    category: 'native',
    descriptionBn: 'Android Persistable URI Permission ও কন্টেন্ট URI পড়ার জন্য নেটিভ MethodChannel',
    content: `package com.readease.readease

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val CHANNEL = "com.readease.app/persistable_uri"
    private val PICK_DOC_REQUEST = 40921
    private var pendingPickResult: MethodChannel.Result? = null

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, CHANNEL)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "pickPersistableDocument" -> {
                        if (pendingPickResult != null) {
                            result.error("BUSY", "Another file picker is already active.", null)
                            return@setMethodCallHandler
                        }
                        pendingPickResult = result
                        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "*/*"
                            putExtra(
                                Intent.EXTRA_MIME_TYPES,
                                arrayOf("application/pdf", "application/epub+zip", "application/octet-stream")
                            )
                            addFlags(
                                Intent.FLAG_GRANT_READ_URI_PERMISSION or
                                    Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION
                            )
                        }
                        startActivityForResult(intent, PICK_DOC_REQUEST)
                    }

                    "isUriReadable" -> {
                        val uriString = call.argument<String>("uri")
                        if (uriString.isNullOrBlank()) {
                            result.success(false)
                            return@setMethodCallHandler
                        }
                        try {
                            val uri = Uri.parse(uriString)
                            contentResolver.openInputStream(uri)?.use { stream ->
                                // Peek a single byte to verify permission & file existence
                                stream.read()
                            } != null
                            result.success(true)
                        } catch (_: Exception) {
                            result.success(false)
                        }
                    }

                    "readUriBytes" -> {
                        val uriString = call.argument<String>("uri")
                        if (uriString.isNullOrBlank()) {
                            result.error("INVALID_URI", "URI is empty.", null)
                            return@setMethodCallHandler
                        }
                        try {
                            val uri = Uri.parse(uriString)
                            val bytes = contentResolver.openInputStream(uri)?.use { it.readBytes() }
                            if (bytes == null) {
                                result.error("FILE_NOT_FOUND", "Unable to open input stream.", null)
                            } else {
                                result.success(bytes)
                            }
                        } catch (e: Exception) {
                            result.error("READ_ERROR", e.localizedMessage, null)
                        }
                    }

                    "releasePersistableUri" -> {
                        val uriString = call.argument<String>("uri")
                        try {
                            if (!uriString.isNullOrBlank()) {
                                val uri = Uri.parse(uriString)
                                contentResolver.releasePersistableUriPermission(
                                    uri,
                                    Intent.FLAG_GRANT_READ_URI_PERMISSION
                                )
                            }
                            result.success(true)
                        } catch (_: Exception) {
                            result.success(false)
                        }
                    }

                    else -> result.notImplemented()
                }
            }
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != PICK_DOC_REQUEST) return

        val callback = pendingPickResult
        pendingPickResult = null
        if (callback == null) return

        if (resultCode != Activity.RESULT_OK || data?.data == null) {
            callback.success(null)
            return
        }

        val uri: Uri = data.data!!
        val flags = data.flags and Intent.FLAG_GRANT_READ_URI_PERMISSION
        try {
            contentResolver.takePersistableUriPermission(
                uri,
                if (flags != 0) flags else Intent.FLAG_GRANT_READ_URI_PERMISSION
            )
        } catch (_: SecurityException) {
            // Some providers do not support persistable permissions; still return URI
        }

        var displayName = "document"
        var sizeBytes = 0L
        contentResolver.query(uri, null, null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) {
                val nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                val sizeIndex = cursor.getColumnIndex(OpenableColumns.SIZE)
                if (nameIndex >= 0) displayName = cursor.getString(nameIndex) ?: displayName
                if (sizeIndex >= 0) sizeBytes = cursor.getLong(sizeIndex)
            }
        }

        callback.success(
            mapOf(
                "uri" to uri.toString(),
                "name" to displayName,
                "size" to sizeBytes,
                "mimeType" to (contentResolver.getType(uri) ?: "")
            )
        )
    }
}
`,
  },
  {
    path: 'ios/Runner/Info.plist',
    language: 'plist',
    category: 'native',
    descriptionBn: 'iOS Info.plist — PDF ও EPUB ফাইল সাপোর্ট এবং ইন-প্লেস ডকুমেন্ট ওপেনিং',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>$(DEVELOPMENT_LANGUAGE)</string>
    <key>CFBundleDisplayName</key>
    <string>ReadEase</string>
    <key>CFBundleExecutable</key>
    <string>$(EXECUTABLE_NAME)</string>
    <key>CFBundleIdentifier</key>
    <string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>readease</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>$(FLUTTER_BUILD_NAME)</string>
    <key>CFBundleVersion</key>
    <string>$(FLUTTER_BUILD_NUMBER)</string>
    <key>LSRequiresIPhoneOS</key>
    <true/>
    <key>UILaunchStoryboardName</key>
    <string>LaunchScreen</string>
    <key>UIMainStoryboardFile</key>
    <string>Main</string>
    <key>LSSupportsOpeningDocumentsInPlace</key>
    <true/>
    <key>UISupportsDocumentBrowser</key>
    <false/>
    <key>UIFileSharingEnabled</key>
    <false/>
    <key>CFBundleDocumentTypes</key>
    <array>
        <dict>
            <key>CFBundleTypeName</key>
            <string>PDF Document</string>
            <key>LSHandlerRank</key>
            <string>Alternate</string>
            <key>LSItemContentTypes</key>
            <array>
                <string>com.adobe.pdf</string>
            </array>
        </dict>
        <dict>
            <key>CFBundleTypeName</key>
            <string>EPUB Publication</string>
            <key>LSHandlerRank</key>
            <string>Alternate</string>
            <key>LSItemContentTypes</key>
            <array>
                <string>org.idpf.epub-container</string>
            </array>
        </dict>
    </array>
    <key>UISupportedInterfaceOrientations</key>
    <array>
        <string>UIInterfaceOrientationPortrait</string>
        <string>UIInterfaceOrientationLandscapeLeft</string>
        <string>UIInterfaceOrientationLandscapeRight</string>
    </array>
</dict>
</plist>
`,
  },
  {
    path: 'assets/fonts/README.md',
    language: 'markdown',
    category: 'assets',
    descriptionBn: 'Noto Sans Bengali ও Noto Serif Bengali ফন্ট যুক্ত করার নির্দেশিকা',
    content: `# Bengali Font Assets Setup

Download the static TTF files from Google Fonts and place them in \`assets/fonts/\`:

- \`NotoSansBengali-Regular.ttf\`
- \`NotoSansBengali-Medium.ttf\`
- \`NotoSansBengali-SemiBold.ttf\`
- \`NotoSansBengali-Bold.ttf\`
- \`NotoSerifBengali-Regular.ttf\`
- \`NotoSerifBengali-Bold.ttf\`

## Why Static TTF?
Flutter's HarfBuzz text shaper renders Bengali conjuncts (যুক্তাক্ষর যেমন: ক্ষ, জ্ঞ, ত্ত, ন্ত্র, স্থ্য) accurately across Android and iOS when using static weight TTFs declared in \`pubspec.yaml\`.

Alternatively, you can bundle **SolaimanLipi.ttf** and add a matching family entry under \`flutter.fonts\` in \`pubspec.yaml\`.

## App Icon & Splash Assets
Place these PNG files in \`assets/icon/\` (you can download them directly from ReadEase's **রিলিজ ও পলিসি** tab):
- \`readease_icon.png\` (1024×1024)
- \`readease_icon_foreground.png\` (1024×1024 transparent PNG for Android adaptive icon)
- \`readease_splash.png\` (512×512 centered mark)

Then run:
\`\`\`bash
dart run flutter_launcher_icons
dart run flutter_native_splash:create
\`\`\`
`,
  },
  {
    path: '.github/workflows/build_release.yml',
    language: 'yaml',
    category: 'config',
    descriptionBn: 'GitHub Actions — push বা manual ক্লিকেই স্বয়ংক্রিয়ভাবে Android APK ও AAB বিল্ড করে ডাউনলোডের ব্যবস্থা করে',
    content: `name: Build & Release ReadEase APK

on:
  workflow_dispatch:
  push:
    branches:
      - main
    tags:
      - 'v*'

permissions:
  contents: write

jobs:
  build-android:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Java 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Set up Flutter
        uses: subosito/flutter-action@v2
        with:
          channel: 'stable'
          cache: true

      - name: Generate icon & splash assets if missing
        run: |
          mkdir -p assets/icon assets/fonts
          python3 - <<'PY'
          import os, struct, zlib
          def make_png(path, w, h, bg, fg):
              if os.path.exists(path):
                  return
              rows = []
              for y in range(h):
                  row = bytearray([0])
                  for x in range(w):
                      cx, cy = abs(x - w/2), abs(y - h/2)
                      in_book = (cx < w*0.26 and cy < h*0.18) and (cx > w*0.015 or cy > h*0.15)
                      in_border = in_book and (cx > w*0.22 or cy > h*0.14 or cx < w*0.04)
                      row.extend(fg if in_border else bg)
                  rows.append(bytes(row))
              raw = zlib.compress(b''.join(rows), 9)
              def chunk(t, d):
                  return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
              with open(path, 'wb') as f:
                  f.write(b'\\x89PNG\\r\\n\\x1a\\n')
                  f.write(chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)))
                  f.write(chunk(b'IDAT', raw))
                  f.write(chunk(b'IEND', b''))
          teal = (15, 92, 92, 255)
          white = (255, 255, 255, 255)
          trans = (0, 0, 0, 0)
          make_png('assets/icon/readease_icon.png', 512, 512, teal, white)
          make_png('assets/icon/readease_icon_foreground.png', 512, 512, trans, white)
          make_png('assets/icon/readease_splash.png', 512, 512, teal, white)
          PY

      - name: Download Bengali fonts if missing
        run: |
          mkdir -p assets/fonts
          download_font() {
            local file="$1" url="$2"
            if [ ! -s "$file" ]; then
              curl -fsSL "$url" -o "$file" || true
            fi
          }
          download_font assets/fonts/NotoSansBengali-Regular.ttf "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansBengali/NotoSansBengali-Regular.ttf"
          download_font assets/fonts/NotoSansBengali-Medium.ttf "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansBengali/NotoSansBengali-Medium.ttf"
          download_font assets/fonts/NotoSansBengali-SemiBold.ttf "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansBengali/NotoSansBengali-SemiBold.ttf"
          download_font assets/fonts/NotoSansBengali-Bold.ttf "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansBengali/NotoSansBengali-Bold.ttf"
          download_font assets/fonts/NotoSerifBengali-Regular.ttf "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSerifBengali/NotoSerifBengali-Regular.ttf"
          download_font assets/fonts/NotoSerifBengali-Bold.ttf "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSerifBengali/NotoSerifBengali-Bold.ttf"

      - name: Install dependencies
        run: flutter pub get

      - name: Generate launcher icons & splash screen
        run: |
          dart run flutter_launcher_icons || true
          dart run flutter_native_splash:create || true

      - name: Build Android APK (Release)
        run: flutter build apk --release

      - name: Build Android App Bundle (AAB)
        run: flutter build appbundle --release

      - name: Upload Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: ReadEase-Android-App
          path: |
            build/app/outputs/flutter-apk/app-release.apk
            build/app/outputs/bundle/release/app-release.aab

      - name: Publish GitHub Release
        if: startsWith(github.ref, 'refs/tags/v')
        uses: softprops/action-gh-release@v2
        with:
          files: |
            build/app/outputs/flutter-apk/app-release.apk
            build/app/outputs/bundle/release/app-release.aab
`,
  },
];

