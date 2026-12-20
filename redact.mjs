const sensitive = /^(authorization|proxy-authorization|cookie|set-cookie|api[-_]?key|access[-_]?token|refresh[-_]?token|id[-_]?token|client[-_]?secret|password|secret|token|private[-_]?key|x-api-key)$/i;
const tokenPatterns = [
  /\bBearer\s+[A-Za-z0-9._~+\/-]+=*/gi,
  /\b(?:gh[pousr]_|github_pat_)[A-Za-z0-9_]{12,}/g,
  /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{16,}/g
];

export function redact(value) {
  let count = 0;
  function visit(item) {
    if (Array.isArray(item)) return item.map(visit);
    if (item !== null && typeof item === 'object') {
      return Object.fromEntries(Object.entries(item).map(([key, child]) => {
        if (sensitive.test(key)) {
          count++;
          return [key, '[REDACTED]'];
        }
        return [key, visit(child)];
      }));
    }
    if (typeof item === 'string') {
      let output = item;
      for (const pattern of tokenPatterns) {
        output = output.replace(pattern, () => { count++; return '[REDACTED]'; });
      }
      output = output.replace(/([?&](?:api_key|access_token|token|key|password|client_secret)=)[^&#\s]*/gi, (_, prefix) => {
        count++; return prefix + '[REDACTED]';
      });
      return output;
    }
    return item;
  }
  return { value: visit(value), count };
}

export function processTrace(input) {
  if (input.length > 2_000_000) throw new Error('Trace exceeds the 2 million character limit.');
  const trimmed = input.trim();
  if (!trimmed) throw new Error('Paste a JSON or JSON Lines trace first.');
  let parsed;
  let lines = false;
  try { parsed = JSON.parse(trimmed); }
  catch {
    lines = true;
    parsed = trimmed.split(/\r?\n/).filter(line => line.trim()).map((line, index) => {
      try { return JSON.parse(line); }
      catch { throw new Error('Invalid JSON on nonempty line ' + (index + 1) + '.'); }
    });
  }
  const result = redact(parsed);
  return { text: lines ? result.value.map(item => JSON.stringify(item)).join('\n') : JSON.stringify(result.value, null, 2), count: result.count };
}
