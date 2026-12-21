# Bengali Font Assets Setup

Download the static TTF files from Google Fonts and place them in `assets/fonts/`:

- `NotoSansBengali-Regular.ttf`
- `NotoSansBengali-Medium.ttf`
- `NotoSansBengali-SemiBold.ttf`
- `NotoSansBengali-Bold.ttf`
- `NotoSerifBengali-Regular.ttf`
- `NotoSerifBengali-Bold.ttf`

## Why Static TTF?
Flutter's HarfBuzz text shaper renders Bengali conjuncts (যুক্তাক্ষর যেমন: ক্ষ, জ্ঞ, ত্ত, ন্ত্র, স্থ্য) accurately across Android and iOS when using static weight TTFs declared in `pubspec.yaml`.

Alternatively, you can bundle **SolaimanLipi.ttf** and add a matching family entry under `flutter.fonts` in `pubspec.yaml`.

## App Icon & Splash Assets
Place these PNG files in `assets/icon/` (you can download them directly from ReadEase's **রিলিজ ও পলিসি** tab):
- `readease_icon.png` (1024×1024)
- `readease_icon_foreground.png` (1024×1024 transparent PNG for Android adaptive icon)
- `readease_splash.png` (512×512 centered mark)

Then run:
```bash
dart run flutter_launcher_icons
dart run flutter_native_splash:create
```
