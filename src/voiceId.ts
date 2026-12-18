// Clip ids shared by the game and tools/voices (Node loads this file directly, so keep it type-strip safe).
// A clip is named after its speaker and exact text, so renaming a line only regenerates that line.

export function normalizeLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

// cyrb53: small, stable 53-bit string hash. Hex output is 14 characters.
export function clipId(speaker: string, text: string): string {
  const s = speaker + '|' + normalizeLine(text);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const n = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return n.toString(16).padStart(14, '0');
}

// Splits a line into sentences for composed lines such as "<line> Plus fifty dollars."
export function sentences(text: string): string[] {
  return normalizeLine(text).match(/[^.!?]+[.!?]+["”’']*|[^.!?]+$/g)?.map((s) => s.trim()) ?? [];
}
