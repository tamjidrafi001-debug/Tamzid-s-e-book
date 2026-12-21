import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:pdfrx/pdfrx.dart';

class PdfCoverService {
  PdfCoverService._();
  static final PdfCoverService instance = PdfCoverService._();

  /// Renders page 1 of a PDF into a small PNG thumbnail under app cache/covers.
  /// Returns the thumbnail path and total page count.
  Future<({String? coverPath, int pageCount})> extractCoverAndPageCount({
    required String bookId,
    required Uint8List pdfBytes,
  }) async {
    PdfDocument? doc;
    try {
      doc = await PdfDocument.openData(pdfBytes);
      final pageCount = doc.pages.length;
      if (pageCount == 0) {
        return (coverPath: null, pageCount: 0);
      }

      final page = doc.pages.first;
      final targetWidth = 320.0;
      final scale = targetWidth / page.width;
      final pdfImage = await page.render(
        fullWidth: page.width * scale,
        fullHeight: page.height * scale,
      );
      if (pdfImage == null) {
        return (coverPath: null, pageCount: pageCount);
      }

      final uiImage = await pdfImage.createImage();
      final byteData = await uiImage.toByteData(format: ui.ImageByteFormat.png);
      pdfImage.dispose();
      uiImage.dispose();

      if (byteData == null) {
        return (coverPath: null, pageCount: pageCount);
      }

      final dir = await getApplicationSupportDirectory();
      final coversDir = Directory(p.join(dir.path, 'covers'));
      if (!await coversDir.exists()) {
        await coversDir.create(recursive: true);
      }

      final outFile = File(p.join(coversDir.path, '$bookId.png'));
      await outFile.writeAsBytes(byteData.buffer.asUint8List(), flush: true);

      return (coverPath: outFile.path, pageCount: pageCount);
    } catch (_) {
      return (coverPath: null, pageCount: 1);
    } finally {
      await doc?.dispose();
    }
  }
}
