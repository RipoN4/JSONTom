/**
 * Zero-Server Shareable URL Hash Encoder/Decoder (#z=...).
 * Compresses JSON client-side using native browser CompressionStream('gzip')
 * + Base64URL so shared links work with zero backend storage and 100% privacy.
 */

const MAX_SHARE_INPUT_BYTES = 24_000;

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function encodePayloadToShareUrl(content: string): Promise<{ url?: string; error?: string }> {
  if (typeof window === 'undefined' || !content.trim()) {
    return { error: 'Nothing to share' };
  }
  const rawBytes = new TextEncoder().encode(content);
  if (rawBytes.length > MAX_SHARE_INPUT_BYTES) {
    return { error: 'Payload is too large for a URL (max ~24 KB).' };
  }

  try {
    let encoded: string;
    if ('CompressionStream' in window) {
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(rawBytes);
      writer.close();
      const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      encoded = `g.${toBase64Url(compressed)}`;
    } else {
      encoded = `r.${toBase64Url(rawBytes)}`;
    }
    const url = `${window.location.origin}${window.location.pathname}#z=${encoded}`;
    return { url };
  } catch {
    return { error: 'Failed to encode share link' };
  }
}

export async function readPayloadFromUrlHash(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash.startsWith('#z=')) return null;
  const token = hash.slice(3).trim();
  if (!token) return null;

  try {
    if (token.startsWith('g.') && 'DecompressionStream' in window) {
      const bytes = fromBase64Url(token.slice(2));
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      writer.write(bytes as unknown as BufferSource);
      writer.close();
      const plain = new Uint8Array(await new Response(ds.readable).arrayBuffer());
      return new TextDecoder().decode(plain);
    }
    if (token.startsWith('r.')) {
      return new TextDecoder().decode(fromBase64Url(token.slice(2)));
    }
    return null;
  } catch {
    return null;
  }
}
