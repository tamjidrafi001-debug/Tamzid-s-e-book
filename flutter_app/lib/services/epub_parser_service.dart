import 'dart:convert';
import 'dart:typed_data';

import 'package:archive/archive.dart';
import 'package:xml/xml.dart';

class ParsedEpubChapter {
  const ParsedEpubChapter({
    required this.title,
    required this.html,
  });

  final String title;
  final String html;
}

class EpubParserService {
  EpubParserService._();
  static final EpubParserService instance = EpubParserService._();

  List<ParsedEpubChapter> parseChapters(Uint8List bytes) {
    final archive = ZipDecoder().decodeBytes(bytes);
    final filesByLowerPath = <String, ArchiveFile>{};

    for (final file in archive) {
      if (file.isFile) {
        final normalized = file.name.replaceAll('\\', '/').toLowerCase();
        filesByLowerPath[normalized] = file;
      }
    }

    String? readText(String path) {
      final entry = filesByLowerPath[Uri.decodeFull(path).toLowerCase()];
      if (entry == null) return null;
      final content = entry.content;
      if (content is List<int>) {
        return utf8.decode(content, allowMalformed: true);
      }
      return null;
    }

    String resolvePath(String basePath, String relative) {
      final cleanRel = relative.split('#').first;
      if (cleanRel.startsWith('/')) return cleanRel.substring(1);
      final baseParts = basePath.split('/');
      if (baseParts.isNotEmpty) baseParts.removeLast();
      final combined = <String>[...baseParts];
      for (final part in cleanRel.split('/')) {
        if (part.isEmpty || part == '.') continue;
        if (part == '..') {
          if (combined.isNotEmpty) combined.removeLast();
        } else {
          combined.add(part);
        }
      }
      return combined.join('/');
    }

    final containerXml = readText('META-INF/container.xml');
    if (containerXml == null) return const [];

    final containerDoc = XmlDocument.parse(containerXml);
    final rootfile = containerDoc.findAllElements('rootfile').firstOrNull;
    final opfPath = rootfile?.getAttribute('full-path');
    if (opfPath == null || opfPath.isEmpty) return const [];

    final opfXml = readText(opfPath);
    if (opfXml == null) return const [];

    final opfDoc = XmlDocument.parse(opfXml);
    final manifest = <String, String>{};
    for (final item in opfDoc.findAllElements('item')) {
      final id = item.getAttribute('id');
      final href = item.getAttribute('href');
      if (id != null && href != null) {
        manifest[id] = resolvePath(opfPath, href);
      }
    }

    final chapters = <ParsedEpubChapter>[];
    var index = 0;

    for (final itemRef in opfDoc.findAllElements('itemref')) {
      final idref = itemRef.getAttribute('idref');
      if (idref == null) continue;
      final chapterPath = manifest[idref];
      if (chapterPath == null) continue;

      final rawHtml = readText(chapterPath);
      if (rawHtml == null || rawHtml.trim().isEmpty) continue;

      final bodyMatch = RegExp(
        r'<body[^>]*>([\s\S]*?)</body>',
        caseSensitive: false,
      ).firstMatch(rawHtml);
      final bodyHtml = bodyMatch?.group(1) ?? rawHtml;

      final headingMatch = RegExp(
        r'<h[1-3][^>]*>([\s\S]*?)</h[1-3]>',
        caseSensitive: false,
      ).firstMatch(bodyHtml);
      final rawTitle = headingMatch?.group(1)?.replaceAll(RegExp(r'<[^>]+>'), '').trim();
      final title = (rawTitle != null && rawTitle.isNotEmpty)
          ? rawTitle
          : 'অধ্যায় ${index + 1}';

      chapters.add(ParsedEpubChapter(title: title, html: bodyHtml));
      index++;
    }

    return chapters;
  }
}
