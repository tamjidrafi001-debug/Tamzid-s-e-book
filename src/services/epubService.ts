import JSZip from 'jszip';
import type { EpubChapter, EpubParsedBook, EpubTocItem } from '../types';

function resolvePath(basePath: string, relativePath: string): string {
  if (!relativePath) return basePath;
  const cleanRel = relativePath.split('#')[0];
  if (cleanRel.startsWith('/')) return cleanRel.slice(1);

  const baseParts = basePath.split('/').slice(0, -1);
  const relParts = cleanRel.split('/');
  const combined = [...baseParts];

  for (const part of relParts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      combined.pop();
    } else {
      combined.push(part);
    }
  }
  return combined.join('/');
}

function normalizeZipPath(zip: JSZip, target: string): string | null {
  const decoded = decodeURIComponent(target.replace(/\\/g, '/'));
  if (zip.files[decoded]) return decoded;
  const lower = decoded.toLowerCase();
  const match = Object.keys(zip.files).find((k) => k.toLowerCase() === lower);
  return match ?? null;
}

function getMimeType(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() ?? '';
  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'svg':
      return 'image/svg+xml';
    default:
      return 'application/octet-stream';
  }
}

function sanitizeChapterHtml(doc: Document): string {
  const body = doc.body;
  if (!body) return '';

  // Remove executable / unsafe elements
  const forbidden = body.querySelectorAll(
    'script, iframe, object, embed, form, input, button, link, meta, style'
  );
  forbidden.forEach((el) => el.remove());

  // Strip inline event handlers and javascript: URLs
  const all = body.querySelectorAll('*');
  all.forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
      } else if (
        (name === 'href' || name === 'src') &&
        attr.value.trim().toLowerCase().startsWith('javascript:')
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });

  return body.innerHTML;
}

