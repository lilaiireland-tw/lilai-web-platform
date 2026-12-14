import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync, readFileSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";

test("actual release orchestration guards uploads, Router opt-in and artifact-backed partial rollback", () => {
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
    return { path, bytes: Buffer.byteLength(ext), sha256: createHash("sha256").update(ext).digest("hex") };
  });
  writeFileSync(join(directory, ".next/attribution-entry/manifest.json"), JSON.stringify({ commit: "a".repeat(40), release: "agreement-reference.v2.1", googleConsentRelease: "google.v3", metaAssessmentRelease: "disabled", ga4MeasurementId: "G-06M3GS0WS0", nextBuildId: "fixture-build", files }));
  mkdirSync(join(directory, ".open-next/assets"), { recursive: true });
  const packaged = spawnSync(process.execPath, [resolve("scripts/production/tracking-assets.mjs")], {
    cwd: directory, encoding: "utf8", env: { ...process.env, GITHUB_SHA: "a".repeat(40), NEXT_PUBLIC_ATTRIBUTION_RELEASE: "agreement-reference.v2.1", NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE: "google.v3", NEXT_PUBLIC_META_ASSESSMENT_RELEASE: "disabled" },
  });
  assert.equal(packaged.status, 0, packaged.stderr);
  const routerBindingCases = {
    "router-no-environment": {},
    "router-staging-environment": { environment: "staging" },
    "router-preview-environment": { environment: "preview" },
    "router-other-environment": { environment: "other" },
    "router-null-environment": { environment: null },
    "router-empty-environment": { environment: "" },
    "router-wrong-service": { service: "wrong-worker" },
    "router-wrong-binding-name": { name: "OTHER" },
    "router-wrong-binding-type": { type: "plain_text" },
    "router-extra-binding": {},
    "router-duplicate-binding": {},
    "router-missing-binding": {},
  };
  try {
    for (const mode of ["failure", "mismatch", "candidate-mismatch", "missing-marker", "wrong-marker", "missing-google-marker", "wrong-google-marker", "missing-secret", "invalid-endpoint", "short-credential", "invalid-key", "missing-binding", "duplicate-binding", "plain-binding", "success", "router-success", ...Object.keys(routerBindingCases), "router-failure", "router-mismatch", "router-activation-failure", "router-drift", "rollback-router-only", "rollback-platform-partial", "rollback-unknown-router", "rollback-legacy", "rollback-historical-verified", "rollback-ambiguous-router", "rollback-platform-failure", "rollback-backend-failure", "no-router-drift"]) {
      const includeRouter = mode.startsWith("router-") || ["rollback-router-only", "rollback-platform-partial", "rollback-unknown-router", "rollback-historical-verified", "rollback-ambiguous-router", "rollback-platform-failure", "rollback-backend-failure"].includes(mode);
      for (const file of readdirSync(join(directory, ".cloudflare/release"))) rmSync(join(directory, ".cloudflare/release", file), { recursive: true, force: true });
      const platformBindings = ["CONSULT_GAS_ENDPOINT", "CONSULT_GAS_CREDENTIAL", "CONSULT_UNSUBSCRIBE_SECRET"]
        .map(name => ({ name, type: "secret_text", text: "synthetic-secret" }));
      if (mode === "missing-binding") platformBindings.shift();
      if (mode === "duplicate-binding") platformBindings.push(platformBindings[0]);
      if (mode === "plain-binding") platformBindings[0].type = "plain_text";
      const mockLib = `
          import * as real from ${JSON.stringify(libUrl)};
          export const {baseline,platformConfig,backendConfig,routerConfig,releaseStages,assertCandidate,assertWorkerVersions,assertReleaseProgress,scriptPath,run,uploadedVersion,assertCiRun,assertAttributionRelease,assertVersionBinding} = real;
          export const read = real.read;
          export const capture = async () => structuredClone(globalThis.releaseState);
          export const assertSource = () => {};
          export const assertInfrastructure = () => {};
          export const save = real.save;
          export const github = async path => path==='environments/production' ? {protection_rules:[{type:'required_reviewers',reviewers:['synthetic']}],deployment_branch_policy:{custom_branch_policies:true}} : path.includes('deployment-branch-policies') ? {branch_policies:[{name:'main',type:'branch'}]} : path==='git/ref/heads/main' ? {object:{sha:process.env.GITHUB_SHA}} : path.startsWith('actions/artifacts?') ? {artifacts:[{id:1,name:'production-verified',created_at:'2026-01-01T00:01:00Z',workflow_run:{id:77,head_branch:'main',head_sha:process.env.GITHUB_SHA}}]} : path.includes('/artifacts?') ? {artifacts:[{name:'production-evidence'},{name:'production-results'},{id:1,name:'production-verified'}]} : {id:path==='actions/runs/7'?7:77,status:'completed',conclusion:'success',run_started_at:'2026-01-01T00:00:00Z',updated_at:'2026-01-01T00:02:00Z',head_sha:process.env.GITHUB_SHA,run_attempt:1,head_branch:'main',path:'.github/workflows/production-deploy.yml',event:'workflow_dispatch'};
          export const api = async (path, body) => {
            const name=[baseline.router,baseline.platform,baseline.backend].find(name=>path.includes('/'+name+'/'));
            const file=name===baseline.router?'router':name===baseline.platform?'platform':'backend';
            if (body && path.endsWith('/deployments')) {
              globalThis.releaseCalls.push('activation:'+file);
              if (${JSON.stringify(mode)}==='router-activation-failure' && name===baseline.router && body.versions[0].version_id===globalThis.nextVersions[name]) throw Error('activation failed');
              globalThis.releaseState.workers[name].version=body.versions[0].version_id;
              if(name===baseline.backend) globalThis.releaseState.workers[name].bindings=body.versions[0].version_id===baseline.versions[name]?[]:[{name:'PLATFORM',type:'service',service:baseline.platform}];
              if (${JSON.stringify(mode)}==='rollback-ambiguous-router' && name===baseline.router && body.versions[0].version_id===globalThis.nextVersions[name]) throw Error('activation response lost');
              return {};
            }
            const mismatch=${JSON.stringify(mode === "mismatch" ? "platform" : mode === "router-mismatch" ? "router" : "none")}===file;
            const version=path.split('/').at(-1);
            const routerBindings=[{name:'PLATFORM',type:'service',service:baseline.platform,environment:'production',...${JSON.stringify(routerBindingCases[mode] ?? {})}}];
            if (${JSON.stringify(mode)}==='router-no-environment') delete routerBindings[0].environment;
            if (${JSON.stringify(mode)}==='router-extra-binding') routerBindings.push({name:'OTHER',type:'plain_text',text:'extra'});
            if (${JSON.stringify(mode)}==='router-duplicate-binding') routerBindings.push({...routerBindings[0]});
            if (${JSON.stringify(mode)}==='router-missing-binding') routerBindings.length=0;
            return {id:version,annotations:{'workers/message':mismatch?'wrong-commit':'git:'+process.env.GITHUB_SHA+';run:77;attempt:1'},resources:{bindings:name===baseline.router?routerBindings:name===baseline.backend?[{name:'ATTRIBUTION_RELEASE',type:'plain_text',text:${JSON.stringify(mode === "candidate-mismatch" ? "agreement-reference.v1" : "agreement-reference.v2.1")}}]:${JSON.stringify(platformBindings)}}};
          };
        `;
      const code = `
        import { registerHooks, syncBuiltinESMExports } from 'node:module';
        import childProcess from 'node:child_process';
        import { writeFileSync, readFileSync, existsSync, statSync, mkdirSync, copyFileSync } from 'node:fs';
        import assert from 'node:assert/strict';
        let secretFile;
        import * as real from ${JSON.stringify(libUrl)};
        const calls = [];
        globalThis.releaseCalls = calls;
        const includeRouter=${JSON.stringify(includeRouter)};
        globalThis.nextVersions=Object.fromEntries([real.baseline.router,real.baseline.platform,real.baseline.backend].map((name,i)=>[name,String(i+1).repeat(8)+'-1111-1111-1111-111111111111']));
        const before={workers:Object.fromEntries(Object.entries(real.baseline.versions).map(([name,version])=>[name,{version,bindings:[]}])),legacy:true,status:'verified-before',executionCommit:'a'.repeat(40),release:{commit:'a'.repeat(40),runId:'77',attempt:'1',includeRouter}};
        globalThis.releaseState=structuredClone(before);
        writeFileSync('.cloudflare/release/before.json',JSON.stringify(before));
        childProcess.spawnSync = (command, args, options) => {
          if(command==='gh') {
            const destination=args[args.indexOf('--dir')+1];
            mkdirSync(destination,{recursive:true});
            const artifact=args[args.indexOf('--name')+1];
            if(artifact==='production-verified') { const record=args[2]==='7'?structuredClone(before):structuredClone(globalThis.releaseState); record.status='verified'; record.capturedAt='2026-01-01T00:00:30Z'; if(args[2]==='7') delete record.release; writeFileSync(destination+'/verified.json',JSON.stringify(record)); return {status:0}; }
            for(const file of artifact==='production-evidence'?['before']:['router','platform','backend']) if(existsSync('.cloudflare/release/'+file+'.json')) copyFileSync('.cloudflare/release/'+file+'.json',destination+'/'+file+'.json');
            if(${JSON.stringify(mode)}==='rollback-legacy' && artifact==='production-evidence') {const record=JSON.parse(readFileSync(destination+'/before.json','utf8'));delete record.release;writeFileSync(destination+'/before.json',JSON.stringify(record));}
            return {status:0};
          }
          const worker=args.includes(real.routerConfig)?'router':args.includes(real.platformConfig)?'platform':'backend';
          calls.push('upload:' + worker);
          if(worker==='platform') {
            secretFile=args[args.indexOf('--secrets-file')+1];
            assert.equal(JSON.stringify(args).includes(process.env.CONSULT_GAS_CREDENTIAL),false);
            assert.deepEqual(JSON.parse(readFileSync(secretFile,'utf8')),Object.fromEntries(['CONSULT_GAS_ENDPOINT','CONSULT_GAS_CREDENTIAL','CONSULT_UNSUBSCRIBE_SECRET'].map(name=>[name,process.env[name]])));
            if(process.platform!=='win32') assert.equal(statSync(secretFile).mode & 0o777,0o600);
          } else if(worker==='backend') {
            assert(!args.includes('--secrets-file'));
            assert(!existsSync(secretFile));
          }
          if(worker==='backend' && (!args.includes('--var') || args[args.indexOf('--var')+1]!=='ATTRIBUTION_RELEASE:agreement-reference.v2.1')) throw new Error('Signup release variable missing or wrong');
          writeFileSync(options.env.WRANGLER_OUTPUT_FILE_PATH, JSON.stringify({type:'version-upload',version:1,worker_name:worker==='router'?real.baseline.router:worker==='platform'?real.baseline.platform:real.baseline.backend,version_id:globalThis.nextVersions[worker==='router'?real.baseline.router:worker==='platform'?real.baseline.platform:real.baseline.backend]})+'\\n');
          return {status:${mode === "failure" ? "1" : mode === "router-failure" ? "worker==='router'?1:0" : mode === "rollback-platform-failure" ? "worker==='platform'?1:0" : mode === "rollback-backend-failure" ? "worker==='backend'?1:0" : "0"},stderr:'Bearer synthetic-secret [code: 10013]',stdout:'synthetic-jwt'};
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
        Object.assign(process.env,{GITHUB_SHA:'a'.repeat(40),GITHUB_RUN_ID:'77',COMPATIBILITY_APPROVED:'true',INCLUDE_ROUTER:String(includeRouter),GITHUB_RUN_ATTEMPT:'1',RELEASE_MODE:'first-cutover',NEXT_PUBLIC_ATTRIBUTION_RELEASE:${JSON.stringify(mode === "missing-marker" ? undefined : mode === "wrong-marker" ? "agreement-reference.v1" : "agreement-reference.v2.1")}});
        process.env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE='disabled';
        process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE=${JSON.stringify(mode === "missing-google-marker" ? "" : mode === "wrong-google-marker" ? "disabled" : "google.v3")};
        Object.assign(process.env,{
          CONSULT_GAS_ENDPOINT:${JSON.stringify(mode==='invalid-endpoint'?'https://script.google.com/macros/s/synthetic/dev':'https://script.google.com/macros/s/synthetic-secret/exec')},
          CONSULT_GAS_CREDENTIAL:${JSON.stringify(mode==='missing-secret'?'':mode==='short-credential'?'short':'synthetic-secret-credential-32-characters-$"\\value')},
          CONSULT_UNSUBSCRIBE_SECRET:${JSON.stringify(mode==='invalid-key'?'invalid':'ab'.repeat(32))}
        });
        let failed=false;
        try {
          if(includeRouter) { process.argv[2]='router'; await import(${JSON.stringify(releaseUrl)}+'?router'); }
          if(['router-drift','no-router-drift'].includes(${JSON.stringify(mode)})) globalThis.releaseState.workers[real.baseline.router].version='external';
          if(['rollback-router-only','rollback-unknown-router'].includes(${JSON.stringify(mode)})) throw Error('stop after Router');
          process.argv[2]='platform'; await import(${JSON.stringify(releaseUrl)}+'?platform');
          if(${JSON.stringify(mode)}==='rollback-platform-partial') throw Error('stop after Platform');
          process.argv[2]='backend'; await import(${JSON.stringify(releaseUrl)}+'?backend');
        } catch { failed=true; }
        if(${JSON.stringify(mode)}.startsWith('rollback-')) {
          if(${JSON.stringify(mode)}==='rollback-unknown-router') globalThis.releaseState.workers[real.baseline.router].version='external';
          process.env.SOURCE_RUN_ID=${JSON.stringify(mode === 'rollback-historical-verified' ? '7' : '77')}; process.env.ROLLBACK_TARGET=${JSON.stringify(mode === 'rollback-historical-verified' ? 'verified' : 'before')};
          let rollbackFailed=false;
          try { process.argv[2]='rollback'; await import(${JSON.stringify(releaseUrl)}+'?rollback'); } catch { rollbackFailed=true; }
          assert.equal(rollbackFailed,${JSON.stringify(mode === "rollback-unknown-router")});
          if(!rollbackFailed) real.assertWorkerVersions(globalThis.releaseState,before);
        }
        assert(!secretFile || !existsSync(secretFile));
        console.log(JSON.stringify({failed,calls}));
      `;
      const result = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: directory, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      assert.doesNotMatch(result.stdout + result.stderr, /synthetic-secret|synthetic-jwt|abababab/);
      const actual = JSON.parse(result.stdout.trim().split(/\r?\n/).at(-1));
      const expected = mode === "success" ? { failed: false, calls: ["upload:platform", "activation:platform", "upload:backend", "activation:backend"] }
        : mode === "candidate-mismatch" ? { failed: true, calls: ["upload:platform", "activation:platform", "upload:backend"] }
        : ["missing-marker", "wrong-marker", "missing-google-marker", "wrong-google-marker", "missing-secret", "invalid-endpoint", "short-credential", "invalid-key"].includes(mode) ? { failed: true, calls: [] }
        : { failed: true, calls: ["upload:platform"] };
      const routerExpected = {
        "no-router-drift": {failed:true,calls:[]},
        "router-success": {failed:false,calls:["upload:router","activation:router","upload:platform","activation:platform","upload:backend","activation:backend"]},
        "router-failure": {failed:true,calls:["upload:router"]},
        "router-mismatch": {failed:true,calls:["upload:router"]},
        "router-activation-failure": {failed:true,calls:["upload:router","activation:router"]},
        "router-drift": {failed:true,calls:["upload:router","activation:router"]},
        "rollback-router-only": {failed:true,calls:["upload:router","activation:router","activation:router"]},
        "rollback-platform-partial": {failed:true,calls:["upload:router","activation:router","upload:platform","activation:platform","activation:platform","activation:router"]},
        "rollback-unknown-router": {failed:true,calls:["upload:router","activation:router"]},
        "rollback-platform-failure": {failed:true,calls:["upload:router","activation:router","upload:platform","activation:router"]},
        "rollback-backend-failure": {failed:true,calls:["upload:router","activation:router","upload:platform","activation:platform","upload:backend","activation:platform","activation:router"]},
        "rollback-ambiguous-router": {failed:true,calls:["upload:router","activation:router","activation:router"]},
        "rollback-legacy": {failed:false,calls:["upload:platform","activation:platform","upload:backend","activation:backend","activation:backend","activation:platform"]},
        "rollback-historical-verified": {failed:false,calls:["upload:router","activation:router","upload:platform","activation:platform","upload:backend","activation:backend","activation:backend","activation:platform","activation:router"]},
      };
      const bindingExpected = mode in routerBindingCases
        ? mode === "router-no-environment" ? routerExpected["router-success"] : {failed:true,calls:["upload:router"]}
        : undefined;
      assert.deepEqual(actual, bindingExpected ?? routerExpected[mode] ?? expected, mode);
      for (const file of readdirSync(join(directory, ".cloudflare/release"))) {
        if (!statSync(join(directory, ".cloudflare/release", file)).isFile()) continue;
        assert.doesNotMatch(readFileSync(join(directory, ".cloudflare/release", file), "utf8"), /synthetic-secret|synthetic-jwt|abababab/);
      }
    }
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
