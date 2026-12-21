import 'package:hive/hive.dart';
import 'book.dart';

class Bookmark {
  const Bookmark({
    required this.id,
    required this.bookId,
    required this.bookTitle,
    required this.format,
    required this.unitIndex,
    required this.label,
    this.note,
    required this.createdAt,
  });

  final String id;
  final String bookId;
  final String bookTitle;
  final BookFormat format;

  /// 1-based page for PDF, 0-based chapter index for EPUB.
  final int unitIndex;
  final String label;
  final String? note;
  final DateTime createdAt;
}

class BookmarkAdapter extends TypeAdapter<Bookmark> {
  @override
  final int typeId = 2;

  @override
  Bookmark read(BinaryReader reader) {
    final fields = reader.readMap().cast<String, dynamic>();
    return Bookmark(
      id: fields['id'] as String,
      bookId: fields['bookId'] as String,
      bookTitle: fields['bookTitle'] as String,
      format: fields['format'] == 'epub' ? BookFormat.epub : BookFormat.pdf,
      unitIndex: (fields['unitIndex'] as int?) ?? 1,
      label: fields['label'] as String,
      note: fields['note'] as String?,
      createdAt: DateTime.fromMillisecondsSinceEpoch(
        (fields['createdAt'] as int?) ?? DateTime.now().millisecondsSinceEpoch,
      ),
    );
  }

  @override
  void write(BinaryWriter writer, Bookmark obj) {
    writer.writeMap({
      'id': obj.id,
      'bookId': obj.bookId,
      'bookTitle': obj.bookTitle,
      'format': obj.format.name,
      'unitIndex': obj.unitIndex,
      'label': obj.label,
      'note': obj.note,
      'createdAt': obj.createdAt.millisecondsSinceEpoch,
    });
  }
}
