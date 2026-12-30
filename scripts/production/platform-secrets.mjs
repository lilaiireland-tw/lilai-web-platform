import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const platformSecretNames = ["CONSULT_GAS_ENDPOINT", "CONSULT_GAS_CREDENTIAL", "CONSULT_UNSUBSCRIBE_SECRET"];

function releaseSecretNames(env) {
  return ["assessment.v1", "pageview.v1"].includes(env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE)
    ? [...platformSecretNames, "META_ASSESSMENT_ACCESS_TOKEN"] : platformSecretNames;
}

export function withPlatformSecrets(upload, env = process.env) {
  const names = releaseSecretNames(env);
  const secrets = Object.fromEntries(names.map(name => [name, env[name]]));
  for (const name of names) {
    const value = secrets[name];
    assert(typeof value === "string" && value.length > 0 && value === value.trim() && !/[\x00-\x1f\x7f]/.test(value),
      `${name}: missing or invalid production secret`);
  }
  assert(/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(secrets.CONSULT_GAS_ENDPOINT),
    "CONSULT_GAS_ENDPOINT: expected versioned HTTPS Web App /exec URL");
  assert(secrets.CONSULT_GAS_CREDENTIAL.length >= 32, "CONSULT_GAS_CREDENTIAL: expected at least 32 characters");
  assert(/^[0-9a-f]{64}$/i.test(secrets.CONSULT_UNSUBSCRIBE_SECRET), "CONSULT_UNSUBSCRIBE_SECRET: expected 64 hex characters");
  // Keep secret material outside the checkout and all release artifact paths.
  const directory = mkdtempSync(join(tmpdir(), "lilai-platform-secrets-"));
  try {
    const file = join(directory, "secrets.json");
    writeFileSync(file, JSON.stringify(secrets), { mode: 0o600, flag: "wx" });
    return upload(file);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

export function assertPlatformSecrets(version, env = process.env) {
  for (const name of releaseSecretNames(env)) {
    const bindings = version.resources?.bindings?.filter(binding => binding.name === name) ?? [];
    assert(bindings.length === 1 && bindings[0].type === "secret_text",
      `Uploaded version must contain exactly one ${name} secret_text binding`);
  }
}
