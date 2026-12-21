import 'package:flutter/material.dart';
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
        SnackBar(content: Text('ফাইল খুলতে সমস্যা হয়েছে: $e')),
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
            '"${book.fileName}" ফাইলটি মুছে ফেলা হয়েছে বা অন্য ফোল্ডারে সরানো হয়েছে।',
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
              leading: const Icon(Icons.folder_open_outlined),
              title: const Text('ফাইল পুনরায় লিংক করুন'),
              onTap: () async {
                Navigator.pop(ctx);
                await ref.read(libraryProvider.notifier).relinkBookFile(book.id);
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
                await ref.read(libraryProvider.notifier).removeBook(book);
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
          onPickBook: _pickBook,
          onOpenBook: _openBook,
          onLongPressBook: _showBookActions,
        ),
    };

    return Scaffold(
      appBar: AppBar(
        title: Text(
          switch (_tabIndex) {
            1 => 'বুকমার্ক',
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
    required this.onPickBook,
    required this.onOpenBook,
    required this.onLongPressBook,
  });

  final List<Book> books;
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

    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'সাম্প্রতিক বই (${books.length})',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
          ),
          const SizedBox(height: 14),
          Expanded(
            child: GridView.builder(
              gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                maxCrossAxisExtent: 190,
                childAspectRatio: 0.62,
                crossAxisSpacing: 14,
                mainAxisSpacing: 18,
              ),
              itemCount: books.length,
              itemBuilder: (context, index) {
                final book = books[index];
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
