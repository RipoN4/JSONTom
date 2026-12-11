/**
 * Cross-Tool Live Sync & Handoff Buffer for JSON TOM.
 * Carries active JSON seamlessly from one micro-tool to the next
 * without requiring copy/paste. Uses sessionStorage for instant sync.
 */

export interface SyncedPayload {
  content: string;
  sourceSlug: string;
  sourceName: string;
  timestamp: number;
}

const SYNC_KEY = 'jsontom-workspace-payload';
const MAX_SESSION_BYTES = 1_800_000; // ~1.8MB safe limit for sessionStorage

export function saveWorkspacePayload(
  content: string,
  sourceSlug: string,
  sourceName: string
): boolean {
  if (typeof window === 'undefined' || !content.trim()) return false;
  try {
    const byteSize = new Blob([content]).size;
    if (byteSize > MAX_SESSION_BYTES) {
      return false;
    }
    const payload: SyncedPayload = {
      content,
      sourceSlug,
      sourceName,
      timestamp: Date.now(),
    };
    window.sessionStorage.setItem(SYNC_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function readWorkspacePayload(currentSlug?: string): SyncedPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SYNC_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SyncedPayload;
    if (!parsed?.content) return null;
    // Ignore stale payloads older than 6 hours
    if (Date.now() - parsed.timestamp > 6 * 60 * 60 * 1000) {
      window.sessionStorage.removeItem(SYNC_KEY);
      return null;
    }
    if (currentSlug && parsed.sourceSlug === currentSlug) {
      return parsed;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearWorkspacePayload(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(SYNC_KEY);
  } catch {
    // ignore
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface JsonAnalysis {
  valid: boolean;
  bytes: number;
  lines: number;
  keys: number;
  depth: number;
  error?: {
    message: string;
    line: number;
    column: number;
  };
}

export function analyzeJsonText(text: string): JsonAnalysis {
  const bytes = new TextEncoder().encode(text).length;
  const lines = text ? text.split(/\r\n|\r|\n/).length : 0;

  if (!text.trim()) {
    return { valid: true, bytes: 0, lines: 0, keys: 0, depth: 0 };
  }

  try {
    const parsed = JSON.parse(text);
    const stats = measureStructure(parsed, 0);
    return {
      valid: true,
      bytes,
      lines,
      keys: stats.keys,
      depth: stats.maxDepth,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON';
    const loc = extractErrorLocation(text, msg);
    return {
      valid: false,
      bytes,
      lines,
      keys: 0,
      depth: 0,
      error: {
        message: cleanJsonErrorMessage(msg),
        line: loc.line,
        column: loc.column,
      },
    };
  }
}

function measureStructure(
  value: unknown,
  currentDepth: number
): { keys: number; maxDepth: number } {
  if (value === null || typeof value !== 'object') {
    return { keys: 0, maxDepth: currentDepth };
  }
  if (Array.isArray(value)) {
    let keys = 0;
    let maxDepth = currentDepth + 1;
    // Cap traversal for giant arrays so typing stays 60fps
    const limit = Math.min(value.length, 500);
    for (let i = 0; i < limit; i++) {
      const sub = measureStructure(value[i], currentDepth + 1);
      keys += sub.keys;
      if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
    }
    return { keys, maxDepth };
  }
  const entries = Object.keys(value as Record<string, unknown>);
  let keys = entries.length;
  let maxDepth = currentDepth + 1;
  const limit = Math.min(entries.length, 500);
  for (let i = 0; i < limit; i++) {
    const sub = measureStructure(
      (value as Record<string, unknown>)[entries[i]],
      currentDepth + 1
    );
    keys += sub.keys;
    if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
  }
  return { keys, maxDepth };
}

function extractErrorLocation(
  text: string,
  message: string
): { line: number; column: number } {
  // V8 / Node / Chrome modern format: "(line 4 column 12)"
  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return {
      line: parseInt(lineColMatch[1], 10),
      column: parseInt(lineColMatch[2], 10),
    };
  }
  // Older V8 format: "at position 42"
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = parseInt(posMatch[1], 10);
    const slice = text.slice(0, pos);
    const lines = slice.split(/\r\n|\r|\n/);
    return {
      line: lines.length,
      column: lines[lines.length - 1].length + 1,
    };
  }
  return { line: 1, column: 1 };
}

function cleanJsonErrorMessage(raw: string): string {
  return raw.replace(/^JSON\.parse:\s*/i, '').trim();
}
