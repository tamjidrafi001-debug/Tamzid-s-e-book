import 'package:flutter/material.dart';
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
                      Text('${s.epubFontSize.round()} pt'),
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
                      Text('${s.epubHorizontalMargin.round()} px'),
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
        _chapters.isNotEmpty ? _chapters[_chapterIndex].title : 'অধ্যায় ${_chapterIndex + 1}';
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
        _chapters.isNotEmpty ? _chapters[_chapterIndex].title : 'অধ্যায় ${_chapterIndex + 1}';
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
              label: 'অধ্যায় ${_chapterIndex + 1} / ${_chapters.length}',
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
