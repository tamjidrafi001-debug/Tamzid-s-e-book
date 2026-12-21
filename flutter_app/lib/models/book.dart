import 'package:hive/hive.dart';

enum BookFormat { pdf, epub }

class Book {
  const Book({
    required this.id,
    required this.title,
    required this.filePathOrUri,
    required this.fileName,
    required this.format,
    required this.fileSizeBytes,
    this.author,
    this.coverPath,
    this.totalUnits = 1,
    this.lastUnit = 0,
    this.statusOverride,
    required this.lastOpenedAt,
    required this.addedAt,
  });

  final String id;
  final String title;
  final String? author;

  /// Android content:// persistable URI or iOS/desktop file path.
  /// ReadEase does NOT copy the source book file into app storage.
  final String filePathOrUri;
  final String fileName;
  final BookFormat format;
  final int fileSizeBytes;

  /// Optional small thumbnail image cached locally from PDF page 1 / EPUB cover.
  final String? coverPath;

  /// Total pages (PDF) or chapters (EPUB).
  final int totalUnits;

  /// 1-based page for PDF, 0-based chapter index for EPUB.
  final int lastUnit;

  /// Optional manual status override: 'unread', 'reading', or 'completed'.
  final String? statusOverride;
  final DateTime lastOpenedAt;
  final DateTime addedAt;

  bool get isContentUri => filePathOrUri.startsWith('content://');

  double get progressPercent {
    if (totalUnits <= 0) return 0;
    final completed = format == BookFormat.pdf ? lastUnit : (lastUnit + 1);
    return ((completed / totalUnits) * 100).clamp(0, 100);
  }

  /// Returns 'unread', 'reading', or 'completed'.
  String get readingStatus {
    if (statusOverride == 'unread' ||
        statusOverride == 'reading' ||
        statusOverride == 'completed') {
      return statusOverride!;
    }
    if (progressPercent >= 98) return 'completed';
    final started = format == BookFormat.pdf ? lastUnit > 1 : lastUnit > 0;
    if (started || progressPercent > 0) return 'reading';
    return 'unread';
  }

  Book copyWith({
    String? title,
    String? author,
    String? filePathOrUri,
    String? fileName,
    int? fileSizeBytes,
    String? coverPath,
    int? totalUnits,
    int? lastUnit,
    String? statusOverride,
    bool clearStatusOverride = false,
    DateTime? lastOpenedAt,
  }) {
    return Book(
      id: id,
      title: title ?? this.title,
      author: author ?? this.author,
      filePathOrUri: filePathOrUri ?? this.filePathOrUri,
      fileName: fileName ?? this.fileName,
      format: format,
      fileSizeBytes: fileSizeBytes ?? this.fileSizeBytes,
      coverPath: coverPath ?? this.coverPath,
      totalUnits: totalUnits ?? this.totalUnits,
      lastUnit: lastUnit ?? this.lastUnit,
      statusOverride: clearStatusOverride
          ? null
          : (statusOverride ?? this.statusOverride),
      lastOpenedAt: lastOpenedAt ?? this.lastOpenedAt,
      addedAt: addedAt,
    );
  }
}

class BookAdapter extends TypeAdapter<Book> {
  @override
  final int typeId = 1;

  @override
  Book read(BinaryReader reader) {
    final fields = reader.readMap().cast<String, dynamic>();
    return Book(
      id: fields['id'] as String,
      title: fields['title'] as String,
      author: fields['author'] as String?,
      filePathOrUri: fields['filePathOrUri'] as String,
      fileName: fields['fileName'] as String,
      format: fields['format'] == 'epub' ? BookFormat.epub : BookFormat.pdf,
      fileSizeBytes: (fields['fileSizeBytes'] as int?) ?? 0,
      coverPath: fields['coverPath'] as String?,
      totalUnits: (fields['totalUnits'] as int?) ?? 1,
      lastUnit: (fields['lastUnit'] as int?) ?? 0,
      statusOverride: fields['statusOverride'] as String?,
      lastOpenedAt: DateTime.fromMillisecondsSinceEpoch(
        (fields['lastOpenedAt'] as int?) ?? DateTime.now().millisecondsSinceEpoch,
      ),
      addedAt: DateTime.fromMillisecondsSinceEpoch(
        (fields['addedAt'] as int?) ?? DateTime.now().millisecondsSinceEpoch,
      ),
    );
  }

  @override
  void write(BinaryWriter writer, Book obj) {
    writer.writeMap({
      'id': obj.id,
      'title': obj.title,
      'author': obj.author,
      'filePathOrUri': obj.filePathOrUri,
      'fileName': obj.fileName,
      'format': obj.format.name,
      'fileSizeBytes': obj.fileSizeBytes,
      'coverPath': obj.coverPath,
      'totalUnits': obj.totalUnits,
      'lastUnit': obj.lastUnit,
      'statusOverride': obj.statusOverride,
      'lastOpenedAt': obj.lastOpenedAt.millisecondsSinceEpoch,
      'addedAt': obj.addedAt.millisecondsSinceEpoch,
    });
  }
}
