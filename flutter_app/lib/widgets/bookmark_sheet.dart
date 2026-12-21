import 'package:flutter/material.dart';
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
              'বুকমার্ক — ${widget.currentLabel}',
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
