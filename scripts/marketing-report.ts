import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { buildReport, type ReportInput } from "./marketing-report/model";
import { assessmentCsv } from "./marketing-report/sheet-csv";

export function csv(rows: object[]): string {
  const flatten = (row: object, prefix = ""): Record<string, unknown> => Object.fromEntries(Object.entries(row).flatMap(([key, value]) => {
    const name = prefix + key;
    return value !== null && typeof value === "object" && !Array.isArray(value) ? Object.entries(flatten(value, name + "_")) : [[name, value]];
  }));
  rows = rows.map(row => flatten(row));
  const keys = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const cell = (value: unknown) => {
    const raw = value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    const safe = /^[\s\uFEFF]*[=+@-]/.test(raw) || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + [keys.map(cell).join(","), ...rows.map(row => keys.map(k => cell((row as Record<string, unknown>)[k])).join(","))].join("\r\n") + "\r\n";
}
export function run(inputPath: string, outputPath: string) {
  const root = realpathSync(resolve("backups"));
  const output = resolve(outputPath);
  const parent = realpathSync(resolve(output, ".."));
  const rel = relative(root, parent);
  if (isAbsolute(rel) || rel === ".." || rel.startsWith(`..${sep}`) || output === root) throw new Error("Output must be a NEW directory under ignored backups/");
  const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  const input = readJson(inputPath) as ReportInput & { assessmentCsvPath?: string; signupPagePaths?: string[] };
  if (input.assessmentCsvPath) {
    if (input.assessmentRows !== undefined) throw new Error("Choose assessmentRows OR assessmentCsvPath");
    input.assessmentRows = assessmentCsv(readFileSync(resolve(dirname(inputPath), input.assessmentCsvPath), "utf8"));
  }
  if (input.signupPagePaths) {
    if (input.signupPages !== undefined || !Array.isArray(input.signupPagePaths)) throw new Error("Choose signupPages OR signupPagePaths");
    input.signupPages = input.signupPagePaths.map(path => readJson(resolve(dirname(inputPath), path)));
  }
  const report = buildReport(input);
  mkdirSync(output); // Exclusive directory creation prevents accidental overwrite of an earlier snapshot.
  writeFileSync(resolve(output, "report.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  for (const key of ["submissions", "customers", "touches", "dcard", "contactCandidates", "marketingCandidates"] as const) {
    writeFileSync(resolve(output, `${key}.csv`), csv(report[key]), { flag: "wx", mode: 0o600 });
  }
  for (const key of ["channels", "discovery", "overlap", "funnel", "costs"] as const) {
    writeFileSync(resolve(output, `${key}.csv`), csv(key === "channels" ? [...report.summary.channels, ...report.summary.legacyChannels] : report.summary[key]), { flag: "wx", mode: 0o600 });
  }
}
if (process.argv[1]?.replaceAll("\\", "/").endsWith("/marketing-report.ts")) {
  try {
    const [input, output, ...extra] = process.argv.slice(2);
    if (!input || !output || extra.length) throw new Error("Usage: tsx scripts/marketing-report.ts input.json backups/NEW-directory");
    run(input, output);
    console.log("Private report created. No network requests or sending performed.");
  } catch {
    console.error("Report failed. Check private input, complete admin pagination, UTC intervals and a new backups output directory. No source data changed.");
    process.exitCode = 1;
  }
}
