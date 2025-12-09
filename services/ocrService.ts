// Lightweight OCR/text-extraction scaffold for Phase 1.
// Replace with real OCR (Tesseract, cloud OCR) and PDF parsing in production.

export async function extractTextFromFile(file: File): Promise<string> {
  // If it's plain text or JSON-like, read it directly
  try {
    if (file.type.startsWith('text/')) {
      return await file.text();
    }

    // PDF / Office / Images — we return a lightweight stub for now.
    if (file.type === 'application/pdf') {
      return `[[PDF:${file.name}]] Text extraction is a stub in this build.`;
    }

    if (file.type.startsWith('image/')) {
      return `[[IMAGE:${file.name}]] OCR not available in stub; consider enabling cloud OCR.`;
    }

    // Unknown blobs — try reading as text as a best-effort
    try {
      const txt = await file.text();
      if (txt && txt.length > 0) return txt;
    } catch (e) {
      // ignore
    }

    return `[[BINARY:${file.name}]] No text extracted (stub).`;
  } catch (e) {
    return `[[ERROR:${file.name}]] Failed to read file.`;
  }
}

export async function extractTextFromFiles(files: FileList | File[]) {
  const arr = Array.from(files as File[]);
  const results = await Promise.all(arr.map(f => extractTextFromFile(f)));
  return results;
}
