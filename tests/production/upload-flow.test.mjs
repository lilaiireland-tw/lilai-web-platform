import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";

test("actual release orchestration stops before activation/backend on upload failure or commit mismatch", () => {
  const directory = mkdtempSync(join(tmpdir(), "lilai-upload-flow-"));
  const releaseUrl = pathToFileURL(resolve("scripts/production/release.mjs")).href;
  const libUrl = pathToFileURL(resolve("scripts/production/lib.mjs")).href;
  for (const file of ["cloudflare/production-baseline.json", "cloudflare/signup-backend/wrangler.jsonc", "node_modules/wrangler/package.json"]) {
    mkdirSync(resolve(directory, file, ".."), { recursive: true });
    copyFileSync(file, join(directory, file));
  }
  mkdirSync(join(directory, ".cloudflare/release"), { recursive: true });
  mkdirSync(join(directory, ".next/attribution-entry"), { recursive: true });
  mkdirSync(join(directory, ".next/server/app"), { recursive: true });
  writeFileSync(join(directory, ".next/BUILD_ID"), "fixture-build");
  for (const page of ["index", "consult", "language-school-signup"]) writeFileSync(join(directory, `.next/server/app/${page}.html`), '<meta name="lilai-google-consent-release" content="google.v3"/>');
  const files = ["js", "css"].map(ext => {
    const path = `.next/attribution-entry/attribution-entry.${ext}`;
    writeFileSync(join(directory, path), ext);
    return { path, sha256: createHash("sha256").update(ext).digest("hex") };
  });
  writeFileSync(join(directory, ".next/attribution-entry/manifest.json"), JSON.stringify({ release: "agreement-reference.v2.1", googleConsentRelease: "google.v3", nextBuildId: "fixture-build", files }));
  try {
    for (const mode of ["failure", "mismatch", "candidate-mismatch", "missing-marker", "wrong-marker", "missing-google-marker", "wrong-google-marker", "missing-secret", "invalid-endpoint", "short-credential", "invalid-key", "missing-binding", "duplicate-binding", "plain-binding", "success"]) {
      const platformBindings = ["CONSULT_GAS_ENDPOINT", "CONSULT_GAS_CREDENTIAL", "CONSULT_UNSUBSCRIBE_SECRET"]
        .map(name => ({ name, type: "secret_text", text: "synthetic-secret" }));
      if (mode === "missing-binding") platformBindings.shift();
      if (mode === "duplicate-binding") platformBindings.push(platformBindings[0]);
      if (mode === "plain-binding") platformBindings[0].type = "plain_text";
      const mockLib = `
          import * as real from ${JSON.stringify(libUrl)};
          export const {baseline,platformConfig,backendConfig,scriptPath,run,uploadedVersion,assertCiRun,assertAttributionRelease,assertVersionBinding} = real;
          const pair = {workers:Object.fromEntries(Object.entries(baseline.versions).map(([name,version])=>[name,{version}]))};
          export const read = path => path.endsWith('attribution-entry/manifest.json') ? {release:'agreement-reference.v2.1'} : path.endsWith('platform.json') ? {version:baseline.versions[baseline.platform]} : structuredClone(pair);
          export const capture = async () => structuredClone(pair);
          export const assertSource = () => {};
          export const assertInfrastructure = () => {};
          export const save = real.save;
          export const github = async path => path==='environments/production' ? {protection_rules:[{type:'required_reviewers',reviewers:['synthetic']}],deployment_branch_policy:{custom_branch_policies:true}} : {branch_policies:[{name:'main',type:'branch'}]};
          export const api = async (path, body) => {
            if (path.endsWith('/deployments')) { globalThis.releaseCalls.push('activation'); return {}; }
            const name=path.includes('/'+baseline.platform+'/')?baseline.platform:baseline.backend;
            return {id:baseline.versions[name],annotations:{'workers/message':${JSON.stringify(mode === "mismatch" ? "wrong-commit" : "git:synthetic;run:synthetic;attempt:1")}},resources:{bindings:name===baseline.backend?[{name:'ATTRIBUTION_RELEASE',type:'plain_text',text:${JSON.stringify(mode === "candidate-mismatch" ? "agreement-reference.v1" : "agreement-reference.v2.1")}}]:${JSON.stringify(platformBindings)}}};
          };
        `;
      const code = `
        import { registerHooks, syncBuiltinESMExports } from 'node:module';
        import childProcess from 'node:child_process';
        import { writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
        import assert from 'node:assert/strict';
        let secretFile;
        import * as real from ${JSON.stringify(libUrl)};
        const calls = [];
        globalThis.releaseCalls = calls;
        childProcess.spawnSync = (command, args, options) => {
          const worker=args.includes(real.platformConfig)?'platform':'backend';
          calls.push('upload:' + worker);
          if(worker==='platform') {
            secretFile=args[args.indexOf('--secrets-file')+1];
            assert.equal(JSON.stringify(args).includes(process.env.CONSULT_GAS_CREDENTIAL),false);
            assert.deepEqual(JSON.parse(readFileSync(secretFile,'utf8')),Object.fromEntries(['CONSULT_GAS_ENDPOINT','CONSULT_GAS_CREDENTIAL','CONSULT_UNSUBSCRIBE_SECRET'].map(name=>[name,process.env[name]])));
            if(process.platform!=='win32') assert.equal(statSync(secretFile).mode & 0o777,0o600);
          } else {
            assert(!args.includes('--secrets-file'));
            assert(!existsSync(secretFile));
          }
          if(worker==='backend' && (!args.includes('--var') || args[args.indexOf('--var')+1]!=='ATTRIBUTION_RELEASE:agreement-reference.v2.1')) throw new Error('Signup release variable missing or wrong');
          writeFileSync(options.env.WRANGLER_OUTPUT_FILE_PATH, JSON.stringify({type:'version-upload',version:1,worker_name:args.includes(real.platformConfig)?real.baseline.platform:real.baseline.backend,version_id:real.baseline.versions[args.includes(real.platformConfig)?real.baseline.platform:real.baseline.backend]})+'\\n');
          return {status:${mode === "failure" ? 1 : 0},stderr:'Bearer synthetic-secret [code: 10013]',stdout:'synthetic-jwt'};
        };
        syncBuiltinESMExports();
        const mockLib = ${JSON.stringify(mockLib)};
        registerHooks({resolve(specifier,context,next){
          if(context.parentURL?.startsWith(${JSON.stringify(releaseUrl)})) {
            if(specifier==='./lib.mjs')return {url:'data:text/javascript,'+encodeURIComponent(mockLib),shortCircuit:true};
            if(specifier==='./smoke.mjs')return {url:'data:text/javascript,export const preflightSmoke=async()=>{};export const publicSmoke=async()=>{};export const bindingSmoke=async()=>{};export const request=async()=>{};',shortCircuit:true};
          }
          return next(specifier,context);
        }});
        Object.assign(process.env,{GITHUB_SHA:'synthetic',GITHUB_RUN_ID:'synthetic',GITHUB_RUN_ATTEMPT:'1',RELEASE_MODE:'first-cutover',NEXT_PUBLIC_ATTRIBUTION_RELEASE:${JSON.stringify(mode === "missing-marker" ? undefined : mode === "wrong-marker" ? "agreement-reference.v1" : "agreement-reference.v2.1")}});
        process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE=${JSON.stringify(mode === "missing-google-marker" ? "" : mode === "wrong-google-marker" ? "disabled" : "google.v3")};
        Object.assign(process.env,{
          CONSULT_GAS_ENDPOINT:${JSON.stringify(mode==='invalid-endpoint'?'https://script.google.com/macros/s/synthetic/dev':'https://script.google.com/macros/s/synthetic-secret/exec')},
          CONSULT_GAS_CREDENTIAL:${JSON.stringify(mode==='missing-secret'?'':mode==='short-credential'?'short':'synthetic-secret-credential-32-characters-$"\\value')},
          CONSULT_UNSUBSCRIBE_SECRET:${JSON.stringify(mode==='invalid-key'?'invalid':'ab'.repeat(32))}
        });
        let failed=false;
        try {
          process.argv[2]='platform'; await import(${JSON.stringify(releaseUrl)}+'?platform');
          process.argv[2]='backend'; await import(${JSON.stringify(releaseUrl)}+'?backend');
        } catch { failed=true; }
        assert(!secretFile || !existsSync(secretFile));
        console.log(JSON.stringify({failed,calls}));
      `;
      const result = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: directory, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      assert.doesNotMatch(result.stdout + result.stderr, /synthetic-secret|synthetic-jwt|abababab/);
      const actual = JSON.parse(result.stdout.trim().split(/\r?\n/).at(-1));
      const expected = mode === "success" ? { failed: false, calls: ["upload:platform", "activation", "upload:backend", "activation"] }
        : mode === "candidate-mismatch" ? { failed: true, calls: ["upload:platform", "activation", "upload:backend"] }
        : ["missing-marker", "wrong-marker", "missing-google-marker", "wrong-google-marker", "missing-secret", "invalid-endpoint", "short-credential", "invalid-key"].includes(mode) ? { failed: true, calls: [] }
        : { failed: true, calls: ["upload:platform"] };
      assert.deepEqual(actual, expected);
      for (const file of readdirSync(join(directory, ".cloudflare/release"))) {
        assert.doesNotMatch(readFileSync(join(directory, ".cloudflare/release", file), "utf8"), /synthetic-secret|synthetic-jwt|abababab/);
      }
    }
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
