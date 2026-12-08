import { build } from "esbuild";
import { execFileSync } from "node:child_process";
export default async function setup() {
  execFileSync(process.execPath, ["--import", "tsx", "scripts/build-attribution-entry.ts"], { env: {
    ...process.env, NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE: "google.v3", NEXT_PUBLIC_ATTRIBUTION_RELEASE: "agreement-reference.v2.1", NEXT_PUBLIC_GA4_MEASUREMENT_ID: "G-06M3GS0WS0",
  } });
  // Exercise the real Next/Signup Footer alongside the production shared entry.
  await build({ stdin: { contents: `import {createRoot} from 'react-dom/client';
import {Footer} from './src/components/layout/Footer';
createRoot(document.getElementById('footer-root')).render(<Footer />);`, resolveDir: process.cwd(), loader: "tsx" },
    outfile: ".next/issue96/footer.js", bundle: true, platform: "browser", format: "esm", jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"', "process.env.SITE_DEPLOYMENT_ENV": '"production"', "process.env": "{}" } });
  await build({ stdin: { contents: `export * from './src/lib/analytics/google-measurement';
export * from './src/lib/analytics/consult';export * from './src/lib/analytics/google-ads';
export * from './src/lib/language-school-signup/analytics';`, resolveDir: process.cwd(), loader: "ts" },
    outfile: ".next/issue80/test.js", bundle: true, platform: "browser", format: "iife", globalName: "measurement",
    define: { "process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE": '"google.v3"',
      "process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE": '"agreement-reference.v2.1"',
      "process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID": '"G-06M3GS0WS0"' } });
}
