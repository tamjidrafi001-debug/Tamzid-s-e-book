enum EpubThemePreset { white, sepia, black }

class ReaderSettings {
  const ReaderSettings({
    this.themeModeIndex = 0, // 0: system, 1: light, 2: dark
    this.defaultFontFamily = 'SolaimanLipi',
    this.keepScreenAwake = false,
    this.pdfInvertInDark = false,
    this.pdfContinuousScroll = false,
    this.epubTheme = EpubThemePreset.sepia,
    this.epubFontSize = 18.0,
    this.epubLineHeight = 1.8,
    this.epubHorizontalMargin = 20.0,
    this.ttsRate = 0.5,
  });

  final int themeModeIndex;
  final String defaultFontFamily;
  final bool keepScreenAwake;
  final bool pdfInvertInDark;
  final bool pdfContinuousScroll;
  final EpubThemePreset epubTheme;
  final double epubFontSize;
  final double epubLineHeight;
  final double epubHorizontalMargin;
  final double ttsRate;

  ReaderSettings copyWith({
    int? themeModeIndex,
    String? defaultFontFamily,
    bool? keepScreenAwake,
    bool? pdfInvertInDark,
    bool? pdfContinuousScroll,
    EpubThemePreset? epubTheme,
    double? epubFontSize,
    double? epubLineHeight,
    double? epubHorizontalMargin,
    double? ttsRate,
  }) {
    return ReaderSettings(
      themeModeIndex: themeModeIndex ?? this.themeModeIndex,
      defaultFontFamily: defaultFontFamily ?? this.defaultFontFamily,
      keepScreenAwake: keepScreenAwake ?? this.keepScreenAwake,
      pdfInvertInDark: pdfInvertInDark ?? this.pdfInvertInDark,
      pdfContinuousScroll: pdfContinuousScroll ?? this.pdfContinuousScroll,
      epubTheme: epubTheme ?? this.epubTheme,
      epubFontSize: epubFontSize ?? this.epubFontSize,
      epubLineHeight: epubLineHeight ?? this.epubLineHeight,
      epubHorizontalMargin: epubHorizontalMargin ?? this.epubHorizontalMargin,
      ttsRate: ttsRate ?? this.ttsRate,
    );
  }

  Map<String, dynamic> toMap() => {
        'themeModeIndex': themeModeIndex,
        'defaultFontFamily': defaultFontFamily,
        'keepScreenAwake': keepScreenAwake,
        'pdfInvertInDark': pdfInvertInDark,
        'pdfContinuousScroll': pdfContinuousScroll,
        'epubTheme': epubTheme.name,
        'epubFontSize': epubFontSize,
        'epubLineHeight': epubLineHeight,
        'epubHorizontalMargin': epubHorizontalMargin,
        'ttsRate': ttsRate,
      };

  factory ReaderSettings.fromMap(Map<dynamic, dynamic> map) {
    final themeName = map['epubTheme'] as String?;
    final epubTheme = EpubThemePreset.values.firstWhere(
      (t) => t.name == themeName,
      orElse: () => EpubThemePreset.sepia,
    );

    return ReaderSettings(
      themeModeIndex: (map['themeModeIndex'] as int?) ?? 0,
      defaultFontFamily: (map['defaultFontFamily'] as String?) ?? 'SolaimanLipi',
      keepScreenAwake: (map['keepScreenAwake'] as bool?) ?? false,
      pdfInvertInDark: (map['pdfInvertInDark'] as bool?) ?? false,
      pdfContinuousScroll: (map['pdfContinuousScroll'] as bool?) ?? false,
      epubTheme: epubTheme,
      epubFontSize: (map['epubFontSize'] as num?)?.toDouble() ?? 18.0,
      epubLineHeight: (map['epubLineHeight'] as num?)?.toDouble() ?? 1.8,
      epubHorizontalMargin: (map['epubHorizontalMargin'] as num?)?.toDouble() ?? 20.0,
      ttsRate: (map['ttsRate'] as num?)?.toDouble() ?? 0.5,
    );
  }
}
