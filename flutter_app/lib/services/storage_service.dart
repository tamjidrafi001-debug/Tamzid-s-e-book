import 'package:hive_flutter/hive_flutter.dart';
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