export async function parseEpubFile(file: File): Promise<EpubParsedBook> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const parser = new DOMParser();

  // 1. Locate OPF rootfile via META-INF/container.xml
  const containerPath = normalizeZipPath(zip, 'META-INF/container.xml');
  if (!containerPath) {
    throw new Error('বৈধ EPUB ফাইল নয় (container.xml পাওয়া যায়নি)।');
  }

  const containerXml = await zip.files[containerPath].async('string');
  const containerDoc = parser.parseFromString(containerXml, 'application/xml');
  const rootfileEl = containerDoc.querySelector('rootfile');
  const opfRelativePath = rootfileEl?.getAttribute('full-path');
  if (!opfRelativePath) {
    throw new Error('EPUB প্যাকেজ তথ্য (OPF) পাওয়া যায়নি।');
  }

  const opfPath = normalizeZipPath(zip, opfRelativePath) ?? opfRelativePath;
  const opfXml = await zip.files[opfPath]?.async('string');
  if (!opfXml) {
    throw new Error('EPUB কন্টেন্ট ফাইল পড়া যায়নি।');
  }

  const opfDoc = parser.parseFromString(opfXml, 'application/xml');

  // 2. Metadata
  const titleEl =
    opfDoc.getElementsByTagNameNS('*', 'title')[0] ?? opfDoc.querySelector('title');
  const creatorEl =
    opfDoc.getElementsByTagNameNS('*', 'creator')[0] ?? opfDoc.querySelector('creator');
  const title = titleEl?.textContent?.trim() || file.name.replace(/\.epub$/i, '');
  const author = creatorEl?.textContent?.trim() || 'অজানা লেখক';

  // 3. Manifest
  const manifestMap = new Map<string, { href: string; mediaType: string; properties: string }>();
  let coverManifestId = '';

  opfDoc.querySelectorAll('metadata meta').forEach((meta) => {
    if (meta.getAttribute('name') === 'cover') {
      coverManifestId = meta.getAttribute('content') ?? '';
    }
  });

  opfDoc.querySelectorAll('manifest item').forEach((item) => {
    const id = item.getAttribute('id') ?? '';
    const href = item.getAttribute('href') ?? '';
    const mediaType = item.getAttribute('media-type') ?? '';
    const properties = item.getAttribute('properties') ?? '';
    if (id && href) {
      manifestMap.set(id, { href, mediaType, properties });
      if (!coverManifestId && properties.includes('cover-image')) {
        coverManifestId = id;
      }
    }
  });

  // 4. Extract cover image as data URL if available
  let coverDataUrl: string | undefined;
  if (coverManifestId && manifestMap.has(coverManifestId)) {
    const coverEntry = manifestMap.get(coverManifestId)!;
    const coverResolved = resolvePath(opfPath, coverEntry.href);
    const coverZipPath = normalizeZipPath(zip, coverResolved);
    if (coverZipPath) {
      try {
        const base64 = await zip.files[coverZipPath].async('base64');
        const mime = coverEntry.mediaType || getMimeType(coverZipPath);
        coverDataUrl = `data:${mime};base64,${base64}`;
      } catch {
        coverDataUrl = undefined;
      }
    }
  }

  // 5. Spine order
  const spineItems: Array<{ id: string; href: string; fullPath: string }> = [];
  opfDoc.querySelectorAll('spine itemref').forEach((ref) => {
    const idref = ref.getAttribute('idref');
    if (!idref) return;
    const entry = manifestMap.get(idref);
    if (!entry) return;
    const resolved = resolvePath(opfPath, entry.href);
    const matched = normalizeZipPath(zip, resolved);
    if (matched) {
      spineItems.push({ id: idref, href: entry.href.split('#')[0], fullPath: matched });
    }
  });

  if (spineItems.length === 0) {
    throw new Error('এই EPUB ফাইলে কোনো অধ্যায় পাওয়া যায়নি।');
  }

  // Helper to match href to spine index
  const findSpineIndexByHref = (rawHref: string, baseForHref: string): number => {
    const resolved = resolvePath(baseForHref, rawHref);
    const clean = decodeURIComponent(resolved).toLowerCase();
    const exact = spineItems.findIndex((s) => s.fullPath.toLowerCase() === clean);
    if (exact !== -1) return exact;
    const filename = clean.split('/').pop() ?? '';
    const byName = spineItems.findIndex((s) => s.fullPath.toLowerCase().endsWith('/' + filename) || s.fullPath.toLowerCase() === filename);
    return byName !== -1 ? byName : 0;
  };

  // 6. Parse TOC (EPUB 3 nav or EPUB 2 NCX)
  const toc: EpubTocItem[] = [];
  const navEntry = Array.from(manifestMap.values()).find((m) =>
    m.properties.split(/\s+/).includes('nav')
  );
  if (navEntry) {
    const navPath = normalizeZipPath(zip, resolvePath(opfPath, navEntry.href));
    if (navPath) {
      const navHtml = await zip.files[navPath].async('string');
      const navDoc = parser.parseFromString(navHtml, 'text/html');
      const navEl = navDoc.querySelector('nav[epub\\:type="toc"], nav[role="doc-toc"], nav');
      navEl?.querySelectorAll('a').forEach((a, idx) => {
        const label = a.textContent?.trim();
        const href = a.getAttribute('href') ?? '';
        if (label && href) {
          toc.push({
            id: `toc-${idx}`,
            label,
            href,
            chapterIndex: findSpineIndexByHref(href, navPath),
          });
        }
      });
    }
  }

  if (toc.length === 0) {
    const ncxEntry = Array.from(manifestMap.values()).find(
      (m) => m.mediaType === 'application/x-dtbncx+xml'
    );
    if (ncxEntry) {
      const ncxPath = normalizeZipPath(zip, resolvePath(opfPath, ncxEntry.href));
      if (ncxPath) {
        const ncxXml = await zip.files[ncxPath].async('string');
        const ncxDoc = parser.parseFromString(ncxXml, 'application/xml');
        ncxDoc.querySelectorAll('navPoint').forEach((np, idx) => {
          const label = np.querySelector('navLabel text')?.textContent?.trim();
          const src = np.querySelector('content')?.getAttribute('src') ?? '';
          if (label && src) {
            toc.push({
              id: `ncx-${idx}`,
              label,
              href: src,
              chapterIndex: findSpineIndexByHref(src, ncxPath),
            });
          }
        });
      }
    }
  }

  // 7. Build chapters and inline small images cleanly as data URLs
  const chapters: EpubChapter[] = [];
  const imageCache = new Map<string, string>();

  for (let i = 0; i < spineItems.length; i++) {
    const item = spineItems[i];
    const rawHtml = await zip.files[item.fullPath].async('string');
    const doc = parser.parseFromString(rawHtml, 'text/html');

    // Resolve embedded images relative to chapter file
    const imgs = Array.from(doc.querySelectorAll('img'));
    for (const img of imgs) {
      const src = img.getAttribute('src');
      if (!src || src.startsWith('data:') || src.startsWith('http')) continue;
      const imgPath = normalizeZipPath(zip, resolvePath(item.fullPath, src));
      if (imgPath) {
        if (!imageCache.has(imgPath)) {
          try {
            const b64 = await zip.files[imgPath].async('base64');
            imageCache.set(imgPath, `data:${getMimeType(imgPath)};base64,${b64}`);
          } catch {
            continue;
          }
        }
        img.setAttribute('src', imageCache.get(imgPath)!);
      }
    }

    const matchingToc = toc.find((t) => t.chapterIndex === i);
    const heading = doc.querySelector('h1, h2, h3')?.textContent?.trim();
    const chapterTitle = matchingToc?.label || heading || `অধ্যায় ${i + 1}`;

    chapters.push({
      index: i,
      id: item.id,
      title: chapterTitle,
      href: item.href,
      html: sanitizeChapterHtml(doc),
    });
  }

  const finalToc: EpubTocItem[] =
    toc.length > 0
      ? toc
      : chapters.map((c) => ({
          id: `auto-${c.index}`,
          label: c.title,
          href: c.href,
          chapterIndex: c.index,
        }));

  return {
    title,
    author,
    coverDataUrl,
    toc: finalToc,
    chapters,
  };
}
