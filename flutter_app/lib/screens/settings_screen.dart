import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../services/providers.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final settings = ref.watch(settingsProvider);
    final notifier = ref.read(settingsProvider.notifier);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          'অ্যাপ থিম',
          style: Theme.of(context).textTheme.titleSmall?.copyWith(
                fontWeight: FontWeight.w700,
              ),
        ),
        const SizedBox(height: 10),
        SegmentedButton<int>(
          segments: const [
            ButtonSegment(value: 0, label: Text('সিস্টেম')),
            ButtonSegment(value: 1, label: Text('লাইট')),
            ButtonSegment(value: 2, label: Text('ডার্ক')),
          ],
          selected: {settings.themeModeIndex},
          onSelectionChanged: (set) =>
              notifier.update(settings.copyWith(themeModeIndex: set.first)),
        ),
        const SizedBox(height: 24),
        DropdownButtonFormField<String>(
          value: settings.defaultFontFamily,
          decoration: const InputDecoration(
            labelText: 'ডিফল্ট ফন্ট',
            border: OutlineInputBorder(),
          ),
          items: const [
            DropdownMenuItem(
              value: 'SolaimanLipi',
              child: Text('SolaimanLipi (বাংলা)'),
            ),
            DropdownMenuItem(
              value: 'NotoSansBengali',
              child: Text('Noto Sans Bengali'),
            ),
            DropdownMenuItem(
              value: 'NotoSerifBengali',
              child: Text('Noto Serif Bengali'),
            ),
          ],
          onChanged: (value) {
            if (value != null) {
              notifier.update(settings.copyWith(defaultFontFamily: value));
            }
          },
        ),
        const SizedBox(height: 18),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text('অডিও পড়ার গতি (TTS)'),
            Text(settings.ttsRate.toStringAsFixed(2)),
          ],
        ),
        Slider(
          value: settings.ttsRate,
          min: 0.25,
          max: 1.0,
          divisions: 15,
          onChanged: (v) => notifier.update(settings.copyWith(ttsRate: v)),
        ),
        const SizedBox(height: 8),
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          title: const Text('পড়ার সময় স্ক্রিন বন্ধ না হওয়া'),
          subtitle: const Text('বই খোলা থাকলে ডিসপ্লে চালু রাখবে (Wakelock)'),
          value: settings.keepScreenAwake,
          onChanged: (v) =>
              notifier.update(settings.copyWith(keepScreenAwake: v)),
        ),
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          title: const Text('ডার্ক মোডে PDF-এর রং উল্টে দিন'),
          subtitle: const Text('রাতে সাদা পাতা চোখে কম চাপ ফেলবে'),
          value: settings.pdfInvertInDark,
          onChanged: (v) =>
              notifier.update(settings.copyWith(pdfInvertInDark: v)),
        ),
        const Divider(height: 32),
        Text(
          'প্রাইভেসি ও অফলাইন নিরাপত্তা',
          style: Theme.of(context).textTheme.titleSmall?.copyWith(
                fontWeight: FontWeight.w700,
              ),
        ),
        const SizedBox(height: 8),
        Text(
          'ReadEase সম্পূর্ণ অফলাইনে কাজ করে। কোনো বই, বুকমার্ক, হাইলাইট বা ব্যবহারের তথ্য কোনো সার্ভারে পাঠানো হয় না।',
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
                height: 1.55,
              ),
        ),
      ],
    );
  }
}
