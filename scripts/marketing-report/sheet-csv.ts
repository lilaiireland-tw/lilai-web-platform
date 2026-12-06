// Read exported cells without evaluating formulas or guessing dates, numbers, IDs or booleans.
export function assessmentCsv(source: string): Record<string, unknown>[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false, closed = false;
  const data = source.replace(/^\uFEFF/, "");
  const finishCell = () => { row.push(cell); cell = ""; closed = false; };
  const finishRow = () => { finishCell(); if (row.some(value => value !== "")) rows.push(row); row = []; };
  for (let i = 0; i < data.length; i++) {
    const c = data[i];
    if (quoted) {
      if (c === '"' && data[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else cell += c;
    } else if (c === ",") finishCell();
    else if (c === "\r" || c === "\n") { finishRow(); if (c === "\r" && data[i + 1] === "\n") i++; }
    else if (c === '"' && !cell && !closed) quoted = true;
    else { if (closed || c === '"') throw new Error("Malformed CSV quoting"); cell += c; }
  }
  if (quoted) throw new Error("Unclosed CSV cell");
  if (cell || row.length || closed) finishRow();
  const headers = rows.shift();
  if (!headers?.length || headers.some(h => !h || ["__proto__", "constructor", "prototype"].includes(h)) || new Set(headers).size !== headers.length) throw new Error("Invalid CSV headers");
  if (!headers.includes("Email")) throw new Error("Expected assessment Sheet name-based headers, including Email");
  return rows.map(values => {
    if (values.length !== headers.length) throw new Error("CSV row width mismatch");
    return Object.fromEntries(headers.map((key, i) => {
      const value = values[i];
      if (["contactConsent", "marketingConsent"].includes(key)) return [key, /^(true|false)$/i.test(value) ? value.toLowerCase() === "true" : null];
      return [key, value === "" ? null : value];
    }));
  });
}
