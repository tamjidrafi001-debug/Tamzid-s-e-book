import 'package:hive/hive.dart';
import 'book.dart';

class Highlight {
  const Highlight({
    required this.id,
    required this.bookId,
    required this.bookTitle,
    required this.format,
    required this.unitIndex,
    required this.unitLabel,
    required this.quote,
    this.note,
    this.colorKey = 'yellow',
    required this.createdAt,
  });

  final String id;
  final String bookId;
  final String bookTitle;
  final BookFormat format;
  final int unitIndex;
  final String unitLabel;
  final String quote;
  final String? note;
  final String colorKey; // yellow, teal, rose
  final DateTime createdAt;
}

class HighlightAdapter extends TypeAdapter<Highlight> {
  @override
  final int typeId = 3;

  @override
  Highlight read(BinaryReader reader) {
    final fields = reader.readMap().cast<String, dynamic>();
    return Highlight(
      id: fields['id'] as String,
      bookId: fields['bookId'] as String,
      bookTitle: fields['bookTitle'] as String,
      format: fields['format'] == 'epub' ? BookFormat.epub : BookFormat.pdf,
      unitIndex: (fields['unitIndex'] as int?) ?? 1,
      unitLabel: (fields['unitLabel'] as String?) ?? '',
      quote: (fields['quote'] as String?) ?? '',
      note: fields['note'] as String?,
      colorKey: (fields['colorKey'] as String?) ?? 'yellow',
      createdAt: DateTime.fromMillisecondsSinceEpoch(
        (fields['createdAt'] as int?) ?? DateTime.now().millisecondsSinceEpoch,
      ),
    );
  }

  @override
  void write(BinaryWriter writer, Highlight obj) {
    writer.writeMap({
      'id': obj.id,
      'bookId': obj.bookId,
      'bookTitle': obj.bookTitle,
      'format': obj.format.name,
      'unitIndex': obj.unitIndex,
      'unitLabel': obj.unitLabel,
      'quote': obj.quote,
      'note': obj.note,
      'colorKey': obj.colorKey,
      'createdAt': obj.createdAt.millisecondsSinceEpoch,
    });
  }
}
