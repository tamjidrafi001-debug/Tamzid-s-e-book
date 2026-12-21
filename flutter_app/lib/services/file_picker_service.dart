import 'dart:io';
import 'dart:typed_data';

import 'package:file_picker/file_picker.dart';
import 'package:flutter/services.dart';
import 'package:path/path.dart' as p;
import '../models/book.dart';

class PickedBookFile {
  const PickedBookFile({
    required this.uriOrPath,
    required this.fileName,
    required this.format,
    required this.sizeBytes,
  });

  final String uriOrPath;
  final String fileName;
  final BookFormat format;
  final int sizeBytes;
}

class FilePickerService {
  FilePickerService._();
  static final FilePickerService instance = FilePickerService._();

  static const _channel = MethodChannel('com.readease.app/persistable_uri');

  /// Picks a PDF or EPUB file without copying it into app storage.
  /// On Android, uses ACTION_OPEN_DOCUMENT + takePersistableUriPermission.
  Future<PickedBookFile?> pickBookFile() async {
    if (Platform.isAndroid) {
      final result = await _channel.invokeMapMethod<String, dynamic>(
        'pickPersistableDocument',
      );
      if (result == null) return null;

      final uri = result['uri'] as String?;
      final name = (result['name'] as String?) ?? 'book.pdf';
      final size = (result['size'] as num?)?.toInt() ?? 0;
      if (uri == null || uri.isEmpty) return null;

      final format = _detectFormat(name, result['mimeType'] as String?);
      if (format == null) return null;

      return PickedBookFile(
        uriOrPath: uri,
        fileName: name,
        format: format,
        sizeBytes: size,
      );
    }

    // iOS & Desktop: pick path via file_picker without copying bytes
    final picked = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: const ['pdf', 'epub'],
      withData: false,
      allowMultiple: false,
    );
    if (picked == null || picked.files.isEmpty) return null;

    final file = picked.files.first;
    final path = file.path;
    if (path == null || path.isEmpty) return null;

    final format = _detectFormat(file.name, null);
    if (format == null) return null;

    return PickedBookFile(
      uriOrPath: path,
      fileName: file.name,
      format: format,
      sizeBytes: file.size,
    );
  }

  Future<bool> existsAndReadable(String uriOrPath) async {
    if (uriOrPath.startsWith('content://') && Platform.isAndroid) {
      try {
        final ok = await _channel.invokeMethod<bool>(
          'isUriReadable',
          {'uri': uriOrPath},
        );
        return ok ?? false;
      } catch (_) {
        return false;
      }
    }

    try {
      return await File(uriOrPath).exists();
    } catch (_) {
      return false;
    }
  }

  Future<Uint8List> readBytes(String uriOrPath) async {
    if (uriOrPath.startsWith('content://') && Platform.isAndroid) {
      final bytes = await _channel.invokeMethod<Uint8List>(
        'readUriBytes',
        {'uri': uriOrPath},
      );
      if (bytes == null) {
        throw const FileSystemException('ফাইলটি পড়া যায়নি বা মুছে ফেলা হয়েছে।');
      }
      return bytes;
    }

    final file = File(uriOrPath);
    if (!await file.exists()) {
      throw const FileSystemException('ফাইলটি ডিভাইসে পাওয়া যায়নি।');
    }
    return file.readAsBytes();
  }

  Future<void> releaseUriPermissionIfNeeded(String uriOrPath) async {
    if (uriOrPath.startsWith('content://') && Platform.isAndroid) {
      try {
        await _channel.invokeMethod('releasePersistableUri', {'uri': uriOrPath});
      } catch (_) {
        // Ignore safely
      }
    }
  }

  BookFormat? _detectFormat(String name, String? mimeType) {
    final ext = p.extension(name).toLowerCase();
    if (ext == '.pdf' || mimeType == 'application/pdf') return BookFormat.pdf;
    if (ext == '.epub' || mimeType == 'application/epub+zip') {
      return BookFormat.epub;
    }
    return null;
  }
}
