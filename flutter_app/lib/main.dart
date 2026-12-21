import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:wakelock_plus/wakelock_plus.dart';

import 'screens/splash_screen.dart';
import 'services/providers.dart';
import 'services/storage_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await StorageService.instance.init();

  runApp(
    const ProviderScope(
      child: ReadEaseApp(),
    ),
  );
}

class ReadEaseApp extends ConsumerWidget {
  const ReadEaseApp({super.key});

  static const _seedColor = Color(0xFF0F5C5C);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final settings = ref.watch(settingsProvider);

    // Sync screen awake preference globally
    WakelockPlus.toggle(enable: settings.keepScreenAwake);

    final themeMode = switch (settings.themeModeIndex) {
      1 => ThemeMode.light,
      2 => ThemeMode.dark,
      _ => ThemeMode.system,
    };

    final fontFamily = settings.defaultFontFamily;

    return MaterialApp(
      title: 'ReadEase',
      debugShowCheckedModeBanner: false,
      themeMode: themeMode,
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale('bn', 'BD'),
        Locale('en', 'US'),
      ],
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: _seedColor,
          brightness: Brightness.light,
          surface: const Color(0xFFF7F8FA),
        ),
        fontFamily: fontFamily,
        scaffoldBackgroundColor: const Color(0xFFF7F8FA),
        appBarTheme: const AppBarTheme(
          centerTitle: false,
          elevation: 0,
          scrolledUnderElevation: 0.5,
          backgroundColor: Color(0xFFFFFFFF),
        ),
        cardTheme: CardThemeData(
          elevation: 0,
          color: const Color(0xFFFFFFFF),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: const BorderSide(color: Color(0xFFE4E7EC)),
          ),
        ),
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF4BB3AC),
          brightness: Brightness.dark,
          surface: const Color(0xFF161B20),
        ),
        fontFamily: fontFamily,
        scaffoldBackgroundColor: const Color(0xFF0E1114),
        appBarTheme: const AppBarTheme(
          centerTitle: false,
          elevation: 0,
          scrolledUnderElevation: 0.5,
          backgroundColor: Color(0xFF161B20),
        ),
        cardTheme: CardThemeData(
          elevation: 0,
          color: const Color(0xFF161B20),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: const BorderSide(color: Color(0xFF272F38)),
          ),
        ),
      ),
      home: const SplashScreen(),
    );
  }
}
