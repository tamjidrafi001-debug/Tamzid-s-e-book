import 'package:flutter_tts/flutter_tts.dart';

class TtsService {
  TtsService._();
  static final TtsService instance = TtsService._();

  final FlutterTts _tts = FlutterTts();
  bool _initialized = false;

  Future<void> _ensureInit() async {
    if (_initialized) return;
    _initialized = true;
    await _tts.awaitSpeakCompletion(false);
  }

  Future<void> speak(String rawText, {double rate = 0.5}) async {
    await _ensureInit();
    final cleaned = rawText
        .replaceAll(RegExp(r'<[^>]+>'), ' ')
        .replaceAll(RegExp(r'\s+'), ' ')
        .trim();
    if (cleaned.isEmpty) return;

    final hasBengali = RegExp(r'[\u0980-\u09FF]').hasMatch(cleaned);
    await _tts.setLanguage(hasBengali ? 'bn-BD' : 'en-US');
    await _tts.setSpeechRate(rate.clamp(0.25, 1.0));
    await _tts.stop();
    await _tts.speak(cleaned);
  }

  Future<void> stop() async {
    await _tts.stop();
  }
}
