export type PdfInfo = { pageCount: number; thumbnail: string | null };

// كاش في الذاكرة عشان نفس الـ PDF ما يتحمّلش مرتين
const cache = new Map<string, Promise<PdfInfo | null>>();

export const getPdfInfo = (source: File | string): Promise<PdfInfo | null> => {
  const key =
    typeof source === 'string'
      ? source
      : `${source.name}-${source.size}-${source.lastModified}`;

  const hit = cache.get(key);
  if (hit) return hit;

  const promise = (async (): Promise<PdfInfo | null> => {
    try {
      const pdfjs: any = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

      const params =
        typeof source === 'string'
          ? { url: source }
          : { data: await source.arrayBuffer() };

      const pdf = await pdfjs.getDocument(params).promise;
      const page = await pdf.getPage(1);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 500 / base.width });

      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;

      return { pageCount: pdf.numPages, thumbnail: canvas.toDataURL('image/jpeg', 0.7) };
    } catch (e) {
      console.warn('pdf info failed', e);
      return null;
    }
  })();

  cache.set(key, promise);
  return promise;
};