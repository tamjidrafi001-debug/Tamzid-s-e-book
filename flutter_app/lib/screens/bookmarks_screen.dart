import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/book.dart';
import '../services/providers.dart';

class BookmarksScreen extends ConsumerWidget {
  const BookmarksScreen({super.key, required this.onOpenBook});

  final ValueChanged<Book> onOpenBook;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final bookmarks = ref.watch(bookmarksProvider);
    final books = ref.watch(libraryProvider);

    if (bookmarks.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Text(
            'এখনো কোনো বুকমার্ক সংরক্ষণ করা হয়নি। বই পড়ার সময় বুকমার্ক আইকনে ট্যাপ করে যোগ করুন।',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(height: 1.55),
          ),
        ),
      );
    }

    return ListView.separated(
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
            bm.note != null ? '${bm.label} — ${bm.note}' : bm.label,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
          onTap: () {
            final match = books.where((b) => b.id == bm.bookId).firstOrNull;
            if (match != null) {
              onOpenBook(match.copyWith(lastUnit: bm.unitIndex));
            }
          },
          trailing: IconButton(
            icon: const Icon(Icons.delete_outline),
            onPressed: () =>
                ref.read(bookmarksProvider.notifier).deleteBookmark(bm.id),
          ),
        );
      },
    );
  }
}
