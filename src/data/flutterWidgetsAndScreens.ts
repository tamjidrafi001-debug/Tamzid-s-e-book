import type { FlutterProjectFile } from '../types';

export const FLUTTER_WIDGETS_AND_SCREENS_FILES: FlutterProjectFile[] = [
  {
    path: 'lib/widgets/book_card.dart',
    language: 'dart',
    category: 'widgets',
    descriptionBn: 'হোম স্ক্রিনের গ্রিড কার্ড — PDF কভার থাম্বনেইল, নাম ও পড়ার শতাংশ',
    content: `import 'dart:io';

import 'package:flutter/material.dart';
import '../models/book.dart';

class BookCard extends StatelessWidget {
  const BookCard({
    super.key,
    required this.book,
    required this.onTap,
    required this.onLongPress,
  });

  final Book book;
  final VoidCallback onTap;
  final VoidCallback onLongPress;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final percent = book.progressPercent.round();
    final hasCover = book.coverPath != null && File(book.coverPath!).existsSync();

    return InkWell(
      onTap: onTap,
      onLongPress: onLongPress,
      borderRadius: BorderRadius.circular(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Container(
                width: double.infinity,
                decoration: BoxDecoration(
                  color: scheme.surfaceContainerHighest,
                  border: Border.all(color: scheme.outlineVariant.withValues(alpha: 0.6)),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: hasCover
                    ? Image.file(
                        File(book.coverPath!),
                        fit: BoxFit.cover,
                        errorBuilder: (_, __, ___) => _FallbackCover(book: book),
                      )
                    : _FallbackCover(book: book),
              ),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            book.title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                  height: 1.25,
                ),
          ),
          const SizedBox(height: 4),
          Text(
            '\${book.format.name.toUpperCase()} · \$percent% পড়া হয়েছে',
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
                  color: scheme.onSurfaceVariant,
                ),
          ),
          const SizedBox(height: 5),
          ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(
              value: (book.progressPercent / 100).clamp(0, 1),
              minHeight: 3,
              backgroundColor: scheme.outlineVariant.withValues(alpha: 0.35),
            ),
          ),
        ],
      ),
    );
  }
}

class _FallbackCover extends StatelessWidget {
  const _FallbackCover({required this.book});
  final Book book;

  @override
  Widget build(BuildContext context) {
    final isPdf = book.format == BookFormat.pdf;
    final scheme = Theme.of(context).colorScheme;

    return Container(
      padding: const EdgeInsets.all(14),
      alignment: Alignment.center,
      color: isPdf ? const Color(0xFFEDF2F4) : const Color(0xFFE8F3F2),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            isPdf ? Icons.picture_as_pdf_outlined : Icons.menu_book_outlined,
            size: 32,
            color: scheme.primary,
          ),
          const SizedBox(height: 8),
          Text(
            book.title,
            maxLines: 3,
            textAlign: TextAlign.center,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: const Color(0xFF1F2937),
            ),
          ),
        ],
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/widgets/missing_file_view.dart',
    language: 'dart',
    category: 'widgets',
    descriptionBn: 'ফাইল মুছে গেলে বা সরে গেলে পুনঃসংযোগ/মুছে ফেলার এরর স্ক্রিন',
    content: `import 'package:flutter/material.dart';

class MissingFileView extends StatelessWidget {
  const MissingFileView({
    super.key,
    required this.fileName,
    required this.onRelink,
    required this.onRemove,
  });

  final String fileName;
  final VoidCallback onRelink;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(28),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Icons.broken_image_outlined,
                size: 52,
                color: scheme.error,
              ),
              const SizedBox(height: 16),
              Text(
                'ফাইলটি পাওয়া যায়নি',
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.w700,
                    ),
              ),
              const SizedBox(height: 8),
              Text(
                '"\$fileName" ফাইলটি মুছে ফেলা হয়েছে, অন্য ফোল্ডারে সরানো হয়েছে অথবা অ্যাক্সেস পারমিশন বাতিল হয়েছে।',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: scheme.onSurfaceVariant,
                      height: 1.55,
                    ),
              ),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: onRelink,
                icon: const Icon(Icons.folder_open_outlined),
                label: const Text('ফাইল পুনরায় বেছে নিন'),
              ),
              const SizedBox(height: 10),
              TextButton(
                onPressed: onRemove,
                child: Text(
                  'তালিকা থেকে মুছুন',
                  style: TextStyle(color: scheme.error),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/widgets/bookmark_sheet.dart',
    language: 'dart',
    category: 'widgets',
    descriptionBn: 'রিডার থেকে বুকমার্ক যোগ ও তালিকা দেখার বটম শিট',
    content: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/book.dart';
import '../services/providers.dart';

class BookmarkSheet extends ConsumerStatefulWidget {
  const BookmarkSheet({
    super.key,
    required this.book,
    required this.currentUnit,
    required this.currentLabel,
    required this.onJumpToUnit,
  });

  final Book book;
  final int currentUnit;
  final String currentLabel;
  final ValueChanged<int> onJumpToUnit;

  @override
  ConsumerState<BookmarkSheet> createState() => _BookmarkSheetState();
}

class _BookmarkSheetState extends ConsumerState<BookmarkSheet> {
  final _noteController = TextEditingController();

  @override
  void dispose() {
    _noteController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final bookmarks = ref
        .watch(bookmarksProvider)
        .where((b) => b.bookId == widget.book.id)
        .toList();

    return SafeArea(
      child: Padding(
        padding: EdgeInsets.only(
          left: 20,
          right: 20,
          top: 16,
          bottom: MediaQuery.of(context).viewInsets.bottom + 20,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              'বুকমার্ক — \${widget.currentLabel}',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _noteController,
              decoration: const InputDecoration(
                hintText: 'সংক্ষিপ্ত নোট লিখুন (ঐচ্ছিক)',
                border: OutlineInputBorder(),
                isDense: true,
              ),
            ),
            const SizedBox(height: 10),
            FilledButton.icon(
              onPressed: () async {
                await ref.read(bookmarksProvider.notifier).addBookmark(
                      book: widget.book,
                      unitIndex: widget.currentUnit,
                      label: widget.currentLabel,
                      note: _noteController.text.trim().isEmpty
                          ? null
                          : _noteController.text.trim(),
                    );
                _noteController.clear();
              },
              icon: const Icon(Icons.bookmark_add_outlined),
              label: const Text('বর্তমান অবস্থান সেভ করুন'),
            ),
            const Divider(height: 28),
            if (bookmarks.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 16),
                child: Text(
                  'এই বইয়ে এখনো কোনো বুকমার্ক নেই।',
                  textAlign: TextAlign.center,
                ),
              )
            else
              Flexible(
                child: ListView.builder(
                  shrinkWrap: true,
                  itemCount: bookmarks.length,
                  itemBuilder: (context, index) {
                    final bm = bookmarks[index];
                    return ListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text(bm.label),
                      subtitle: bm.note != null ? Text(bm.note!) : null,
                      onTap: () {
                        Navigator.pop(context);
                        widget.onJumpToUnit(bm.unitIndex);
                      },
                      trailing: IconButton(
                        icon: const Icon(Icons.delete_outline),
                        onPressed: () => ref
                            .read(bookmarksProvider.notifier)
                            .deleteBookmark(bm.id),
                      ),
                    );
                  },
                ),
              ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/widgets/highlight_sheet.dart',
    language: 'dart',
    category: 'widgets',
    descriptionBn: 'টেক্সট হাইলাইট ও নোট সংরক্ষণ, দেখা ও মুছে ফেলার বটম শিট',
    content: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/book.dart';
import '../services/providers.dart';

class HighlightSheet extends ConsumerStatefulWidget {
  const HighlightSheet({
    super.key,
    required this.book,
    required this.currentUnit,
    required this.currentLabel,
    required this.onJumpToUnit,
  });

  final Book book;
  final int currentUnit;
  final String currentLabel;
  final ValueChanged<int> onJumpToUnit;

  @override
  ConsumerState<HighlightSheet> createState() => _HighlightSheetState();
}

class _HighlightSheetState extends ConsumerState<HighlightSheet> {
  final _quoteController = TextEditingController();
  final _noteController = TextEditingController();
  String _selectedColor = 'yellow';

  @override
  void dispose() {
    _quoteController.dispose();
    _noteController.dispose();
    super.dispose();
  }

  static Color swatchColor(String key) {
    return switch (key) {
      'teal' => const Color(0xFF0F766E),
      'rose' => const Color(0xFFBE123C),
      _ => const Color(0xFFCA8A04),
    };
  }

  @override
  Widget build(BuildContext context) {
    final highlights = ref
        .watch(highlightsProvider)
        .where((h) => h.bookId == widget.book.id)
        .toList();

    return SafeArea(
      child: Padding(
        padding: EdgeInsets.only(
          left: 20,
          right: 20,
          top: 16,
          bottom: MediaQuery.of(context).viewInsets.bottom + 20,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              'হাইলাইট ও নোট — \${widget.currentLabel}',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _quoteController,
              maxLines: 3,
              minLines: 2,
              decoration: const InputDecoration(
                hintText: 'গুরুত্বপূর্ণ লাইন বা উদ্ধৃতি লিখুন / পেস্ট করুন',
                border: OutlineInputBorder(),
                isDense: true,
              ),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _noteController,
              decoration: const InputDecoration(
                hintText: 'সংক্ষিপ্ত নোট লিখুন (ঐচ্ছিক)',
                border: OutlineInputBorder(),
                isDense: true,
              ),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                const Text('রং:'),
                const SizedBox(width: 10),
                for (final key in ['yellow', 'teal', 'rose'])
                  Padding(
                    padding: const EdgeInsets.only(right: 10),
                    child: InkWell(
                      onTap: () => setState(() => _selectedColor = key),
                      borderRadius: BorderRadius.circular(20),
                      child: Container(
                        width: 26,
                        height: 26,
                        decoration: BoxDecoration(
                          color: swatchColor(key),
                          shape: BoxShape.circle,
                          border: _selectedColor == key
                              ? Border.all(
                                  color: Theme.of(context).colorScheme.onSurface,
                                  width: 2.5,
                                )
                              : null,
                        ),
                      ),
                    ),
                  ),
                const Spacer(),
                FilledButton.icon(
                  onPressed: () async {
                    final quote = _quoteController.text.trim();
                    if (quote.isEmpty) return;
                    await ref.read(highlightsProvider.notifier).addHighlight(
                          book: widget.book,
                          unitIndex: widget.currentUnit,
                          unitLabel: widget.currentLabel,
                          quote: quote,
                          colorKey: _selectedColor,
                          note: _noteController.text.trim().isEmpty
                              ? null
                              : _noteController.text.trim(),
                        );
                    _quoteController.clear();
                    _noteController.clear();
                  },
                  icon: const Icon(Icons.edit_note_outlined),
                  label: const Text('সংরক্ষণ'),
                ),
              ],
            ),
            const Divider(height: 28),
            if (highlights.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 16),
                child: Text(
                  'এই বইয়ে এখনো কোনো হাইলাইট বা নোট নেই।',
                  textAlign: TextAlign.center,
                ),
              )
            else
              Flexible(
                child: ListView.builder(
                  shrinkWrap: true,
                  itemCount: highlights.length,
                  itemBuilder: (context, index) {
                    final h = highlights[index];
                    return ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Container(
                        width: 4,
                        height: 40,
                        decoration: BoxDecoration(
                          color: swatchColor(h.colorKey),
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                      title: Text(
                        h.quote,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      subtitle: Text(
                        h.note != null ? '\${h.unitLabel} · \${h.note}' : h.unitLabel,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      onTap: () {
                        Navigator.pop(context);
                        widget.onJumpToUnit(h.unitIndex);
                      },
                      trailing: IconButton(
                        icon: const Icon(Icons.delete_outline),
                        onPressed: () => ref
                            .read(highlightsProvider.notifier)
                            .deleteHighlight(h.id),
                      ),
                    );
                  },
                ),
              ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/widgets/reader_toolbar.dart',
    language: 'dart',
    category: 'widgets',
    descriptionBn: 'রিডারের নিচের কমপ্যাক্ট স্ট্যাটাস ও নেভিগেশন টুলবার',
    content: `import 'package:flutter/material.dart';

class ReaderToolbar extends StatelessWidget {
  const ReaderToolbar({
    super.key,
    required this.label,
    required this.progress,
    this.onPrevious,
    this.onNext,
    this.onLabelTap,
  });

  final String label;
  final double progress;
  final VoidCallback? onPrevious;
  final VoidCallback? onNext;
  final VoidCallback? onLabelTap;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: scheme.surface,
        border: Border(top: BorderSide(color: scheme.outlineVariant.withValues(alpha: 0.6))),
      ),
      child: SafeArea(
        top: false,
        child: Row(
          children: [
            IconButton(
              onPressed: onPrevious,
              icon: const Icon(Icons.chevron_left),
              tooltip: 'আগের পৃষ্ঠা',
            ),
            Expanded(
              child: InkWell(
                onTap: onLabelTap,
                borderRadius: BorderRadius.circular(8),
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 8),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        label,
                        style: Theme.of(context).textTheme.labelMedium?.copyWith(
                              fontWeight: FontWeight.w600,
                            ),
                      ),
                      const SizedBox(height: 5),
                      LinearProgressIndicator(
                        value: progress.clamp(0, 1),
                        minHeight: 3,
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ],
                  ),
                ),
              ),
            ),
            IconButton(
              onPressed: onNext,
              icon: const Icon(Icons.chevron_right),
              tooltip: 'পরের পৃষ্ঠা',
            ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/splash_screen.dart',
    language: 'dart',
    category: 'screens',
    descriptionBn: 'ReadEase স্প্ল্যাশ স্ক্রিন (ন্যূনতম, পরিষ্কার ও দ্রুত লোড)',
    content: `import 'package:flutter/material.dart';
import 'home_screen.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    Future.delayed(const Duration(milliseconds: 900), () {
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const HomeScreen()),
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 72,
              height: 72,
              decoration: BoxDecoration(
                color: const Color(0xFF0F5C5C),
                borderRadius: BorderRadius.circular(18),
              ),
              child: const Icon(
                Icons.menu_book_rounded,
                size: 38,
                color: Colors.white,
              ),
            ),
            const SizedBox(height: 18),
            Text(
              'ReadEase',
              style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                    fontWeight: FontWeight.w700,
                    letterSpacing: -0.5,
                  ),
            ),
            const SizedBox(height: 6),
            Text(
              'অফলাইন PDF ও EPUB রিডার',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: scheme.onSurfaceVariant,
                  ),
            ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/home_screen.dart',
    language: 'dart',
    category: 'screens',
    descriptionBn: 'হোম স্ক্রিন — সাম্প্রতিক বই গ্রিড, ফাইল পিকার ও মিসিং ফাইল এরর হ্যান্ডলিং',
    content: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/book.dart';
import '../services/file_picker_service.dart';
import '../services/providers.dart';
import '../widgets/book_card.dart';
import 'bookmarks_screen.dart';
import 'epub_reader_screen.dart';
import 'pdf_reader_screen.dart';
import 'settings_screen.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  int _tabIndex = 0;
  String _statusFilter = 'all'; // all, reading, unread, completed
  bool _picking = false;

  Future<void> _pickBook() async {
    if (_picking) return;
    setState(() => _picking = true);
    try {
      final book = await ref.read(libraryProvider.notifier).pickAndAddBook();
      if (book != null && mounted) {
        _openBook(book);
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('ফাইল খুলতে সমস্যা হয়েছে: \$e')),
      );
    } finally {
      if (mounted) setState(() => _picking = false);
    }
  }

  Future<void> _openBook(Book book) async {
    final readable = await FilePickerService.instance.existsAndReadable(book.filePathOrUri);
    if (!mounted) return;

    if (!readable) {
      showDialog<void>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: const Text('ফাইলটি পাওয়া যায়নি'),
          content: Text(
            '"\${book.fileName}" ফাইলটি মুছে ফেলা হয়েছে বা অন্য ফোল্ডারে সরানো হয়েছে।',
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(ctx);
                ref.read(libraryProvider.notifier).removeBook(book);
              },
              child: const Text('মুছে ফেলুন'),
            ),
            FilledButton(
              onPressed: () async {
                Navigator.pop(ctx);
                await ref.read(libraryProvider.notifier).relinkBookFile(book.id);
              },
              child: const Text('পুনরায় বেছে নিন'),
            ),
          ],
        ),
      );
      return;
    }

    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => book.format == BookFormat.pdf
            ? PdfReaderScreen(book: book)
            : EpubReaderScreen(book: book),
      ),
    );
  }

  void _showBookActions(Book book) {
    final notifier = ref.read(libraryProvider.notifier);
    showModalBottomSheet<void>(
      context: context,
      builder: (ctx) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              title: Text(
                book.title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontWeight: FontWeight.w700),
              ),
              subtitle: Text(book.fileName),
            ),
            const Divider(height: 1),
            ListTile(
              leading: const Icon(Icons.menu_book_outlined),
              title: const Text('চলমান হিসেবে চিহ্নিত করুন'),
              onTap: () async {
                Navigator.pop(ctx);
                await notifier.setStatusOverride(book.id, 'reading');
              },
            ),
            ListTile(
              leading: const Icon(Icons.check_circle_outline),
              title: const Text('পড়া শেষ হিসেবে চিহ্নিত করুন'),
              onTap: () async {
                Navigator.pop(ctx);
                await notifier.setStatusOverride(book.id, 'completed');
              },
            ),
            ListTile(
              leading: const Icon(Icons.radio_button_unchecked),
              title: const Text('অপঠিত হিসেবে চিহ্নিত করুন'),
              onTap: () async {
                Navigator.pop(ctx);
                await notifier.setStatusOverride(book.id, 'unread');
              },
            ),
            const Divider(height: 1),
            ListTile(
              leading: const Icon(Icons.folder_open_outlined),
              title: const Text('ফাইল পুনরায় লিংক করুন'),
              onTap: () async {
                Navigator.pop(ctx);
                await notifier.relinkBookFile(book.id);
              },
            ),
            ListTile(
              leading: Icon(Icons.delete_outline, color: Theme.of(ctx).colorScheme.error),
              title: Text(
                'তালিকা থেকে সরান',
                style: TextStyle(color: Theme.of(ctx).colorScheme.error),
              ),
              onTap: () async {
                Navigator.pop(ctx);
                await notifier.removeBook(book);
              },
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final books = ref.watch(libraryProvider);

    final body = switch (_tabIndex) {
      1 => BookmarksScreen(onOpenBook: _openBook),
      2 => const SettingsScreen(),
      _ => _LibraryGridBody(
          books: books,
          statusFilter: _statusFilter,
          onStatusFilterChanged: (next) => setState(() => _statusFilter = next),
          onPickBook: _pickBook,
          onOpenBook: _openBook,
          onLongPressBook: _showBookActions,
        ),
    };

    return Scaffold(
      appBar: AppBar(
        title: Text(
          switch (_tabIndex) {
            1 => 'বুকমার্ক ও নোট',
            2 => 'সেটিংস',
            _ => 'ReadEase',
          },
          style: const TextStyle(fontWeight: FontWeight.w700),
        ),
        actions: [
          if (_tabIndex == 0)
            IconButton(
              onPressed: _picking ? null : _pickBook,
              icon: const Icon(Icons.add_circle_outline),
              tooltip: 'PDF বা EPUB যোগ করুন',
            ),
        ],
      ),
      body: body,
      floatingActionButton: _tabIndex == 0
          ? FloatingActionButton.extended(
              onPressed: _picking ? null : _pickBook,
              icon: const Icon(Icons.folder_open_outlined),
              label: const Text('বই খুলুন'),
            )
          : null,
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.library_books_outlined),
            selectedIcon: Icon(Icons.library_books),
            label: 'সাম্প্রতিক',
          ),
          NavigationDestination(
            icon: Icon(Icons.bookmarks_outlined),
            selectedIcon: Icon(Icons.bookmarks),
            label: 'বুকমার্ক',
          ),
          NavigationDestination(
            icon: Icon(Icons.settings_outlined),
            selectedIcon: Icon(Icons.settings),
            label: 'সেটিংস',
          ),
        ],
      ),
    );
  }
}

