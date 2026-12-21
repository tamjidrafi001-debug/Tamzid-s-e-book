import 'package:flutter/material.dart';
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
              'হাইলাইট ও নোট — ${widget.currentLabel}',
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
                        h.note != null ? '${h.unitLabel} · ${h.note}' : h.unitLabel,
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
