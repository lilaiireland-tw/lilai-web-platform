import { test as base, expect } from "@playwright/test";
import { createServer, type IncomingHttpHeaders } from "node:http";
import { GET, POST } from "../../src/app/api/consult/unsubscribe/route";
import { createUnsubscribeToken } from "../../src/lib/consult/unsubscribe-token";
import { harness, payload, id, secret } from "../consult-proxy/gas-harness";

const path = "/api/consult/unsubscribe";
const key = "a1".repeat(32);
const endpoint = "https://script.google.com/macros/s/BROWSER_MOCK_ONLY/exec";

type Fixture = {
  origin: string; attacker: string; token: string; writes: unknown[];
  seen: { method: string; headers: IncomingHttpHeaders }[];
  state: () => { state: unknown; time: unknown; eligible: boolean };
};
const test = base.extend<{ app: Fixture }>({
  app: async ({ context }, use) => {
    const h = harness();
    const ack = h.post({ ...payload, marketingConsent: true, _serverCredential: secret });
    expect(ack.status).toBe("ok");
    const writes: unknown[] = [], seen: Fixture["seen"] = [];
    const oldEnv = { ...process.env }, oldFetch = globalThis.fetch;
    Object.assign(process.env, { CONSULT_UNSUBSCRIBE_SECRET: key, CONSULT_GAS_CREDENTIAL: secret, CONSULT_GAS_ENDPOINT: endpoint });
    // The real route and bounded transport run; the only upstream is the private GAS VM snapshot.
    globalThis.fetch = async (target, init) => {
      expect(String(target)).toBe(endpoint);
      const input = JSON.parse(String(init?.body));
      writes.push(input);
      return Response.json(h.post(input));
    };
    const token = await createUnsubscribeToken(id, key);
    const server = createServer(async (req, res) => {
      try {
        seen.push({ method: req.method!, headers: req.headers });
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(Buffer.from(chunk));
        const request = new Request(`http://${req.headers.host}${req.url}`, {
          method: req.method, headers: req.headers as Record<string, string>,
          ...(req.method === "POST" ? { body: Buffer.concat(chunks) } : {}),
        });
        const response = req.method === "POST" ? await POST(request) : await GET(request);
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(await response.text());
      } catch { res.writeHead(500); res.end("fixture failed"); }
    });
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address() as { port: number };
    const origin = `http://127.0.0.1:${address.port}`;
    const attackerServer = createServer((req, res) => {
      res.writeHead(200, { "Content-Type": "text/html", "Referrer-Policy": req.url === "/opaque" ? "no-referrer" : "strict-origin" });
      res.end(`<form method="post" action="${origin}${path}"><input name="token" value="${token}" type="hidden"><button name="confirm" value="unsubscribe">Submit</button></form>`);
    });
    await new Promise<void>(resolve => attackerServer.listen(0, "127.0.0.1", resolve));
    const attacker = `http://127.0.0.1:${(attackerServer.address() as { port: number }).port}`;
    // Any accidental browser request outside these two loopback origins fails closed.
    await context.route("**/*", route => [origin, attacker].includes(new URL(route.request().url()).origin) ? route.continue() : route.abort());
    const state = () => {
      const sheet = h.sheets.get("填表資料")!;
      const row = sheet.rows.find(row => row[sheet.rows[0].indexOf("submissionId")] === id)!;
      return { state: row[sheet.rows[0].indexOf("marketingConsentState")], time: row[sheet.rows[0].indexOf("marketingUnsubscribedAt")],
        eligible: h.ctx.assessmentConsent({ ...payload, marketingConsent: true }, "marketing") };
    };
    try { await use({ origin, attacker, token, writes, seen, state }); }
    finally {
      await Promise.all([server, attackerServer].map(server => new Promise<void>(resolve => server.close(() => resolve()))));
      globalThis.fetch = oldFetch;
      for (const name of ["CONSULT_UNSUBSCRIBE_SECRET", "CONSULT_GAS_CREDENTIAL", "CONSULT_GAS_ENDPOINT"]) {
        if (oldEnv[name] === undefined) delete process.env[name]; else process.env[name] = oldEnv[name];
      }
    }
  },
});

test("GET then native form click sends browser Origin, strips token Referer, withdraws and repeats idempotently without JS", async ({ page, app }) => {
  const before = app.state();
  const response = await page.goto(`${app.origin}${path}?token=${app.token}`);
  expect(response!.status()).toBe(200);
  expect(response!.headers()).toMatchObject({ "referrer-policy": "strict-origin", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" });
  expect(response!.headers()["content-security-policy"]).toBe("default-src 'none'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  expect(app.writes).toHaveLength(0);
  expect(app.state()).toEqual(before);
  const click = async () => {
    const [response] = await Promise.all([page.waitForNavigation(), page.getByRole("button").click()]);
    expect(response!.status()).toBe(200);
    const post = app.seen.filter(item => item.method === "POST").at(-1)!;
    expect(post.headers.origin).toBe(app.origin);
    expect(post.headers.referer).toBe(`${app.origin}/`);
  };
  await click();
  expect(app.writes).toHaveLength(1);
  expect(app.state()).toMatchObject({ state: "withdrawn", eligible: false });
  expect(app.state().time).toBeTruthy();
  const first = app.state();
  await page.goto(`${app.origin}${path}?token=${app.token}`);
  expect(app.writes).toHaveLength(1);
  await click();
  expect(app.writes).toHaveLength(2);
  expect(app.state()).toEqual(first);
});

for (const opaque of [false, true]) test(`native cross-origin form is rejected${opaque ? " with browser Origin:null" : ""}`, async ({ page, app }) => {
  const before = app.state();
  await page.goto(`${app.attacker}/${opaque ? "opaque" : "foreign"}`);
  const [response] = await Promise.all([page.waitForNavigation(), page.getByRole("button").click()]);
  expect(response!.status()).toBe(403);
  const post = app.seen.find(item => item.method === "POST")!;
  expect(post.headers.origin).toBe(opaque ? "null" : app.attacker);
  expect(app.writes).toHaveLength(0);
  expect(app.state()).toEqual(before);
});
