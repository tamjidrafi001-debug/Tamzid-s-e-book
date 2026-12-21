import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PdfSearchHit } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type LoadedPdfDoc = pdfjsLib.PDFDocumentProxy;

export async function openPdfFromFile(file: File): Promise<LoadedPdfDoc> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  return loadingTask.promise;
}

export async function generatePdfCoverDataUrl(
  pdfDoc: LoadedPdfDoc,
  targetWidth = 340
): Promise<string | undefined> {
  try {
    const page = await pdfDoc.getPage(1);
    const unscaledViewport = page.getViewport({ scale: 1 });
    const scale = targetWidth / unscaledViewport.width;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);

    await page.render({
      canvas,
      canvasContext: context,
      viewport,
    }).promise;

    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    page.cleanup();
    return dataUrl;
  } catch {
    return undefined;
  }
}

export async function renderPdfPageToCanvas(
  pdfDoc: LoadedPdfDoc,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number,
  signal?: { cancelled: boolean }
): Promise<void> {
  const safePage = Math.max(1, Math.min(pageNumber, pdfDoc.numPages));
  const page = await pdfDoc.getPage(safePage);
  if (signal?.cancelled) {
    page.cleanup();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const viewport = page.getViewport({ scale });
  canvas.width = Math.floor(viewport.width * dpr);
  canvas.height = Math.floor(viewport.height * dpr);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    page.cleanup();
    return;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  await page.render({
    canvas,
    canvasContext: ctx,
    viewport,
  }).promise;

  page.cleanup();
}

export async function searchPdfText(
  pdfDoc: LoadedPdfDoc,
  query: string,
  maxHits = 40
): Promise<PdfSearchHit[]> {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const hits: PdfSearchHit[] = [];

  for (let i = 1; i <= pdfDoc.numPages; i++) {
    if (hits.length >= maxHits) break;
    try {
      const page = await pdfDoc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ');

      const lower = text.toLowerCase();
      const idx = lower.indexOf(trimmed);
      if (idx !== -1) {
        const start = Math.max(0, idx - 36);
        const end = Math.min(text.length, idx + trimmed.length + 64);
        const snippet =
          (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : '');
        hits.push({ pageNumber: i, snippet });
      }
      page.cleanup();
    } catch {
      // Skip unreadable page
    }
  }

  return hits;
}
