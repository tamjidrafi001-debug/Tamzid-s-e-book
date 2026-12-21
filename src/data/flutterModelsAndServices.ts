import type { FlutterProjectFile } from '../types';

export const FLUTTER_MODELS_AND_SERVICES_FILES: FlutterProjectFile[] = [
  {
    path: 'lib/main.dart',
    language: 'dart',
    category: 'config',
    descriptionBn: 'অ্যাপ এন্ট্রি পয়েন্ট — Riverpod ProviderScope, Hive ইনিশিয়ালাইজেশন ও Material 3 থিম',
    content: `import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:wakelock_plus/wakelock_plus.dart';

import 'screens/splash_screen.dart';
import 'services/providers.dart';
import 'services/storage_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await StorageService.instance.init();

  runApp(
    const ProviderScope(
      child: ReadEaseApp(),
    ),
  );
}

class ReadEaseApp extends ConsumerWidget {
  const ReadEaseApp({super.key});

  static const _seedColor = Color(0xFF0F5C5C);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final settings = ref.watch(settingsProvider);

    // Sync screen awake preference globally
    WakelockPlus.toggle(enable: settings.keepScreenAwake);

    final themeMode = switch (settings.themeModeIndex) {
      1 => ThemeMode.light,
      2 => ThemeMode.dark,
      _ => ThemeMode.system,
    };

    final fontFamily = settings.defaultFontFamily;

    return MaterialApp(
      title: 'ReadEase',
      debugShowCheckedModeBanner: false,
      themeMode: themeMode,
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale('bn', 'BD'),
        Locale('en', 'US'),
      ],
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: _seedColor,
          brightness: Brightness.light,
          surface: const Color(0xFFF7F8FA),
        ),
        fontFamily: fontFamily,
        scaffoldBackgroundColor: const Color(0xFFF7F8FA),
        appBarTheme: const AppBarTheme(
          centerTitle: false,
          elevation: 0,
          scrolledUnderElevation: 0.5,
          backgroundColor: Color(0xFFFFFFFF),
        ),
        cardTheme: CardThemeData(
          elevation: 0,
          color: const Color(0xFFFFFFFF),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: const BorderSide(color: Color(0xFFE4E7EC)),
          ),
        ),
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF4BB3AC),
          brightness: Brightness.dark,
          surface: const Color(0xFF161B20),
        ),
        fontFamily: fontFamily,
        scaffoldBackgroundColor: const Color(0xFF0E1114),
        appBarTheme: const AppBarTheme(
          centerTitle: false,
          elevation: 0,
          scrolledUnderElevation: 0.5,
          backgroundColor: Color(0xFF161B20),
        ),
        cardTheme: CardThemeData(
          elevation: 0,
          color: const Color(0xFF161B20),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: const BorderSide(color: Color(0xFF272F38)),
          ),
        ),
      ),
      home: const SplashScreen(),
    );
  }
}
`,
  },
  {
    path: 'lib/models/book.dart',
    language: 'dart',
    category: 'models',
    descriptionBn: 'Book মডেল ও ম্যানুয়াল Hive TypeAdapter (কোনো build_runner ছাড়াই কাজ করে)',
    content: `import 'package:hive/hive.dart';

enum BookFormat { pdf, epub }

class Book {
  const Book({
    required this.id,
    required this.title,
    required this.filePathOrUri,
    required this.fileName,
    required this.format,
    required this.fileSizeBytes,
    this.author,
    this.coverPath,
    this.totalUnits = 1,
    this.lastUnit = 0,
    this.statusOverride,
    required this.lastOpenedAt,
    required this.addedAt,
  });

  final String id;
  final String title;
  final String? author;

  /// Android content:// persistable URI or iOS/desktop file path.
  /// ReadEase does NOT copy the source book file into app storage.
  final String filePathOrUri;
  final String fileName;
  final BookFormat format;
  final int fileSizeBytes;

  /// Optional small thumbnail image cached locally from PDF page 1 / EPUB cover.
  final String? coverPath;

  /// Total pages (PDF) or chapters (EPUB).
  final int totalUnits;

  /// 1-based page for PDF, 0-based chapter index for EPUB.
  final int lastUnit;

  /// Optional manual status override: 'unread', 'reading', or 'completed'.
  final String? statusOverride;
  final DateTime lastOpenedAt;
  final DateTime addedAt;

  bool get isContentUri => filePathOrUri.startsWith('content://');

  double get progressPercent {
    if (totalUnits <= 0) return 0;
    final completed = format == BookFormat.pdf ? lastUnit : (lastUnit + 1);
    return ((completed / totalUnits) * 100).clamp(0, 100);
  }

  /// Returns 'unread', 'reading', or 'completed'.
  String get readingStatus {
    if (statusOverride == 'unread' ||
        statusOverride == 'reading' ||
        statusOverride == 'completed') {
      return statusOverride!;
    }
    if (progressPercent >= 98) return 'completed';
    final started = format == BookFormat.pdf ? lastUnit > 1 : lastUnit > 0;
    if (started || progressPercent > 0) return 'reading';
    return 'unread';
  }

  Book copyWith({
    String? title,
    String? author,
    String? filePathOrUri,
    String? fileName,
    int? fileSizeBytes,
    String? coverPath,
    int? totalUnits,
    int? lastUnit,
    String? statusOverride,
    bool clearStatusOverride = false,
    DateTime? lastOpenedAt,
  }) {
    return Book(
      id: id,
      title: title ?? this.title,
      author: author ?? this.author,
      filePathOrUri: filePathOrUri ?? this.filePathOrUri,
      fileName: fileName ?? this.fileName,
      format: format,
      fileSizeBytes: fileSizeBytes ?? this.fileSizeBytes,
      coverPath: coverPath ?? this.coverPath,
      totalUnits: totalUnits ?? this.totalUnits,
      lastUnit: lastUnit ?? this.lastUnit,
      statusOverride: clearStatusOverride
          ? null
          : (statusOverride ?? this.statusOverride),
      lastOpenedAt: lastOpenedAt ?? this.lastOpenedAt,
      addedAt: addedAt,
    );
  }
}

class BookAdapter extends TypeAdapter<Book> {
  @override
  final int typeId = 1;

  @override
  Book read(BinaryReader reader) {
    final fields = reader.readMap().cast<String, dynamic>();
    return Book(
      id: fields['id'] as String,
      title: fields['title'] as String,
      author: fields['author'] as String?,
      filePathOrUri: fields['filePathOrUri'] as String,
      fileName: fields['fileName'] as String,
      format: fields['format'] == 'epub' ? BookFormat.epub : BookFormat.pdf,
      fileSizeBytes: (fields['fileSizeBytes'] as int?) ?? 0,
      coverPath: fields['coverPath'] as String?,
      totalUnits: (fields['totalUnits'] as int?) ?? 1,
      lastUnit: (fields['lastUnit'] as int?) ?? 0,
      statusOverride: fields['statusOverride'] as String?,
      lastOpenedAt: DateTime.fromMillisecondsSinceEpoch(
        (fields['lastOpenedAt'] as int?) ?? DateTime.now().millisecondsSinceEpoch,
      ),
      addedAt: DateTime.fromMillisecondsSinceEpoch(
        (fields['addedAt'] as int?) ?? DateTime.now().millisecondsSinceEpoch,
      ),
    );
  }

  @override
  void write(BinaryWriter writer, Book obj) {
    writer.writeMap({
      'id': obj.id,
      'title': obj.title,
      'author': obj.author,
      'filePathOrUri': obj.filePathOrUri,
      'fileName': obj.fileName,
      'format': obj.format.name,
      'fileSizeBytes': obj.fileSizeBytes,
      'coverPath': obj.coverPath,
      'totalUnits': obj.totalUnits,
      'lastUnit': obj.lastUnit,
      'statusOverride': obj.statusOverride,
      'lastOpenedAt': obj.lastOpenedAt.millisecondsSinceEpoch,
      'addedAt': obj.addedAt.millisecondsSinceEpoch,
    });
  }
}
`,
  },
  {
    path: 'lib/models/bookmark.dart',
    language: 'dart',
    category: 'models',
    descriptionBn: 'Bookmark মডেল ও Hive TypeAdapter',
    content: `import 'package:hive/hive.dart';
import 'book.dart';

class Bookmark {
  const Bookmark({
    required this.id,
    required this.bookId,
    required this.bookTitle,
    required this.format,
    required this.unitIndex,
    required this.label,
    this.note,
    required this.createdAt,
  });

  final String id;
  final String bookId;
  final String bookTitle;
  final BookFormat format;

  /// 1-based page for PDF, 0-based chapter index for EPUB.
  final int unitIndex;
  final String label;
  final String? note;
  final DateTime createdAt;
}

class BookmarkAdapter extends TypeAdapter<Bookmark> {
  @override
  final int typeId = 2;

  @override
  Bookmark read(BinaryReader reader) {
    final fields = reader.readMap().cast<String, dynamic>();
    return Bookmark(
      id: fields['id'] as String,
      bookId: fields['bookId'] as String,
      bookTitle: fields['bookTitle'] as String,
      format: fields['format'] == 'epub' ? BookFormat.epub : BookFormat.pdf,
      unitIndex: (fields['unitIndex'] as int?) ?? 1,
      label: fields['label'] as String,
      note: fields['note'] as String?,
      createdAt: DateTime.fromMillisecondsSinceEpoch(
        (fields['createdAt'] as int?) ?? DateTime.now().millisecondsSinceEpoch,
      ),
    );
  }

  @override
  void write(BinaryWriter writer, Bookmark obj) {
    writer.writeMap({
      'id': obj.id,
      'bookId': obj.bookId,
      'bookTitle': obj.bookTitle,
      'format': obj.format.name,
      'unitIndex': obj.unitIndex,
      'label': obj.label,
      'note': obj.note,
      'createdAt': obj.createdAt.millisecondsSinceEpoch,
    });
  }
}
`,
  },
  {
    path: 'lib/models/reader_settings.dart',
    language: 'dart',
    category: 'models',
    descriptionBn: 'থিম, ফন্ট, লাইন স্পেসিং, মার্জিন ও স্ক্রিন চালু রাখার সেটিংস মডেল',
    content: `enum EpubThemePreset { white, sepia, black }

class ReaderSettings {
  const ReaderSettings({
    this.themeModeIndex = 0, // 0: system, 1: light, 2: dark
    this.defaultFontFamily = 'SolaimanLipi',
    this.keepScreenAwake = false,
    this.pdfInvertInDark = false,
    this.pdfContinuousScroll = false,
    this.epubTheme = EpubThemePreset.sepia,
    this.epubFontSize = 18.0,
    this.epubLineHeight = 1.8,
    this.epubHorizontalMargin = 20.0,
    this.ttsRate = 0.5,
  });

  final int themeModeIndex;
  final String defaultFontFamily;
  final bool keepScreenAwake;
  final bool pdfInvertInDark;
  final bool pdfContinuousScroll;
  final EpubThemePreset epubTheme;
  final double epubFontSize;
  final double epubLineHeight;
  final double epubHorizontalMargin;
  final double ttsRate;

  ReaderSettings copyWith({
    int? themeModeIndex,
    String? defaultFontFamily,
    bool? keepScreenAwake,
    bool? pdfInvertInDark,
    bool? pdfContinuousScroll,
    EpubThemePreset? epubTheme,
    double? epubFontSize,
    double? epubLineHeight,
    double? epubHorizontalMargin,
    double? ttsRate,
  }) {
    return ReaderSettings(
      themeModeIndex: themeModeIndex ?? this.themeModeIndex,
      defaultFontFamily: defaultFontFamily ?? this.defaultFontFamily,
      keepScreenAwake: keepScreenAwake ?? this.keepScreenAwake,
      pdfInvertInDark: pdfInvertInDark ?? this.pdfInvertInDark,
      pdfContinuousScroll: pdfContinuousScroll ?? this.pdfContinuousScroll,
      epubTheme: epubTheme ?? this.epubTheme,
      epubFontSize: epubFontSize ?? this.epubFontSize,
      epubLineHeight: epubLineHeight ?? this.epubLineHeight,
      epubHorizontalMargin: epubHorizontalMargin ?? this.epubHorizontalMargin,
      ttsRate: ttsRate ?? this.ttsRate,
    );
  }

  Map<String, dynamic> toMap() => {
        'themeModeIndex': themeModeIndex,
        'defaultFontFamily': defaultFontFamily,
        'keepScreenAwake': keepScreenAwake,
        'pdfInvertInDark': pdfInvertInDark,
        'pdfContinuousScroll': pdfContinuousScroll,
        'epubTheme': epubTheme.name,
        'epubFontSize': epubFontSize,
        'epubLineHeight': epubLineHeight,
        'epubHorizontalMargin': epubHorizontalMargin,
        'ttsRate': ttsRate,
      };

  factory ReaderSettings.fromMap(Map<dynamic, dynamic> map) {
    final themeName = map['epubTheme'] as String?;
    final epubTheme = EpubThemePreset.values.firstWhere(
      (t) => t.name == themeName,
      orElse: () => EpubThemePreset.sepia,
    );

    return ReaderSettings(
      themeModeIndex: (map['themeModeIndex'] as int?) ?? 0,
      defaultFontFamily: (map['defaultFontFamily'] as String?) ?? 'SolaimanLipi',
      keepScreenAwake: (map['keepScreenAwake'] as bool?) ?? false,
      pdfInvertInDark: (map['pdfInvertInDark'] as bool?) ?? false,
      pdfContinuousScroll: (map['pdfContinuousScroll'] as bool?) ?? false,
      epubTheme: epubTheme,
      epubFontSize: (map['epubFontSize'] as num?)?.toDouble() ?? 18.0,
      epubLineHeight: (map['epubLineHeight'] as num?)?.toDouble() ?? 1.8,
      epubHorizontalMargin: (map['epubHorizontalMargin'] as num?)?.toDouble() ?? 20.0,
      ttsRate: (map['ttsRate'] as num?)?.toDouble() ?? 0.5,
    );
  }
}
`,
  },
  {
    path: 'lib/services/storage_service.dart',
    language: 'dart',
    category: 'services',
    descriptionBn: 'Hive লোকাল স্টোরেজ সার্ভিস — বইয়ের মেটাডেটা, বুকমার্ক ও সেটিংস সংরক্ষণ',
    content: `import 'package:hive_flutter/hive_flutter.dart';
import '../models/book.dart';
import '../models/bookmark.dart';
import '../models/highlight.dart';
import '../models/reader_settings.dart';

class StorageService {
  StorageService._();
  static final StorageService instance = StorageService._();

  static const _booksBoxName = 'books_box';
  static const _bookmarksBoxName = 'bookmarks_box';
  static const _highlightsBoxName = 'highlights_box';
  static const _settingsBoxName = 'settings_box';
  static const _settingsKey = 'global_settings';

  late Box<Book> _booksBox;
  late Box<Bookmark> _bookmarksBox;
  late Box<Highlight> _highlightsBox;
  late Box<dynamic> _settingsBox;

  Future<void> init() async {
    await Hive.initFlutter();
    if (!Hive.isAdapterRegistered(1)) {
      Hive.registerAdapter(BookAdapter());
    }
    if (!Hive.isAdapterRegistered(2)) {
      Hive.registerAdapter(BookmarkAdapter());
    }
    if (!Hive.isAdapterRegistered(3)) {
      Hive.registerAdapter(HighlightAdapter());
    }

    _booksBox = await Hive.openBox<Book>(_booksBoxName);
    _bookmarksBox = await Hive.openBox<Bookmark>(_bookmarksBoxName);
    _highlightsBox = await Hive.openBox<Highlight>(_highlightsBoxName);
    _settingsBox = await Hive.openBox<dynamic>(_settingsBoxName);
  }

  List<Book> getAllBooks() {
    final list = _booksBox.values.toList();
    list.sort((a, b) => b.lastOpenedAt.compareTo(a.lastOpenedAt));
    return list;
  }

  Future<void> saveBook(Book book) => _booksBox.put(book.id, book);

  Future<void> deleteBook(String id) => _booksBox.delete(id);

  List<Bookmark> getAllBookmarks() {
    final list = _bookmarksBox.values.toList();
    list.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    return list;
  }

  Future<void> saveBookmark(Bookmark bookmark) =>
      _bookmarksBox.put(bookmark.id, bookmark);

  Future<void> deleteBookmark(String id) => _bookmarksBox.delete(id);

  Future<void> deleteBookmarksForBook(String bookId) async {
    final keysToRemove = _bookmarksBox.values
        .where((b) => b.bookId == bookId)
        .map((b) => b.id)
        .toList();
    await _bookmarksBox.deleteAll(keysToRemove);
  }

  List<Highlight> getAllHighlights() {
    final list = _highlightsBox.values.toList();
    list.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    return list;
  }

  Future<void> saveHighlight(Highlight highlight) =>
      _highlightsBox.put(highlight.id, highlight);

  Future<void> deleteHighlight(String id) => _highlightsBox.delete(id);

  Future<void> deleteHighlightsForBook(String bookId) async {
    final keysToRemove = _highlightsBox.values
        .where((h) => h.bookId == bookId)
        .map((h) => h.id)
        .toList();
    await _highlightsBox.deleteAll(keysToRemove);
  }

  ReaderSettings loadSettings() {
    final raw = _settingsBox.get(_settingsKey);
    if (raw is Map) {
      return ReaderSettings.fromMap(raw);
    }
    return const ReaderSettings();
  }

  Future<void> saveSettings(ReaderSettings settings) =>
      _settingsBox.put(_settingsKey, settings.toMap());
}
`,
  },
  {
    path: 'lib/services/file_picker_service.dart',
    language: 'dart',
    category: 'services',
    descriptionBn: 'ফাইল কপি না করে শুধুমাত্র পাথ/URI সেভ ও Android persistable URI হ্যান্ডলিং',
    content: `import 'dart:io';
import 'dart:typed_data';

import 'package:file_picker/file_picker.dart';
import 'package:flutter/services.dart';
import 'package:path/path.dart' as p;
import '../models/book.dart';

class PickedBookFile {
  const PickedBookFile({
    required this.uriOrPath,
    required this.fileName,
    required this.format,
    required this.sizeBytes,
  });

  final String uriOrPath;
  final String fileName;
  final BookFormat format;
  final int sizeBytes;
}

class FilePickerService {
  FilePickerService._();
  static final FilePickerService instance = FilePickerService._();

  static const _channel = MethodChannel('com.readease.app/persistable_uri');

  /// Picks a PDF or EPUB file without copying it into app storage.
  /// On Android, uses ACTION_OPEN_DOCUMENT + takePersistableUriPermission.
  Future<PickedBookFile?> pickBookFile() async {
    if (Platform.isAndroid) {
      final result = await _channel.invokeMapMethod<String, dynamic>(
        'pickPersistableDocument',
      );
      if (result == null) return null;

      final uri = result['uri'] as String?;
      final name = (result['name'] as String?) ?? 'book.pdf';
      final size = (result['size'] as num?)?.toInt() ?? 0;
      if (uri == null || uri.isEmpty) return null;

      final format = _detectFormat(name, result['mimeType'] as String?);
      if (format == null) return null;

      return PickedBookFile(
        uriOrPath: uri,
        fileName: name,
        format: format,
        sizeBytes: size,
      );
    }

    // iOS & Desktop: pick path via file_picker without copying bytes
    final picked = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: const ['pdf', 'epub'],
      withData: false,
      allowMultiple: false,
    );
    if (picked == null || picked.files.isEmpty) return null;

    final file = picked.files.first;
    final path = file.path;
    if (path == null || path.isEmpty) return null;

    final format = _detectFormat(file.name, null);
    if (format == null) return null;

    return PickedBookFile(
      uriOrPath: path,
      fileName: file.name,
      format: format,
      sizeBytes: file.size,
    );
  }

  Future<bool> existsAndReadable(String uriOrPath) async {
    if (uriOrPath.startsWith('content://') && Platform.isAndroid) {
      try {
        final ok = await _channel.invokeMethod<bool>(
          'isUriReadable',
          {'uri': uriOrPath},
        );
        return ok ?? false;
      } catch (_) {
        return false;
      }
    }

    try {
      return await File(uriOrPath).exists();
    } catch (_) {
      return false;
    }
  }

  Future<Uint8List> readBytes(String uriOrPath) async {
    if (uriOrPath.startsWith('content://') && Platform.isAndroid) {
      final bytes = await _channel.invokeMethod<Uint8List>(
        'readUriBytes',
        {'uri': uriOrPath},
      );
      if (bytes == null) {
        throw const FileSystemException('ফাইলটি পড়া যায়নি বা মুছে ফেলা হয়েছে।');
      }
      return bytes;
    }

    final file = File(uriOrPath);
    if (!await file.exists()) {
      throw const FileSystemException('ফাইলটি ডিভাইসে পাওয়া যায়নি।');
    }
    return file.readAsBytes();
  }

  Future<void> releaseUriPermissionIfNeeded(String uriOrPath) async {
    if (uriOrPath.startsWith('content://') && Platform.isAndroid) {
      try {
        await _channel.invokeMethod('releasePersistableUri', {'uri': uriOrPath});
      } catch (_) {
        // Ignore safely
      }
    }
  }

  BookFormat? _detectFormat(String name, String? mimeType) {
    final ext = p.extension(name).toLowerCase();
    if (ext == '.pdf' || mimeType == 'application/pdf') return BookFormat.pdf;
    if (ext == '.epub' || mimeType == 'application/epub+zip') {
      return BookFormat.epub;
    }
    return null;
  }
}
`,
  },
  {
    path: 'lib/services/pdf_cover_service.dart',
    language: 'dart',
    category: 'services',
    descriptionBn: 'PDF-এর প্রথম পেজ থেকে কভার থাম্বনেইল তৈরি ও ক্যাশ করে',
    content: `import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:pdfrx/pdfrx.dart';

class PdfCoverService {
  PdfCoverService._();
  static final PdfCoverService instance = PdfCoverService._();

  /// Renders page 1 of a PDF into a small PNG thumbnail under app cache/covers.
  /// Returns the thumbnail path and total page count.
  Future<({String? coverPath, int pageCount})> extractCoverAndPageCount({
    required String bookId,
    required Uint8List pdfBytes,
  }) async {
    PdfDocument? doc;
    try {
      doc = await PdfDocument.openData(pdfBytes);
      final pageCount = doc.pages.length;
      if (pageCount == 0) {
        return (coverPath: null, pageCount: 0);
      }

      final page = doc.pages.first;
      final targetWidth = 320.0;
      final scale = targetWidth / page.width;
      final pdfImage = await page.render(
        fullWidth: page.width * scale,
        fullHeight: page.height * scale,
      );
      if (pdfImage == null) {
        return (coverPath: null, pageCount: pageCount);
      }

      final uiImage = await pdfImage.createImage();
      final byteData = await uiImage.toByteData(format: ui.ImageByteFormat.png);
      pdfImage.dispose();
      uiImage.dispose();

      if (byteData == null) {
        return (coverPath: null, pageCount: pageCount);
      }

      final dir = await getApplicationSupportDirectory();
      final coversDir = Directory(p.join(dir.path, 'covers'));
      if (!await coversDir.exists()) {
        await coversDir.create(recursive: true);
      }

      final outFile = File(p.join(coversDir.path, '\$bookId.png'));
      await outFile.writeAsBytes(byteData.buffer.asUint8List(), flush: true);

      return (coverPath: outFile.path, pageCount: pageCount);
    } catch (_) {
      return (coverPath: null, pageCount: 1);
    } finally {
      await doc?.dispose();
    }
  }
}
`,
  },
  {
    path: 'lib/services/providers.dart',
    language: 'dart',
    category: 'services',
    descriptionBn: 'Riverpod StateNotifierProvider — লাইব্রেরি, বুকমার্ক ও গ্লোবাল সেটিংস স্টেট',
    content: `import 'dart:io';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:path/path.dart' as p;
import 'package:uuid/uuid.dart';

import '../models/book.dart';
import '../models/bookmark.dart';
import '../models/highlight.dart';
import '../models/reader_settings.dart';
import 'file_picker_service.dart';
import 'pdf_cover_service.dart';
import 'storage_service.dart';

const _uuid = Uuid();

final libraryProvider =
    StateNotifierProvider<LibraryNotifier, List<Book>>((ref) {
  return LibraryNotifier();
});

class LibraryNotifier extends StateNotifier<List<Book>> {
  LibraryNotifier() : super(StorageService.instance.getAllBooks());

  void refresh() {
    state = StorageService.instance.getAllBooks();
  }

  Future<Book?> pickAndAddBook() async {
    final picked = await FilePickerService.instance.pickBookFile();
    if (picked == null) return null;

    // Avoid duplicate entries for identical URI/path
    final existingIndex =
        state.indexWhere((b) => b.filePathOrUri == picked.uriOrPath);
    if (existingIndex != -1) {
      final updated = state[existingIndex].copyWith(lastOpenedAt: DateTime.now());
      await StorageService.instance.saveBook(updated);
      refresh();
      return updated;
    }

    final id = _uuid.v4();
    String? coverPath;
    int totalUnits = 1;

    if (picked.format == BookFormat.pdf) {
      try {
        final bytes = await FilePickerService.instance.readBytes(picked.uriOrPath);
        final meta = await PdfCoverService.instance.extractCoverAndPageCount(
          bookId: id,
          pdfBytes: bytes,
        );
        coverPath = meta.coverPath;
        totalUnits = meta.pageCount > 0 ? meta.pageCount : 1;
      } catch (_) {
        // Still add book metadata gracefully
      }
    }

    final book = Book(
      id: id,
      title: p.basenameWithoutExtension(picked.fileName),
      filePathOrUri: picked.uriOrPath,
      fileName: picked.fileName,
      format: picked.format,
      fileSizeBytes: picked.sizeBytes,
      coverPath: coverPath,
      totalUnits: totalUnits,
      lastUnit: picked.format == BookFormat.pdf ? 1 : 0,
      lastOpenedAt: DateTime.now(),
      addedAt: DateTime.now(),
    );

    await StorageService.instance.saveBook(book);
    refresh();
    return book;
  }

  Future<void> updateProgress({
    required String bookId,
    required int lastUnit,
    int? totalUnits,
  }) async {
    final idx = state.indexWhere((b) => b.id == bookId);
    if (idx == -1) return;

    final updated = state[idx].copyWith(
      lastUnit: lastUnit,
      totalUnits: totalUnits ?? state[idx].totalUnits,
      lastOpenedAt: DateTime.now(),
    );
    await StorageService.instance.saveBook(updated);
    refresh();
  }

  Future<void> relinkBookFile(String bookId) async {
    final picked = await FilePickerService.instance.pickBookFile();
    if (picked == null) return;
    final idx = state.indexWhere((b) => b.id == bookId);
    if (idx == -1) return;

    final updated = state[idx].copyWith(
      filePathOrUri: picked.uriOrPath,
      fileName: picked.fileName,
      fileSizeBytes: picked.sizeBytes,
      lastOpenedAt: DateTime.now(),
    );
    await StorageService.instance.saveBook(updated);
    refresh();
  }

  Future<void> setStatusOverride(String bookId, String? statusOverride) async {
    final idx = state.indexWhere((b) => b.id == bookId);
    if (idx == -1) return;

    final updated = state[idx].copyWith(
      statusOverride: statusOverride,
      clearStatusOverride: statusOverride == null,
    );
    await StorageService.instance.saveBook(updated);
    refresh();
  }

  Future<void> removeBook(Book book) async {
    await FilePickerService.instance.releaseUriPermissionIfNeeded(book.filePathOrUri);
    if (book.coverPath != null) {
      try {
        final f = File(book.coverPath!);
        if (await f.exists()) await f.delete();
      } catch (_) {}
    }
    await StorageService.instance.deleteBookmarksForBook(book.id);
    await StorageService.instance.deleteHighlightsForBook(book.id);
    await StorageService.instance.deleteBook(book.id);
    refresh();
  }
}

final bookmarksProvider =
    StateNotifierProvider<BookmarksNotifier, List<Bookmark>>((ref) {
  return BookmarksNotifier();
});

class BookmarksNotifier extends StateNotifier<List<Bookmark>> {
  BookmarksNotifier() : super(StorageService.instance.getAllBookmarks());

  void refresh() {
    state = StorageService.instance.getAllBookmarks();
  }

  Future<void> addBookmark({
    required Book book,
    required int unitIndex,
    required String label,
    String? note,
  }) async {
    final bookmark = Bookmark(
      id: _uuid.v4(),
      bookId: book.id,
      bookTitle: book.title,
      format: book.format,
      unitIndex: unitIndex,
      label: label,
      note: note,
      createdAt: DateTime.now(),
    );
    await StorageService.instance.saveBookmark(bookmark);
    refresh();
  }

  Future<void> deleteBookmark(String id) async {
    await StorageService.instance.deleteBookmark(id);
    refresh();
  }
}

final settingsProvider =
    StateNotifierProvider<SettingsNotifier, ReaderSettings>((ref) {
  return SettingsNotifier();
});

class SettingsNotifier extends StateNotifier<ReaderSettings> {
  SettingsNotifier() : super(StorageService.instance.loadSettings());

  Future<void> update(ReaderSettings next) async {
    state = next;
    await StorageService.instance.saveSettings(next);
  }
}

final highlightsProvider =
    StateNotifierProvider<HighlightsNotifier, List<Highlight>>((ref) {
  return HighlightsNotifier();
});

class HighlightsNotifier extends StateNotifier<List<Highlight>> {
  HighlightsNotifier() : super(StorageService.instance.getAllHighlights());

  void refresh() {
    state = StorageService.instance.getAllHighlights();
  }

  Future<void> addHighlight({
    required Book book,
    required int unitIndex,
    required String unitLabel,
    required String quote,
    String colorKey = 'yellow',
    String? note,
  }) async {
    final item = Highlight(
      id: _uuid.v4(),
      bookId: book.id,
      bookTitle: book.title,
      format: book.format,
      unitIndex: unitIndex,
      unitLabel: unitLabel,
      quote: quote,
      note: note,
      colorKey: colorKey,
      createdAt: DateTime.now(),
    );
    await StorageService.instance.saveHighlight(item);
    refresh();
  }

  Future<void> deleteHighlight(String id) async {
    await StorageService.instance.deleteHighlight(id);
    refresh();
  }
}
`,
  },
  {
    path: 'lib/models/highlight.dart',
    language: 'dart',
    category: 'models',
    descriptionBn: 'হাইলাইট ও নোট মডেল এবং ম্যানুয়াল Hive TypeAdapter (typeId: 3)',
    content: `import 'package:hive/hive.dart';
import 'book.dart';

class Highlight {
  const Highlight({
    required this.id,
    required this.bookId,
    required this.bookTitle,
    required this.format,
    required this.unitIndex,
    required this.unitLabel,
    required this.quote,
    this.note,
    this.colorKey = 'yellow',
    required this.createdAt,
  });

  final String id;
  final String bookId;
  final String bookTitle;
  final BookFormat format;
  final int unitIndex;
  final String unitLabel;
  final String quote;
  final String? note;
  final String colorKey; // yellow, teal, rose
  final DateTime createdAt;
}

class HighlightAdapter extends TypeAdapter<Highlight> {
  @override
  final int typeId = 3;

  @override
  Highlight read(BinaryReader reader) {
    final fields = reader.readMap().cast<String, dynamic>();
    return Highlight(
      id: fields['id'] as String,
      bookId: fields['bookId'] as String,
      bookTitle: fields['bookTitle'] as String,
      format: fields['format'] == 'epub' ? BookFormat.epub : BookFormat.pdf,
      unitIndex: (fields['unitIndex'] as int?) ?? 1,
      unitLabel: (fields['unitLabel'] as String?) ?? '',
      quote: (fields['quote'] as String?) ?? '',
      note: fields['note'] as String?,
      colorKey: (fields['colorKey'] as String?) ?? 'yellow',
      createdAt: DateTime.fromMillisecondsSinceEpoch(
        (fields['createdAt'] as int?) ?? DateTime.now().millisecondsSinceEpoch,
      ),
    );
  }

  @override
  void write(BinaryWriter writer, Highlight obj) {
    writer.writeMap({
      'id': obj.id,
      'bookId': obj.bookId,
      'bookTitle': obj.bookTitle,
      'format': obj.format.name,
      'unitIndex': obj.unitIndex,
      'unitLabel': obj.unitLabel,
      'quote': obj.quote,
      'note': obj.note,
      'colorKey': obj.colorKey,
      'createdAt': obj.createdAt.millisecondsSinceEpoch,
    });
  }
}
`,
  },
  {
    path: 'lib/services/tts_service.dart',
    language: 'dart',
    category: 'services',
    descriptionBn: 'flutter_tts অডিও রিডার সার্ভিস — বাংলা ও ইংরেজি টেক্সট পড়ে শোনানোর সাপোর্ট',
    content: `import 'package:flutter_tts/flutter_tts.dart';

class TtsService {
  TtsService._();
  static final TtsService instance = TtsService._();

  final FlutterTts _tts = FlutterTts();
  bool _initialized = false;

  Future<void> _ensureInit() async {
    if (_initialized) return;
    _initialized = true;
    await _tts.awaitSpeakCompletion(false);
  }

  Future<void> speak(String rawText, {double rate = 0.5}) async {
    await _ensureInit();
    final cleaned = rawText
        .replaceAll(RegExp(r'<[^>]+>'), ' ')
        .replaceAll(RegExp(r'\\s+'), ' ')
        .trim();
    if (cleaned.isEmpty) return;

    final hasBengali = RegExp(r'[\\u0980-\\u09FF]').hasMatch(cleaned);
    await _tts.setLanguage(hasBengali ? 'bn-BD' : 'en-US');
    await _tts.setSpeechRate(rate.clamp(0.25, 1.0));
    await _tts.stop();
    await _tts.speak(cleaned);
  }

  Future<void> stop() async {
    await _tts.stop();
  }
}
`,
  },
  {
    path: 'lib/services/epub_parser_service.dart',
    language: 'dart',
    category: 'services',
    descriptionBn: 'Pure-Dart EPUB পার্সার (archive + xml) — কোনো epubx কনফ্লিক্ট ছাড়াই বাংলা UTF-8 ও TOC পড়ে',
    content: `import 'dart:convert';
import 'dart:typed_data';

import 'package:archive/archive.dart';
import 'package:xml/xml.dart';

class ParsedEpubChapter {
  const ParsedEpubChapter({
    required this.title,
    required this.html,
  });

  final String title;
  final String html;
}

class EpubParserService {
  EpubParserService._();
  static final EpubParserService instance = EpubParserService._();

  List<ParsedEpubChapter> parseChapters(Uint8List bytes) {
    final archive = ZipDecoder().decodeBytes(bytes);
    final filesByLowerPath = <String, ArchiveFile>{};

    for (final file in archive) {
      if (file.isFile) {
        final normalized = file.name.replaceAll('\\\\', '/').toLowerCase();
        filesByLowerPath[normalized] = file;
      }
    }

    String? readText(String path) {
      final entry = filesByLowerPath[Uri.decodeFull(path).toLowerCase()];
      if (entry == null) return null;
      final content = entry.content;
      if (content is List<int>) {
        return utf8.decode(content, allowMalformed: true);
      }
      return null;
    }

    String resolvePath(String basePath, String relative) {
      final cleanRel = relative.split('#').first;
      if (cleanRel.startsWith('/')) return cleanRel.substring(1);
      final baseParts = basePath.split('/');
      if (baseParts.isNotEmpty) baseParts.removeLast();
      final combined = <String>[...baseParts];
      for (final part in cleanRel.split('/')) {
        if (part.isEmpty || part == '.') continue;
        if (part == '..') {
          if (combined.isNotEmpty) combined.removeLast();
        } else {
          combined.add(part);
        }
      }
      return combined.join('/');
    }

    final containerXml = readText('META-INF/container.xml');
    if (containerXml == null) return const [];

    final containerDoc = XmlDocument.parse(containerXml);
    final rootfile = containerDoc.findAllElements('rootfile').firstOrNull;
    final opfPath = rootfile?.getAttribute('full-path');
    if (opfPath == null || opfPath.isEmpty) return const [];

    final opfXml = readText(opfPath);
    if (opfXml == null) return const [];

    final opfDoc = XmlDocument.parse(opfXml);
    final manifest = <String, String>{};
    for (final item in opfDoc.findAllElements('item')) {
      final id = item.getAttribute('id');
      final href = item.getAttribute('href');
      if (id != null && href != null) {
        manifest[id] = resolvePath(opfPath, href);
      }
    }

    final chapters = <ParsedEpubChapter>[];
    var index = 0;

    for (final itemRef in opfDoc.findAllElements('itemref')) {
      final idref = itemRef.getAttribute('idref');
      if (idref == null) continue;
      final chapterPath = manifest[idref];
      if (chapterPath == null) continue;

      final rawHtml = readText(chapterPath);
      if (rawHtml == null || rawHtml.trim().isEmpty) continue;

      final bodyMatch = RegExp(
        r'<body[^>]*>([\\s\\S]*?)</body>',
        caseSensitive: false,
      ).firstMatch(rawHtml);
      final bodyHtml = bodyMatch?.group(1) ?? rawHtml;

      final headingMatch = RegExp(
        r'<h[1-3][^>]*>([\\s\\S]*?)</h[1-3]>',
        caseSensitive: false,
      ).firstMatch(bodyHtml);
      final rawTitle = headingMatch?.group(1)?.replaceAll(RegExp(r'<[^>]+>'), '').trim();
      final title = (rawTitle != null && rawTitle.isNotEmpty)
          ? rawTitle
          : 'অধ্যায় \${index + 1}';

      chapters.add(ParsedEpubChapter(title: title, html: bodyHtml));
      index++;
    }

    return chapters;
  }
}
`,
  },
];

