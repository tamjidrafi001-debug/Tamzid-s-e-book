import 'dart:typed_data';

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
    final controller = TextEditingController(text: '$_currentPage');
    final target = await showDialog<int>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('পেজ নম্বরে যান'),
        content: TextField(
          controller: controller,
          keyboardType: TextInputType.number,
          autofocus: true,
          decoration: InputDecoration(
            hintText: '১ - $_totalPages',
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
        currentLabel: 'পৃষ্ঠা $_currentPage',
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
        currentLabel: 'পৃষ্ঠা $_currentPage',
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
              label: 'পৃষ্ঠা $_currentPage / $_totalPages',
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
