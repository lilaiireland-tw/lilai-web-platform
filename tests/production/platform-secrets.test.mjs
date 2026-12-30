import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { isAbsolute, relative, dirname } from "node:path";
import { withPlatformSecrets, platformSecretNames, assertPlatformSecrets } from "../../scripts/production/platform-secrets.mjs";

const secrets = {
  CONSULT_GAS_ENDPOINT: "https://script.google.com/macros/s/synthetic-secret/exec",
  CONSULT_GAS_CREDENTIAL: 'synthetic-secret-credential-with-$"\\-characters',
  CONSULT_UNSUBSCRIBE_SECRET: "ab".repeat(32),
};

test("private JSON preserves exact values and is deleted on success and upload failure", () => {
  for (const fail of [false, true]) {
    let file;
    const upload = path => {
      file = path;
      const location = relative(process.cwd(), path);
      assert(location.startsWith("..") || isAbsolute(location));
      assert.deepEqual(JSON.parse(readFileSync(path, "utf8")), secrets);
      if (process.platform !== "win32") {
        assert.equal(statSync(path).mode & 0o777, 0o600);
        assert.equal(statSync(dirname(path)).mode & 0o777, 0o700);
      }
      if (fail) throw new Error("synthetic upload failure");
      return "uploaded";
    };
    if (fail) assert.throws(() => withPlatformSecrets(upload, secrets), /synthetic upload failure/);
    else assert.equal(withPlatformSecrets(upload, secrets), "uploaded");
    assert(!existsSync(dirname(file)));
  }
});

test("missing and malformed secrets stop before upload without exposing values in errors", () => {
  const invalid = platformSecretNames.flatMap(name => [undefined, "", " ", `${secrets[name]}\n`, `\t${secrets[name]}`, `${secrets[name]}\0`]
    .map(value => ({ ...secrets, [name]: value })));
  for (const endpoint of ["http://script.google.com/macros/s/synthetic-secret/exec", "https://other.invalid/macros/s/synthetic-secret/exec",
    "https://script.google.com/macros/s/synthetic-secret/dev", `${secrets.CONSULT_GAS_ENDPOINT}?secret=synthetic-secret`,
    `${secrets.CONSULT_GAS_ENDPOINT}#synthetic-secret`, "https://user:synthetic-secret@script.google.com/macros/s/id/exec"])
    invalid.push({ ...secrets, CONSULT_GAS_ENDPOINT: endpoint });
  invalid.push({ ...secrets, CONSULT_GAS_CREDENTIAL: "short-synthetic-secret" },
    ...["a".repeat(63), "a".repeat(65), "z".repeat(64)].map(value => ({ ...secrets, CONSULT_UNSUBSCRIBE_SECRET: value })));
  for (const env of invalid) {
    assert.throws(() => withPlatformSecrets(() => assert.fail("must not upload"), env), error => {
      assert.doesNotMatch(error.stack, /synthetic-secret|abababab/);
      return /CONSULT_/.test(error.message);
    });
  }
});

test("workflow supplies secrets only to the gated Platform step and never artifacts", () => {
  const workflow = readFileSync(".github/workflows/production-deploy.yml", "utf8");
  const platformStep = workflow.slice(workflow.indexOf("      - name: Deploy Platform"), workflow.indexOf("      - name: Deploy Signup Backend"));
  for (const name of platformSecretNames) {
    assert(platformStep.includes(name + ": ${{ secrets." + name + " }}"));
    assert.equal(workflow.split(name).length - 1, 2);
  }
  assert.doesNotMatch(workflow, /lilai-platform-secrets|secrets\.json|runner\.temp/);
});

test("each uploaded secret must be unique and secret_text; errors omit binding contents", () => {
  const bindings = platformSecretNames.map(name => ({ name, type: "secret_text" }));
  assertPlatformSecrets({ resources: { bindings } }, { NEXT_PUBLIC_META_ASSESSMENT_RELEASE: "disabled" });
  assert.throws(() => assertPlatformSecrets({}), /secret_text binding/);
  for (const binding of bindings) {
    for (const replacement of [[], [binding, binding], [{ ...binding, type: "plain_text", text: "synthetic-secret" }]]) {
      assert.throws(() => assertPlatformSecrets({ resources: {
        bindings: [...bindings.filter(item => item !== binding), ...replacement],
      } }), error => {
        assert.doesNotMatch(error.stack, /synthetic-secret/);
        return /secret_text binding/.test(error.message);
      });
    }
  }
});


test("Meta release requires a private token and uploaded secret binding only when enabled", () => {
  const bindings = platformSecretNames.map(name => ({ name, type: "secret_text" }));
  for (const release of ["assessment.v1", "pageview.v1"]) {
    const enabled = { ...secrets, NEXT_PUBLIC_META_ASSESSMENT_RELEASE: release };
    for (const token of [undefined, "", " ", "synthetic-token\n"]) {
      assert.throws(() => withPlatformSecrets(() => assert.fail("must not upload"), { ...enabled, META_ASSESSMENT_ACCESS_TOKEN: token }), /META_ASSESSMENT_ACCESS_TOKEN/);
    }
    withPlatformSecrets(file => {
      assert.equal(JSON.parse(readFileSync(file, "utf8")).META_ASSESSMENT_ACCESS_TOKEN, "synthetic-token");
    }, { ...enabled, META_ASSESSMENT_ACCESS_TOKEN: "synthetic-token" });
    assert.throws(() => assertPlatformSecrets({ resources: { bindings } }, enabled), /META_ASSESSMENT_ACCESS_TOKEN/);
    assertPlatformSecrets({ resources: { bindings: [...bindings, { name: "META_ASSESSMENT_ACCESS_TOKEN", type: "secret_text" }] } }, enabled);
  }
  withPlatformSecrets(file => {
    assert(!("META_ASSESSMENT_ACCESS_TOKEN" in JSON.parse(readFileSync(file, "utf8"))));
  }, { ...secrets, NEXT_PUBLIC_META_ASSESSMENT_RELEASE: "disabled" });
  const workflow = readFileSync(".github/workflows/production-deploy.yml", "utf8");
  const platformStep = workflow.slice(workflow.indexOf("      - name: Deploy Platform"), workflow.indexOf("      - name: Deploy Signup Backend"));
  assert(platformStep.includes("META_ASSESSMENT_ACCESS_TOKEN: ${{ secrets.META_ASSESSMENT_ACCESS_TOKEN }}"));
  assert.equal(workflow.split("META_ASSESSMENT_ACCESS_TOKEN").length - 1, 2);
});
