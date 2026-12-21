/* eslint-disable @typescript-eslint/no-explicit-any */
export type PdfInfo = { pageCount: number; thumbnail: string | null };

const cache = new Map<string, Promise<PdfInfo | null>>();

const readPdf = async (source: File | Blob | string): Promise<PdfInfo | null> => {
  try {
    const pdfjs: any = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc =
      `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

    let data: ArrayBuffer;
    if (typeof source === 'string') {
      // const res = await fetch(source);
            const res = await fetch(
        /^https?:/.test(source)
          ? `/api/pdf-proxy?url=${encodeURIComponent(source)}`
          : source
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.arrayBuffer();
    } else {
      data = await source.arrayBuffer();
    }

    const pdf = await pdfjs.getDocument({ data }).promise;
    const page = await pdf.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: 600 / base.width });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport }).promise;

    return { pageCount: pdf.numPages, thumbnail: canvas.toDataURL('image/jpeg', 0.7) };
  } catch (e) {
    console.error('PDF INFO ERROR', source, e);
    return null;
  }
};

export const getPdfInfo = (source: File | Blob | string): Promise<PdfInfo | null> => {
  if (typeof source !== 'string') return readPdf(source);

  let result = cache.get(source);
  if (!result) {
    result = readPdf(source).then((info) => {
      if (!info) cache.delete(source);
      return info;
    });
    cache.set(source, result);
  }
  return result;
};