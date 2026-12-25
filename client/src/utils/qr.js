/** A token code from a scanned QR link or from what staff typed, or null. Dashes and spaces may be left out. */
export function tokenCodeFrom(text) {
  const raw = String(text || '').trim();
  const code = (raw.match(/\/receipt\/([^/?#]+)/i)?.[1] ?? raw).toUpperCase().replace(/\s/g, '');
  const parts = code.match(/^(?:AQ)?-?([A-Z0-9]{8})-?([A-Z0-9]{8})$/);
  if (parts) return `AQ-${parts[1]}-${parts[2]}`;
  return /^AQ-[A-Z0-9-]{4,40}$/.test(code) ? code : null;
}

/** Text of the QR code in a video frame or picture, or null. `size` is the longest side that is searched. */
export async function readQr(source, width, height, size = 800) {
  if (!width || !height) return null;
  const { default: jsQR } = await import('jsqr'); // only staff who scan download the reader
  const scale = Math.min(1, size / Math.max(width, height));
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0, w, h);
  return jsQR(ctx.getImageData(0, 0, w, h).data, w, h)?.data || null;
}
