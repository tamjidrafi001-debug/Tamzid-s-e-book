import 'dart:io';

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
