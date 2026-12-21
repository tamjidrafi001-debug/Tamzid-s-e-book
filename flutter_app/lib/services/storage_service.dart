import 'package:hive_flutter/hive_flutter.dart';
import '../models/book.dart';
import '../models/bookmark.dart';
import '../models/reader_settings.dart';

class StorageService {
  StorageService._();
  static final StorageService instance = StorageService._();

  static const _booksBoxName = 'books_box';
  static const _bookmarksBoxName = 'bookmarks_box';
  static const _settingsBoxName = 'settings_box';
  static const _settingsKey = 'global_settings';

  late Box<Book> _booksBox;
  late Box<Bookmark> _bookmarksBox;
  late Box<dynamic> _settingsBox;

  Future<void> init() async {
    await Hive.initFlutter();
    if (!Hive.isAdapterRegistered(1)) {
      Hive.registerAdapter(BookAdapter());
    }
    if (!Hive.isAdapterRegistered(2)) {
      Hive.registerAdapter(BookmarkAdapter());
    }

    _booksBox = await Hive.openBox<Book>(_booksBoxName);
    _bookmarksBox = await Hive.openBox<Bookmark>(_bookmarksBoxName);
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
