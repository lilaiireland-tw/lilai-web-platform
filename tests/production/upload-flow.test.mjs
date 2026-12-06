import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

test("actual release orchestration stops before activation/backend on upload failure or commit mismatch", () => {
  const directory = mkdtempSync(join(tmpdir(), "lilai-upload-flow-"));
  const releaseUrl = pathToFileURL(resolve("scripts/production/release.mjs")).href;
  const libUrl = pathToFileURL(resolve("scripts/production/lib.mjs")).href;
  for (const file of ["cloudflare/production-baseline.json", "cloudflare/signup-backend/wrangler.jsonc", "node_modules/wrangler/package.json"]) {
    mkdirSync(resolve(directory, file, ".."), { recursive: true });
    copyFileSync(file, join(directory, file));
  }
  mkdirSync(join(directory, ".cloudflare/release"), { recursive: true });
  try {
    for (const mode of ["failure", "mismatch", "success"]) {
      const mockLib = `
          import * as real from ${JSON.stringify(libUrl)};
          export const {baseline,platformConfig,backendConfig,scriptPath,run,uploadedVersion,assertCiRun} = real;
          const pair = {workers:Object.fromEntries(Object.entries(baseline.versions).map(([name,version])=>[name,{version}]))};
          export const read = path => path.endsWith('platform.json') ? {version:baseline.versions[baseline.platform]} : structuredClone(pair);
          export const capture = async () => structuredClone(pair);
          export const assertSource = () => {};
          export const assertInfrastructure = () => {};
          export const save = real.save;
          export const github = async path => path==='environments/production' ? {protection_rules:[{type:'required_reviewers',reviewers:['synthetic']}],deployment_branch_policy:{custom_branch_policies:true}} : {branch_policies:[{name:'main',type:'branch'}]};
          export const api = async (path, body) => {
            if (path.endsWith('/deployments')) { globalThis.releaseCalls.push('activation'); return {}; }
            const name=path.includes('/'+baseline.platform+'/')?baseline.platform:baseline.backend;
            return {id:baseline.versions[name],annotations:{'workers/message':${JSON.stringify(mode === "mismatch" ? "wrong-commit" : "git:synthetic;run:synthetic;attempt:1")}}};
          };
        `;
      const code = `
        import { registerHooks, syncBuiltinESMExports } from 'node:module';
        import childProcess from 'node:child_process';
        import { writeFileSync } from 'node:fs';
        import * as real from ${JSON.stringify(libUrl)};
        const calls = [];
        globalThis.releaseCalls = calls;
        childProcess.spawnSync = (command, args, options) => {
          calls.push('upload:' + (args.includes(real.platformConfig) ? 'platform' : 'backend'));
          writeFileSync(options.env.WRANGLER_OUTPUT_FILE_PATH, JSON.stringify({type:'version-upload',version:1,worker_name:args.includes(real.platformConfig)?real.baseline.platform:real.baseline.backend,version_id:real.baseline.versions[args.includes(real.platformConfig)?real.baseline.platform:real.baseline.backend]})+'\\n');
          return {status:${mode === "failure" ? 1 : 0},stderr:'Bearer synthetic-secret [code: 10013]',stdout:'synthetic-jwt'};
        };
        syncBuiltinESMExports();
        const mockLib = ${JSON.stringify(mockLib)};
        registerHooks({resolve(specifier,context,next){
          if(context.parentURL?.startsWith(${JSON.stringify(releaseUrl)})) {
            if(specifier==='./lib.mjs')return {url:'data:text/javascript,'+encodeURIComponent(mockLib),shortCircuit:true};
            if(specifier==='./smoke.mjs')return {url:'data:text/javascript,export const preflightSmoke=async()=>{};export const publicSmoke=async()=>{};export const bindingSmoke=async()=>{};',shortCircuit:true};
          }
          return next(specifier,context);
        }});
        Object.assign(process.env,{GITHUB_SHA:'synthetic',GITHUB_RUN_ID:'synthetic',GITHUB_RUN_ATTEMPT:'1',RELEASE_MODE:'first-cutover'});
        let failed=false;
        try {
          process.argv[2]='platform'; await import(${JSON.stringify(releaseUrl)}+'?platform');
          process.argv[2]='backend'; await import(${JSON.stringify(releaseUrl)}+'?backend');
        } catch { failed=true; }
        console.log(JSON.stringify({failed,calls}));
      `;
      const result = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: directory, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      assert.doesNotMatch(result.stdout + result.stderr, /synthetic-secret|synthetic-jwt/);
      const actual = JSON.parse(result.stdout.trim().split(/\r?\n/).at(-1));
      assert.deepEqual(actual, mode === "success" ? { failed: false, calls: ["upload:platform", "activation", "upload:backend", "activation"] } : { failed: true, calls: ["upload:platform"] });
    }
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
