export interface MathSegment {
  type: 'text' | 'inline' | 'display';
  value: string;
}

/**
 * Split mixed prose/LaTeX into segments. `$$...$$` is display math, `$...$` is
 * inline math. A backslash-escaped dollar is treated as a literal dollar.
 * Unterminated math is returned as ordinary text so no content can crash a page.
 */
export function splitMath(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let buffer = '';
  let i = 0;

  const flushText = () => {
    if (buffer.length > 0) {
      segments.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (i < input.length) {
    const ch = input[i];
    if (ch === '\\' && input[i + 1] === '$') {
      buffer += '$';
      i += 2;
      continue;
    }
    if (ch === '$') {
      const isDisplay = input[i + 1] === '$';
      const marker = isDisplay ? '$$' : '$';
      const start = i + marker.length;
      let end = start;
      let closed = false;
      while (end < input.length) {
        if (input[end] === '\\') {
          end += 2;
          continue;
        }
        if (input.startsWith(marker, end)) {
          closed = true;
          break;
        }
        if (!isDisplay && input[end] === '$') break;
        end += 1;
      }
      if (closed) {
        flushText();
        segments.push({
          type: isDisplay ? 'display' : 'inline',
          value: input.slice(start, end),
        });
        i = end + marker.length;
        continue;
      }
    }
    buffer += ch;
    i += 1;
  }
  flushText();
  return segments;
}

export function stripMath(input: string): string {
  return splitMath(input)
    .map((s) => (s.type === 'text' ? s.value : s.value.replace(/\\[a-zA-Z]+/g, ' ')))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
