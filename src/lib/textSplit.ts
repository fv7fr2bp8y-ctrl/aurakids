// Text splitting for the voice providers (moved from /api/tts, 30.11.2026).

// Split between paragraphs (then sentences) into pieces of at most maxLen.
export function splitParagraphs(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) return [text];
  const out: string[] = [];
  let cur = "";
  for (const p of text.split(/\n\s*\n/)) {
    if (cur && cur.length + p.length + 2 > maxLen) { out.push(cur); cur = ""; }
    if (p.length > maxLen) { out.push(...chunkText(p, maxLen)); continue; }
    cur = cur ? `${cur}\n\n${p}` : p;
  }
  if (cur) out.push(cur);
  return out;
}

// Split text into chunks up to ~maxLen chars, breaking on sentence ends.
export function chunkText(text: string, maxLen: number): string[] {
  const sentences = text.match(/[^.!?…]+[.!?…]*\s*/g) || [text];
  const chunks: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (cur.length + s.length > maxLen && cur) { chunks.push(cur.trim()); cur = ""; }
    // a single sentence longer than maxLen: hard-split it
    if (s.length > maxLen) {
      for (let i = 0; i < s.length; i += maxLen) chunks.push(s.slice(i, i + maxLen).trim());
    } else {
      cur += s;
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks.filter(Boolean);
}
