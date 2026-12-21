import JSZip from 'jszip';
import type { FlutterProjectFile } from '../types';
import { FLUTTER_CONFIG_AND_NATIVE_FILES } from './flutterConfigAndNative';
import { FLUTTER_MODELS_AND_SERVICES_FILES } from './flutterModelsAndServices';
import { FLUTTER_WIDGETS_AND_SCREENS_FILES } from './flutterWidgetsAndScreens';

const README_FILE: FlutterProjectFile = {
  path: 'README.md',
  language: 'markdown',
  category: 'config',
  descriptionBn: 'প্রজেক্ট সেটআপ, Android AAB রিলিজ, iOS Xcode আর্কাইভ এবং প্রাইভেসি পলিসি সারাংশ',
  content: `# ReadEase — Flutter Offline PDF & EPUB Reader

Complete Flutter project structure with Riverpod, Hive (manual adapters — no codegen needed), Material 3 light/dark themes, Android persistable URI permissions, Bengali font support, PDF reader, and EPUB reader.

## Folder Structure
\`\`\`
lib/
  main.dart
  models/
    book.dart
    bookmark.dart
    reader_settings.dart
  services/
    file_picker_service.dart
    pdf_cover_service.dart
    providers.dart
    storage_service.dart
  widgets/
    book_card.dart
    bookmark_sheet.dart
    missing_file_view.dart
    reader_toolbar.dart
  screens/
    bookmarks_screen.dart
    epub_reader_screen.dart
    home_screen.dart
    pdf_reader_screen.dart
    settings_screen.dart
    splash_screen.dart
android/app/src/main/kotlin/com/readease/app/MainActivity.kt
ios/Runner/Info.plist
assets/fonts/
pubspec.yaml
\`\`\`

## Quick Start
1. Create a fresh Flutter project shell: \`flutter create --org com.readease --project-name readease readease_app\`
2. Copy the downloaded files over the generated project.
3. Add static TTF font files for **Noto Sans Bengali** and **Noto Serif Bengali** into \`assets/fonts/\`.
4. Place \`readease_icon.png\`, \`readease_icon_foreground.png\`, and \`readease_splash.png\` into \`assets/icon/\`.
5. Run:
   \`\`\`bash
   flutter pub get
   dart run flutter_launcher_icons
   dart run flutter_native_splash:create
   flutter run
   \`\`\`

## Release Builds
- **Android AAB**: Configure \`android/key.properties\` + signing config in \`build.gradle.kts\`, then run \`flutter build appbundle --release\`.
- **iOS Archive**: Run \`flutter build ipa --release\` or open \`ios/Runner.xcworkspace\` in Xcode -> Product -> Archive -> Distribute App.
`,
};

export const FLUTTER_PROJECT_FILES: FlutterProjectFile[] = [
  README_FILE,
  ...FLUTTER_CONFIG_AND_NATIVE_FILES,
  ...FLUTTER_MODELS_AND_SERVICES_FILES,
  ...FLUTTER_WIDGETS_AND_SCREENS_FILES,
];

export async function downloadFlutterProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('readease_flutter')!;

  for (const file of FLUTTER_PROJECT_FILES) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'readease_flutter_project.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
