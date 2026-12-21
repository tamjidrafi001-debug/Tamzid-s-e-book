import 'package:flutter/material.dart';

class MissingFileView extends StatelessWidget {
  const MissingFileView({
    super.key,
    required this.fileName,
    required this.onRelink,
    required this.onRemove,
  });

  final String fileName;
  final VoidCallback onRelink;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(28),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Icons.broken_image_outlined,
                size: 52,
                color: scheme.error,
              ),
              const SizedBox(height: 16),
              Text(
                'ফাইলটি পাওয়া যায়নি',
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.w700,
                    ),
              ),
              const SizedBox(height: 8),
              Text(
                '"$fileName" ফাইলটি মুছে ফেলা হয়েছে, অন্য ফোল্ডারে সরানো হয়েছে অথবা অ্যাক্সেস পারমিশন বাতিল হয়েছে।',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: scheme.onSurfaceVariant,
                      height: 1.55,
                    ),
              ),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: onRelink,
                icon: const Icon(Icons.folder_open_outlined),
                label: const Text('ফাইল পুনরায় বেছে নিন'),
              ),
              const SizedBox(height: 10),
              TextButton(
                onPressed: onRemove,
                child: Text(
                  'তালিকা থেকে মুছুন',
                  style: TextStyle(color: scheme.error),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
