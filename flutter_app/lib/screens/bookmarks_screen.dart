import 'package:flutter/material.dart';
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
                ButtonSegment(value: 0, label: Text('বুকমার্ক (${bookmarks.length})')),
                ButtonSegment(value: 1, label: Text('হাইলাইট ও নোট (${highlights.length})')),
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
                            bm.note != null ? '${bm.label} — ${bm.note}' : bm.label,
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
                                ? '${h.bookTitle} · ${h.unitLabel} — ${h.note}'
                                : '${h.bookTitle} · ${h.unitLabel}',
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
