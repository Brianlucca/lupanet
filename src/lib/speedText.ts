type TextField = 'download' | 'upload' | 'ping';

const LABELS: Record<TextField, RegExp> = {
  download: /^[↓⬇]?\s*(?:velocidade de )?(?:download|\(?baixar dados\)?)\s*[:↓]?(?=\s*(?:\d|$))/i,
  upload: /^[↑⬆]?\s*(?:velocidade de )?(?:upload|\(?enviar dados\)?)\s*[:↑]?(?=\s*(?:\d|$))/i,
  ping: /^\(?(?:ping|latency|latência|unloaded)\)?\s*:?(?=\s*(?:\d|$))/i,
};

const UNITS: Record<TextField, string> = { download: '[kmg]bps', upload: '[kmg]bps', ping: 'ms' };

const FIELDS = Object.keys(LABELS) as TextField[];
const MAX_LINES = 5;
const MAX_LINE = 40;

const isLabel = (line: string) => FIELDS.some((field) => LABELS[field].test(line));

function valueAfter(lines: string[], start: number, rest: string, field: TextField): string | undefined {
  const block = [rest];
  for (const line of lines.slice(start + 1)) {
    if (block.length > MAX_LINES || isLabel(line) || /^[-—–]$/.test(line)) break;
    if (line.length <= MAX_LINE) block.push(line);
  }
  const match = new RegExp(`(?<![\\d.,])(\\d+(?:[.,]\\d+)?)\\s*(${UNITS[field]})(?![a-z])`, 'i').exec(block.join(' '));
  return match ? `${match[1]} ${match[2]}` : undefined;
}

export function fieldsFromText(text: string): Partial<Record<TextField, string>> {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const found: Partial<Record<TextField, string>> = {};
  lines.forEach((line, index) => {
    for (const field of FIELDS) {
      const label = LABELS[field].exec(line);
      if (!label || found[field]) continue;
      const value = valueAfter(lines, index, line.slice(label[0].length), field);
      if (value) found[field] = value;
    }
  });
  return found;
}