class _LibraryGridBody extends StatelessWidget {
  const _LibraryGridBody({
    required this.books,
    required this.statusFilter,
    required this.onStatusFilterChanged,
    required this.onPickBook,
    required this.onOpenBook,
    required this.onLongPressBook,
  });

  final List<Book> books;
  final String statusFilter;
  final ValueChanged<String> onStatusFilterChanged;
  final VoidCallback onPickBook;
  final ValueChanged<Book> onOpenBook;
  final ValueChanged<Book> onLongPressBook;

  @override
  Widget build(BuildContext context) {
    if (books.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(28),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 380),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.menu_book_outlined, size: 54),
                const SizedBox(height: 16),
                Text(
                  'কোনো বই এখনো যোগ করা হয়নি',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w700,
                      ),
                ),
                const SizedBox(height: 8),
                Text(
                  'ReadEase কোনো বই বান্ডেল করে না। আপনার ডিভাইস থেকে PDF বা EPUB ফাইল বেছে নিন — ফাইল কপি না করেই পড়া যাবে।',
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        height: 1.55,
                      ),
                ),
                const SizedBox(height: 22),
                FilledButton.icon(
                  onPressed: onPickBook,
                  icon: const Icon(Icons.add),
                  label: const Text('ডিভাইস থেকে ফাইল বাছুন'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final readingCount = books.where((b) => b.readingStatus == 'reading').length;
    final unreadCount = books.where((b) => b.readingStatus == 'unread').length;
    final completedCount = books.where((b) => b.readingStatus == 'completed').length;

    final filtered = statusFilter == 'all'
        ? books
        : books.where((b) => b.readingStatus == statusFilter).toList();

    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: SegmentedButton<String>(
              segments: [
                ButtonSegment(value: 'all', label: Text('সবগুলো (\${books.length})')),
                ButtonSegment(value: 'reading', label: Text('চলমান (\$readingCount)')),
                ButtonSegment(value: 'unread', label: Text('অপঠিত (\$unreadCount)')),
                ButtonSegment(value: 'completed', label: Text('পড়া শেষ (\$completedCount)')),
              ],
              selected: {statusFilter},
              onSelectionChanged: (set) => onStatusFilterChanged(set.first),
            ),
          ),
          const SizedBox(height: 14),
          Expanded(
            child: filtered.isEmpty
                ? Center(
                    child: Text(
                      'এই তালিকায় কোনো বই নেই।',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  )
                : GridView.builder(
                    gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                      maxCrossAxisExtent: 190,
                      childAspectRatio: 0.62,
                      crossAxisSpacing: 14,
                      mainAxisSpacing: 18,
                    ),
                    itemCount: filtered.length,
                    itemBuilder: (context, index) {
                      final book = filtered[index];
                      return BookCard(
                        book: book,
                        onTap: () => onOpenBook(book),
                        onLongPress: () => onLongPressBook(book),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/pdf_reader_screen.dart',
    language: 'dart',
    category: 'screens',
    descriptionBn: 'PDF রিডার — পেজ/কন্টিনিউয়াস মোড, পিঞ্চ জুম, জাম্প টু পেজ, সার্চ, অটো সেভ ও ডার্ক ইনভার্ট',
    content: `import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pdfrx/pdfrx.dart';

import '../models/book.dart';
import '../services/file_picker_service.dart';
import '../services/providers.dart';
import '../services/tts_service.dart';
import '../widgets/bookmark_sheet.dart';
import '../widgets/highlight_sheet.dart';
import '../widgets/missing_file_view.dart';
import '../widgets/reader_toolbar.dart';

class PdfReaderScreen extends ConsumerStatefulWidget {
  const PdfReaderScreen({
    super.key,
    required this.book,
    this.initialPage,
  });

  final Book book;
  final int? initialPage;

  @override
  ConsumerState<PdfReaderScreen> createState() => _PdfReaderScreenState();
}

class _PdfReaderScreenState extends ConsumerState<PdfReaderScreen> {
  final _pdfController = PdfViewerController();
  late final PdfTextSearcher _textSearcher = PdfTextSearcher(_pdfController);
  final _searchController = TextEditingController();

  PdfDocument? _document;
  Uint8List? _bytes;
  bool _loading = true;
  bool _missing = false;
  bool _showSearch = false;
  bool _isSpeaking = false;
  int _currentPage = 1;
  int _totalPages = 1;

  static const _invertColorMatrix = <double>[
    -1, 0, 0, 0, 255,
    0, -1, 0, 0, 255,
    0, 0, -1, 0, 255,
    0, 0, 0, 1, 0,
  ];

  @override
  void initState() {
    super.initState();
    _currentPage = widget.initialPage ?? (widget.book.lastUnit > 0 ? widget.book.lastUnit : 1);
    _loadFile();
  }

  @override
  void dispose() {
    TtsService.instance.stop();
    _textSearcher.dispose();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _toggleTts() async {
    if (_isSpeaking) {
      await TtsService.instance.stop();
      if (mounted) setState(() => _isSpeaking = false);
      return;
    }

    final doc = _document;
    if (doc == null || _currentPage < 1 || _currentPage > doc.pages.length) return;

    try {
      final pageText = await doc.pages[_currentPage - 1].loadStructuredText();
      final text = pageText.fullText.trim();
      if (!mounted) return;
      if (text.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('এই পৃষ্ঠাটি স্ক্যান করা ছবি; পড়ার মতো টেক্সট পাওয়া যায়নি।'),
          ),
        );
        return;
      }
      final rate = ref.read(settingsProvider).ttsRate;
      setState(() => _isSpeaking = true);
      await TtsService.instance.speak(text, rate: rate);
    } catch (_) {
      if (mounted) {
        setState(() => _isSpeaking = false);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('অডিও চালু করতে সমস্যা হয়েছে।')),
        );
      }
    }
  }

  Future<void> _loadFile() async {
    setState(() {
      _loading = true;
      _missing = false;
    });
    try {
      final bytes = await FilePickerService.instance.readBytes(widget.book.filePathOrUri);
      if (!mounted) return;
      setState(() {
        _bytes = bytes;
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _missing = true;
        _loading = false;
      });
    }
  }

  void _saveProgress(int page, int total) {
    ref.read(libraryProvider.notifier).updateProgress(
          bookId: widget.book.id,
          lastUnit: page,
          totalUnits: total,
        );
  }

  Future<void> _showJumpToPageDialog() async {
    final controller = TextEditingController(text: '\$_currentPage');
    final target = await showDialog<int>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('পেজ নম্বরে যান'),
        content: TextField(
          controller: controller,
          keyboardType: TextInputType.number,
          autofocus: true,
          decoration: InputDecoration(
            hintText: '১ - \$_totalPages',
            border: const OutlineInputBorder(),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('বাতিল'),
          ),
          FilledButton(
            onPressed: () {
              final num = int.tryParse(controller.text.trim());
              Navigator.pop(ctx, num);
            },
            child: const Text('যান'),
          ),
        ],
      ),
    );
    controller.dispose();
    if (target != null && target >= 1 && target <= _totalPages) {
      await _pdfController.goToPage(pageNumber: target);
    }
  }

  void _openBookmarks() {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (_) => BookmarkSheet(
        book: widget.book,
        currentUnit: _currentPage,
        currentLabel: 'পৃষ্ঠা \$_currentPage',
        onJumpToUnit: (page) => _pdfController.goToPage(pageNumber: page),
      ),
    );
  }

  void _openHighlights() {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (_) => HighlightSheet(
        book: widget.book,
        currentUnit: _currentPage,
        currentLabel: 'পৃষ্ঠা \$_currentPage',
        onJumpToUnit: (page) => _pdfController.goToPage(pageNumber: page),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final settings = ref.watch(settingsProvider);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final invertColors = isDark && settings.pdfInvertInDark;

    return Scaffold(
      appBar: AppBar(
        title: _showSearch
            ? TextField(
                controller: _searchController,
                autofocus: true,
                decoration: const InputDecoration(
                  hintText: 'PDF-এ খুঁজুন...',
                  border: InputBorder.none,
                ),
                onSubmitted: (query) {
                  _textSearcher.startTextSearch(query, caseInsensitive: true);
                },
              )
            : Text(
                widget.book.title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
        actions: [
          IconButton(
            onPressed: _toggleTts,
            icon: Icon(_isSpeaking ? Icons.stop_circle_outlined : Icons.volume_up_outlined),
            tooltip: _isSpeaking ? 'অডিও বন্ধ করুন' : 'পড়ে শোনান',
          ),
          IconButton(
            onPressed: _openHighlights,
            icon: const Icon(Icons.edit_note_outlined),
            tooltip: 'হাইলাইট ও নোট',
          ),
          IconButton(
            onPressed: () {
              setState(() => _showSearch = !_showSearch);
              if (!_showSearch) {
                _textSearcher.resetTextSearch();
                _searchController.clear();
              }
            },
            icon: Icon(_showSearch ? Icons.close : Icons.search),
            tooltip: 'সার্চ',
          ),
          if (_showSearch) ...[
            IconButton(
              onPressed: () => _textSearcher.goToPrevMatch(),
              icon: const Icon(Icons.keyboard_arrow_up),
            ),
            IconButton(
              onPressed: () => _textSearcher.goToNextMatch(),
              icon: const Icon(Icons.keyboard_arrow_down),
            ),
          ],
          IconButton(
            onPressed: _openBookmarks,
            icon: const Icon(Icons.bookmark_border),
            tooltip: 'বুকমার্ক',
          ),
          PopupMenuButton<String>(
            onSelected: (value) {
              final notifier = ref.read(settingsProvider.notifier);
              if (value == 'scroll_mode') {
                notifier.update(
                  settings.copyWith(
                    pdfContinuousScroll: !settings.pdfContinuousScroll,
                  ),
                );
              } else if (value == 'invert') {
                notifier.update(
                  settings.copyWith(pdfInvertInDark: !settings.pdfInvertInDark),
                );
              } else if (value == 'jump') {
                _showJumpToPageDialog();
              }
            },
            itemBuilder: (ctx) => [
              CheckedPopupMenuItem(
                value: 'scroll_mode',
                checked: settings.pdfContinuousScroll,
                child: const Text('কন্টিনিউয়াস স্ক্রল'),
              ),
              CheckedPopupMenuItem(
                value: 'invert',
                checked: settings.pdfInvertInDark,
                child: const Text('ডার্ক মোডে রং উল্টে দিন'),
              ),
              const PopupMenuItem(
                value: 'jump',
                child: Text('পেজ নম্বরে যান'),
              ),
            ],
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _missing || _bytes == null
              ? MissingFileView(
                  fileName: widget.book.fileName,
                  onRelink: () async {
                    await ref
                        .read(libraryProvider.notifier)
                        .relinkBookFile(widget.book.id);
                    await _loadFile();
                  },
                  onRemove: () async {
                    await ref.read(libraryProvider.notifier).removeBook(widget.book);
                    if (mounted) Navigator.pop(context);
                  },
                )
              : ColorFiltered(
                  colorFilter: invertColors
                      ? const ColorFilter.matrix(_invertColorMatrix)
                      : const ColorFilter.mode(Colors.transparent, BlendMode.dst),
                  child: PdfViewer.data(
                    _bytes!,
                    sourceName: widget.book.fileName,
                    controller: _pdfController,
                    initialPageNumber: _currentPage,
                    params: PdfViewerParams(
                      maxScale: 5.0,
                      minScale: 0.8,
                      pagePaintCallbacks: [
                        _textSearcher.pageTextMatchPaintCallback,
                      ],
                      onViewerReady: (document, controller) {
                        _document = document;
                        setState(() => _totalPages = document.pages.length);
                        _saveProgress(_currentPage, document.pages.length);
                      },
                      onPageChanged: (pageNumber) {
                        if (pageNumber == null) return;
                        if (_isSpeaking) {
                          TtsService.instance.stop();
                          _isSpeaking = false;
                        }
                        setState(() => _currentPage = pageNumber);
                        _saveProgress(pageNumber, _totalPages);
                      },
                    ),
                  ),
                ),
      bottomNavigationBar: _missing || _loading
          ? null
          : ReaderToolbar(
              label: 'পৃষ্ঠা \$_currentPage / \$_totalPages',
              progress: _totalPages > 0 ? _currentPage / _totalPages : 0,
              onLabelTap: _showJumpToPageDialog,
              onPrevious: _currentPage > 1
                  ? () => _pdfController.goToPage(pageNumber: _currentPage - 1)
                  : null,
              onNext: _currentPage < _totalPages
                  ? () => _pdfController.goToPage(pageNumber: _currentPage + 1)
                  : null,
            ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/epub_reader_screen.dart',
    language: 'dart',
    category: 'screens',
    descriptionBn: 'EPUB রিডার — TOC ড্রয়ার, ফন্ট/লাইন স্পেসিং/মার্জিন/ফন্ট ফ্যামিলি, সাদা/সেপিয়া/কালো থিম ও বাংলা যুক্তাক্ষর সাপোর্ট',
    content: `import 'package:flutter/material.dart';
import 'package:flutter_html/flutter_html.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/book.dart';
import '../models/reader_settings.dart';
import '../services/epub_parser_service.dart';
import '../services/file_picker_service.dart';
import '../services/providers.dart';
import '../services/tts_service.dart';
import '../widgets/bookmark_sheet.dart';
import '../widgets/highlight_sheet.dart';
import '../widgets/missing_file_view.dart';
import '../widgets/reader_toolbar.dart';

class EpubReaderScreen extends ConsumerStatefulWidget {
  const EpubReaderScreen({
    super.key,
    required this.book,
    this.initialChapterIndex,
  });

  final Book book;
  final int? initialChapterIndex;

  @override
  ConsumerState<EpubReaderScreen> createState() => _EpubReaderScreenState();
}

class _EpubReaderScreenState extends ConsumerState<EpubReaderScreen> {
  final _scrollController = ScrollController();
  final _scaffoldKey = GlobalKey<ScaffoldState>();

  List<ParsedEpubChapter> _chapters = const [];
  int _chapterIndex = 0;
  bool _loading = true;
  bool _missing = false;
  bool _isSpeaking = false;

  @override
  void initState() {
    super.initState();
    _chapterIndex = widget.initialChapterIndex ?? widget.book.lastUnit;
    _loadEpub();
  }

  @override
  void dispose() {
    TtsService.instance.stop();
    _scrollController.dispose();
    super.dispose();
  }

  Future<void> _toggleTts() async {
    if (_isSpeaking) {
      await TtsService.instance.stop();
      if (mounted) setState(() => _isSpeaking = false);
      return;
    }
    if (_chapters.isEmpty) return;
    final html = _chapters[_chapterIndex].html;
    final rate = ref.read(settingsProvider).ttsRate;
    setState(() => _isSpeaking = true);
    await TtsService.instance.speak(html, rate: rate);
  }

  Future<void> _loadEpub() async {
    setState(() {
      _loading = true;
      _missing = false;
    });

    try {
      final bytes = await FilePickerService.instance.readBytes(widget.book.filePathOrUri);
      final flat = EpubParserService.instance.parseChapters(bytes);

      if (!mounted) return;
      final safeIdx = flat.isEmpty ? 0 : _chapterIndex.clamp(0, flat.length - 1);
      setState(() {
        _chapters = flat;
        _chapterIndex = safeIdx;
        _loading = false;
      });
      ref.read(libraryProvider.notifier).updateProgress(
            bookId: widget.book.id,
            lastUnit: safeIdx,
            totalUnits: flat.isNotEmpty ? flat.length : 1,
          );
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _missing = true;
        _loading = false;
      });
    }
  }

  void _goToChapter(int index) {
    if (_chapters.isEmpty) return;
    if (_isSpeaking) {
      TtsService.instance.stop();
      _isSpeaking = false;
    }
    final clamped = index.clamp(0, _chapters.length - 1);
    setState(() => _chapterIndex = clamped);
    if (_scrollController.hasClients) {
      _scrollController.jumpTo(0);
    }
    ref.read(libraryProvider.notifier).updateProgress(
          bookId: widget.book.id,
          lastUnit: clamped,
          totalUnits: _chapters.length,
        );
  }

  void _openAppearanceSheet() {
    showModalBottomSheet<void>(
      context: context,
      builder: (ctx) => Consumer(
        builder: (ctx, ref, _) {
          final s = ref.watch(settingsProvider);
          final notifier = ref.read(settingsProvider.notifier);

          return SafeArea(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'পাঠের সেটিংস',
                    style: Theme.of(ctx).textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w700,
                        ),
                  ),
                  const SizedBox(height: 16),
                  const Text('থিম'),
                  const SizedBox(height: 8),
                  SegmentedButton<EpubThemePreset>(
                    segments: const [
                      ButtonSegment(value: EpubThemePreset.white, label: Text('সাদা')),
                      ButtonSegment(value: EpubThemePreset.sepia, label: Text('সেপিয়া')),
                      ButtonSegment(value: EpubThemePreset.black, label: Text('কালো')),
                    ],
                    selected: {s.epubTheme},
                    onSelectionChanged: (set) =>
                        notifier.update(s.copyWith(epubTheme: set.first)),
                  ),
                  const SizedBox(height: 14),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('ফন্ট সাইজ'),
                      Text('\${s.epubFontSize.round()} pt'),
                    ],
                  ),
                  Slider(
                    value: s.epubFontSize,
                    min: 14,
                    max: 28,
                    divisions: 14,
                    onChanged: (v) => notifier.update(s.copyWith(epubFontSize: v)),
                  ),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('লাইন স্পেসিং'),
                      Text(s.epubLineHeight.toStringAsFixed(1)),
                    ],
                  ),
                  Slider(
                    value: s.epubLineHeight,
                    min: 1.3,
                    max: 2.3,
                    divisions: 10,
                    onChanged: (v) => notifier.update(s.copyWith(epubLineHeight: v)),
                  ),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('পাশের মার্জিন'),
                      Text('\${s.epubHorizontalMargin.round()} px'),
                    ],
                  ),
                  Slider(
                    value: s.epubHorizontalMargin,
                    min: 12,
                    max: 48,
                    divisions: 9,
                    onChanged: (v) =>
                        notifier.update(s.copyWith(epubHorizontalMargin: v)),
                  ),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('অডিও পড়ার গতি (TTS)'),
                      Text(s.ttsRate.toStringAsFixed(2)),
                    ],
                  ),
                  Slider(
                    value: s.ttsRate,
                    min: 0.25,
                    max: 1.0,
                    divisions: 15,
                    onChanged: (v) => notifier.update(s.copyWith(ttsRate: v)),
                  ),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    value: s.defaultFontFamily,
                    decoration: const InputDecoration(
                      labelText: 'ফন্ট ফ্যামিলি',
                      border: OutlineInputBorder(),
                      isDense: true,
                    ),
                    items: const [
                      DropdownMenuItem(
                        value: 'SolaimanLipi',
                        child: Text('SolaimanLipi (বাংলা)'),
                      ),
                      DropdownMenuItem(
                        value: 'NotoSansBengali',
                        child: Text('Noto Sans Bengali'),
                      ),
                      DropdownMenuItem(
                        value: 'NotoSerifBengali',
                        child: Text('Noto Serif Bengali'),
                      ),
                    ],
                    onChanged: (v) {
                      if (v != null) {
                        notifier.update(s.copyWith(defaultFontFamily: v));
                      }
                    },
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  void _openBookmarks() {
    final chapterTitle =
        _chapters.isNotEmpty ? _chapters[_chapterIndex].title : 'অধ্যায় \${_chapterIndex + 1}';
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (_) => BookmarkSheet(
        book: widget.book,
        currentUnit: _chapterIndex,
        currentLabel: chapterTitle,
        onJumpToUnit: _goToChapter,
      ),
    );
  }

  void _openHighlights() {
    final chapterTitle =
        _chapters.isNotEmpty ? _chapters[_chapterIndex].title : 'অধ্যায় \${_chapterIndex + 1}';
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (_) => HighlightSheet(
        book: widget.book,
        currentUnit: _chapterIndex,
        currentLabel: chapterTitle,
        onJumpToUnit: _goToChapter,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final settings = ref.watch(settingsProvider);

    final (bgColor, textColor) = switch (settings.epubTheme) {
      EpubThemePreset.white => (const Color(0xFFFFFFFF), const Color(0xFF18181B)),
      EpubThemePreset.sepia => (const Color(0xFFF4ECD8), const Color(0xFF3B2E1E)),
      EpubThemePreset.black => (const Color(0xFF111113), const Color(0xFFE4E4E7)),
    };

    final current = _chapters.isNotEmpty ? _chapters[_chapterIndex] : null;

    return Scaffold(
      key: _scaffoldKey,
      backgroundColor: bgColor,
      appBar: AppBar(
        backgroundColor: bgColor,
        foregroundColor: textColor,
        title: Text(
          current?.title ?? widget.book.title,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
        ),
        actions: [
          IconButton(
            onPressed: _toggleTts,
            icon: Icon(_isSpeaking ? Icons.stop_circle_outlined : Icons.volume_up_outlined),
            tooltip: _isSpeaking ? 'অডিও বন্ধ করুন' : 'পড়ে শোনান',
          ),
          IconButton(
            onPressed: _openHighlights,
            icon: const Icon(Icons.edit_note_outlined),
            tooltip: 'হাইলাইট ও নোট',
          ),
          IconButton(
            onPressed: () => _scaffoldKey.currentState?.openEndDrawer(),
            icon: const Icon(Icons.toc),
            tooltip: 'অধ্যায়ের তালিকা',
          ),
          IconButton(
            onPressed: _openAppearanceSheet,
            icon: const Icon(Icons.text_fields),
            tooltip: 'ফন্ট ও থিম',
          ),
          IconButton(
            onPressed: _openBookmarks,
            icon: const Icon(Icons.bookmark_border),
            tooltip: 'বুকমার্ক',
          ),
        ],
      ),
      endDrawer: Drawer(
        child: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 10),
                child: Text(
                  'অধ্যায়ের তালিকা (TOC)',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w700,
                      ),
                ),
              ),
              const Divider(height: 1),
              Expanded(
                child: ListView.builder(
                  itemCount: _chapters.length,
                  itemBuilder: (context, index) {
                    final selected = index == _chapterIndex;
                    return ListTile(
                      selected: selected,
                      title: Text(
                        _chapters[index].title,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      onTap: () {
                        Navigator.pop(context);
                        _goToChapter(index);
                      },
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _missing
              ? MissingFileView(
                  fileName: widget.book.fileName,
                  onRelink: () async {
                    await ref
                        .read(libraryProvider.notifier)
                        .relinkBookFile(widget.book.id);
                    await _loadEpub();
                  },
                  onRemove: () async {
                    await ref.read(libraryProvider.notifier).removeBook(widget.book);
                    if (mounted) Navigator.pop(context);
                  },
                )
              : current == null
                  ? Center(
                      child: Text(
                        'এই EPUB-এ পড়ার মতো কোনো অধ্যায় নেই।',
                        style: TextStyle(color: textColor),
                      ),
                    )
                  : SingleChildScrollView(
                      controller: _scrollController,
                      padding: EdgeInsets.symmetric(
                        horizontal: settings.epubHorizontalMargin,
                        vertical: 20,
                      ),
                      child: Html(
                        data: current.html,
                        style: {
                          'body': Style(
                            color: textColor,
                            fontFamily: settings.defaultFontFamily,
                            fontSize: FontSize(settings.epubFontSize),
                            lineHeight: LineHeight(settings.epubLineHeight),
                            margin: Margins.zero,
                          ),
                          'p': Style(
                            margin: Margins.only(bottom: 14),
                          ),
                          'h1, h2, h3': Style(
                            color: textColor,
                            fontWeight: FontWeight.w700,
                            lineHeight: const LineHeight(1.35),
                          ),
                        },
                      ),
                    ),
      bottomNavigationBar: _missing || _loading || _chapters.isEmpty
          ? null
          : ReaderToolbar(
              label: 'অধ্যায় \${_chapterIndex + 1} / \${_chapters.length}',
              progress: (_chapterIndex + 1) / _chapters.length,
              onLabelTap: () => _scaffoldKey.currentState?.openEndDrawer(),
              onPrevious:
                  _chapterIndex > 0 ? () => _goToChapter(_chapterIndex - 1) : null,
              onNext: _chapterIndex < _chapters.length - 1
                  ? () => _goToChapter(_chapterIndex + 1)
                  : null,
            ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/bookmarks_screen.dart',
    language: 'dart',
    category: 'screens',
    descriptionBn: 'সকল বইয়ের বুকমার্ক ও হাইলাইট/নোট তালিকা এবং মুছে ফেলার স্ক্রিন',
    content: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/book.dart';
import '../services/providers.dart';

class BookmarksScreen extends ConsumerStatefulWidget {
  const BookmarksScreen({super.key, required this.onOpenBook});

  final ValueChanged<Book> onOpenBook;

  @override
  ConsumerState<BookmarksScreen> createState() => _BookmarksScreenState();
}

class _BookmarksScreenState extends ConsumerState<BookmarksScreen> {
  int _mode = 0; // 0: bookmarks, 1: highlights

  static Color _swatchColor(String key) {
    return switch (key) {
      'teal' => const Color(0xFF0F766E),
      'rose' => const Color(0xFFBE123C),
      _ => const Color(0xFFCA8A04),
    };
  }

  @override
  Widget build(BuildContext context) {
    final bookmarks = ref.watch(bookmarksProvider);
    final highlights = ref.watch(highlightsProvider);
    final books = ref.watch(libraryProvider);

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
          child: SizedBox(
            width: double.infinity,
            child: SegmentedButton<int>(
              segments: [
                ButtonSegment(value: 0, label: Text('বুকমার্ক (\${bookmarks.length})')),
                ButtonSegment(value: 1, label: Text('হাইলাইট ও নোট (\${highlights.length})')),
              ],
              selected: {_mode},
              onSelectionChanged: (set) => setState(() => _mode = set.first),
            ),
          ),
        ),
        Expanded(
          child: _mode == 0
              ? bookmarks.isEmpty
                  ? const Center(
                      child: Padding(
                        padding: EdgeInsets.all(24),
                        child: Text(
                          'এখনো কোনো বুকমার্ক সংরক্ষণ করা হয়নি। বই পড়ার সময় বুকমার্ক আইকনে ট্যাপ করে যোগ করুন।',
                          textAlign: TextAlign.center,
                        ),
                      ),
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.all(16),
                      itemCount: bookmarks.length,
                      separatorBuilder: (_, __) => const Divider(height: 1),
                      itemBuilder: (context, index) {
                        final bm = bookmarks[index];
                        return ListTile(
                          leading: Icon(
                            bm.format == BookFormat.pdf
                                ? Icons.picture_as_pdf_outlined
                                : Icons.menu_book_outlined,
                          ),
                          title: Text(bm.bookTitle, maxLines: 1, overflow: TextOverflow.ellipsis),
                          subtitle: Text(
                            bm.note != null ? '\${bm.label} — \${bm.note}' : bm.label,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                          onTap: () {
                            final match = books.where((b) => b.id == bm.bookId).firstOrNull;
                            if (match != null) {
                              widget.onOpenBook(match.copyWith(lastUnit: bm.unitIndex));
                            }
                          },
                          trailing: IconButton(
                            icon: const Icon(Icons.delete_outline),
                            onPressed: () =>
                                ref.read(bookmarksProvider.notifier).deleteBookmark(bm.id),
                          ),
                        );
                      },
                    )
              : highlights.isEmpty
                  ? const Center(
                      child: Padding(
                        padding: EdgeInsets.all(24),
                        child: Text(
                          'এখনো কোনো হাইলাইট বা নোট নেই। পড়ার সময় নোট আইকনে ট্যাপ করে যোগ করুন।',
                          textAlign: TextAlign.center,
                        ),
                      ),
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.all(16),
                      itemCount: highlights.length,
                      separatorBuilder: (_, __) => const Divider(height: 1),
                      itemBuilder: (context, index) {
                        final h = highlights[index];
                        return ListTile(
                          leading: Container(
                            width: 4,
                            height: 44,
                            decoration: BoxDecoration(
                              color: _swatchColor(h.colorKey),
                              borderRadius: BorderRadius.circular(4),
                            ),
                          ),
                          title: Text(
                            h.quote,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                          subtitle: Text(
                            h.note != null
                                ? '\${h.bookTitle} · \${h.unitLabel} — \${h.note}'
                                : '\${h.bookTitle} · \${h.unitLabel}',
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                          onTap: () {
                            final match = books.where((b) => b.id == h.bookId).firstOrNull;
                            if (match != null) {
                              widget.onOpenBook(match.copyWith(lastUnit: h.unitIndex));
                            }
                          },
                          trailing: IconButton(
                            icon: const Icon(Icons.delete_outline),
                            onPressed: () =>
                                ref.read(highlightsProvider.notifier).deleteHighlight(h.id),
                          ),
                        );
                      },
                    ),
        ),
      ],
    );
  }
}
`,
  },
  {
    path: 'lib/screens/settings_screen.dart',
    language: 'dart',
    category: 'screens',
    descriptionBn: 'গ্লোবাল সেটিংস — থিম মোড, SolaimanLipi ডিফল্ট বাংলা ফন্ট, TTS গতি, স্ক্রিন বন্ধ না হওয়া ও প্রাইভেসি তথ্য',
    content: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../services/providers.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final settings = ref.watch(settingsProvider);
    final notifier = ref.read(settingsProvider.notifier);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          'অ্যাপ থিম',
          style: Theme.of(context).textTheme.titleSmall?.copyWith(
                fontWeight: FontWeight.w700,
              ),
        ),
        const SizedBox(height: 10),
        SegmentedButton<int>(
          segments: const [
            ButtonSegment(value: 0, label: Text('সিস্টেম')),
            ButtonSegment(value: 1, label: Text('লাইট')),
            ButtonSegment(value: 2, label: Text('ডার্ক')),
          ],
          selected: {settings.themeModeIndex},
          onSelectionChanged: (set) =>
              notifier.update(settings.copyWith(themeModeIndex: set.first)),
        ),
        const SizedBox(height: 24),
        DropdownButtonFormField<String>(
          value: settings.defaultFontFamily,
          decoration: const InputDecoration(
            labelText: 'ডিফল্ট ফন্ট',
            border: OutlineInputBorder(),
          ),
          items: const [
            DropdownMenuItem(
              value: 'SolaimanLipi',
              child: Text('SolaimanLipi (বাংলা)'),
            ),
            DropdownMenuItem(
              value: 'NotoSansBengali',
              child: Text('Noto Sans Bengali'),
            ),
            DropdownMenuItem(
              value: 'NotoSerifBengali',
              child: Text('Noto Serif Bengali'),
            ),
          ],
          onChanged: (value) {
            if (value != null) {
              notifier.update(settings.copyWith(defaultFontFamily: value));
            }
          },
        ),
        const SizedBox(height: 18),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text('অডিও পড়ার গতি (TTS)'),
            Text(settings.ttsRate.toStringAsFixed(2)),
          ],
        ),
        Slider(
          value: settings.ttsRate,
          min: 0.25,
          max: 1.0,
          divisions: 15,
          onChanged: (v) => notifier.update(settings.copyWith(ttsRate: v)),
        ),
        const SizedBox(height: 8),
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          title: const Text('পড়ার সময় স্ক্রিন বন্ধ না হওয়া'),
          subtitle: const Text('বই খোলা থাকলে ডিসপ্লে চালু রাখবে (Wakelock)'),
          value: settings.keepScreenAwake,
          onChanged: (v) =>
              notifier.update(settings.copyWith(keepScreenAwake: v)),
        ),
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          title: const Text('ডার্ক মোডে PDF-এর রং উল্টে দিন'),
          subtitle: const Text('রাতে সাদা পাতা চোখে কম চাপ ফেলবে'),
          value: settings.pdfInvertInDark,
          onChanged: (v) =>
              notifier.update(settings.copyWith(pdfInvertInDark: v)),
        ),
        const Divider(height: 32),
        Text(
          'প্রাইভেসি ও অফলাইন নিরাপত্তা',
          style: Theme.of(context).textTheme.titleSmall?.copyWith(
                fontWeight: FontWeight.w700,
              ),
        ),
        const SizedBox(height: 8),
        Text(
          'ReadEase সম্পূর্ণ অফলাইনে কাজ করে। কোনো বই, বুকমার্ক, হাইলাইট বা ব্যবহারের তথ্য কোনো সার্ভারে পাঠানো হয় না।',
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
                height: 1.55,
              ),
        ),
      ],
    );
  }
}
`,
  },
];
