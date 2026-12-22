import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";
import { ireland25Plus8Schema, ireland25Plus8Faq, ireland25Plus8Schools, ireland25Plus8Tiers } from "../src/content/ireland-25-plus-8-copy";
import { productionRouteOwner } from "../cloudflare/production-routing-policy";
import { isStandaloneFrontendPath } from "../cloudflare/staging-policy";

const directory = "src/components/ireland-25-plus-8/";
const campaign = readFileSync(directory + "Ireland25Plus8Campaign.tsx", "utf8");
const faq = readFileSync(directory + "Ireland25Plus8Faq.tsx", "utf8");
const interactions = readFileSync(directory + "native-interactions.js", "utf8");
const source = ts.createSourceFile("campaign.tsx", campaign, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const elements: (ts.JsxOpeningElement | ts.JsxSelfClosingElement)[] = [];
function visit(node: ts.Node) {
  if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) elements.push(node);
  ts.forEachChild(node, visit);
}
visit(source);
assert.equal(elements.filter(node => node.tagName.getText(source) === "h1").length, 1);
assert.equal(elements.filter(node => node.tagName.getText(source) === "section").length, 13);
assert.doesNotMatch(campaign + faq, /dangerouslySetInnerHTML|<script|<footer|<iframe|__LILAI_|fonts\.google|data:image|fetch\(/);
assert(!existsSync(directory + "content.json"));
assert(!existsSync(directory + "source.css"));
assert.match(campaign, /Ireland25Plus8Interactions/);
assert.match(campaign, /Ireland25Plus8Cta/);
assert.match(campaign, /Ireland25Plus8Faq/);
const paidCta = campaign.match(/<Ireland25Plus8Cta[^>]*data-paid-consult[^>]*>/)![0];
assert.match(paidCta, /href="https:\/\/lilaiireland\.com\/language-school-signup\/#direct-application-form"/);
assert.doesNotMatch(paidCta, /aria-disabled|tabIndex|role=/);
// Round 10: all 10 FAQ items start collapsed and independent.
assert.doesNotMatch(faq, /\bopen(?=[=\s>])/);
assert.doesNotMatch(faq, /\bname=/);
assert.equal(ireland25Plus8Faq.length, 10);
assert.equal(ireland25Plus8Schools.length, 3);
assert.equal(ireland25Plus8Tiers.length, 3);
for (const tier of ireland25Plus8Tiers) assert(ireland25Plus8Schools.some(school => school.id === tier.schoolId));
// Round 10: foldable content sections and CTA IDs.
for (const foldId of ["budget-other-costs", "fit-compare-table", "story-mo", "story-lynne"]) {
  assert.match(campaign, new RegExp(`data-fold="${foldId}"`));
}
assert.match(campaign, /data-fold=\{`school-features-\$\{slug\}`\}/);
for (const ctaId of ["hero-assessment", "budget-assessment", "webinar-replay", "consult-free", "consult-paid", "final-assessment", "sticky-assessment"]) {
  assert.match(campaign, new RegExp(`data-cta-id="${ctaId}"`));
}
// Analytics alignment: route 25+8 events through shared consent-gated GA4 sender.
assert.match(interactions, /sendGoogleEvent\('analytics'/);
assert.doesNotMatch(interactions, /dataLayer\.push|readConsentCookie/);
const moduleCss = readFileSync(directory + "ireland-25-plus-8.module.css", "utf8");
assert.match(moduleCss, /\.design/);
assert.doesNotMatch(moduleCss, /\.ireland25/);
assert.match(moduleCss, /"Ireland25 Noto Sans TC",\s*"Noto Sans TC"/);
assert.match(moduleCss, /"Ireland25 Noto Serif TC",\s*"Noto Serif TC"/);
for (const [, icon] of (campaign + faq).matchAll(/data-icon="([a-z0-9-]+)"/g)) {
  assert(existsSync(`public/assets/ireland-25-plus-8/icons/${icon}.svg`), `Missing icon: ${icon}`);
}
for (const [file] of (campaign + faq + moduleCss).matchAll(/\/assets\/ireland-25-plus-8\/[a-z0-9/.-]+/g)) {
  assert(existsSync("public" + file), file);
}
for (const path of ["/ireland-25-plus-8", "/ireland-25-plus-8/"]) {
  assert.equal(productionRouteOwner(path), "platform");
  assert(isStandaloneFrontendPath(path));
}
const images = elements.filter(node => node.tagName.getText(source) === "img");
// 10 direct photo <img> nodes (hero + 4 why-ireland + 2 why-lilai + 2 stories + final) + 1 mapped school <img> = 11 JSX nodes rendering 13 photos.
assert.equal(images.length, 11);
for (const image of images) {
  const markup = image.getText(source);
  assert.match(markup, /width=(?:"\d+"|\{school\.image\.width\})/);
  assert.match(markup, /height=(?:"\d+"|\{school\.image\.height\})/);
  assert.match(markup, /decoding="async"/);
  if (markup.includes("hero-dublin-pub-street.jpg")) {
    assert.match(markup, /loading="eager"/);
  } else {
    assert.match(markup, /loading="lazy"/);
  }
}
const photos = [...campaign.matchAll(/<img[^>]*src="([^"]+)"/g)].map(match => match[1]);
photos.push(...ireland25Plus8Schools.map(school => school.image.src));
assert.equal(photos.length, 13);
for (const src of photos) {
  assert(existsSync("public" + src));
  const deploySource = src.replace("/assets/ireland-25-plus-8/", "deploy/assets/");
  if (existsSync(deploySource)) {
    const hash = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
    assert.equal(hash("public" + src), hash(deploySource), `Original photo bytes: ${src}`);
  }
}
const css = readFileSync("src/components/ireland-25-plus-8/fonts.css", "utf8");
assert.doesNotMatch(css, /https?:/);
for (const [, file] of css.matchAll(/url\(([^)]+)\)/g)) {
  assert.equal(readFileSync("public" + file).subarray(0, 4).toString(), "wOF2");
}
const page = readFileSync("src/app/ireland-25-plus-8/page.tsx", "utf8");
assert.match(page, /robots: \{ index: true, follow: true \}/);
assert.match(page, /<Ireland25Plus8Campaign \/>/);
assert.doesNotMatch(page, /dangerouslySetInnerHTML|content\.json|fetch\(/);
assert.equal(ireland25Plus8Schema[1].url, "https://lilaiireland.com/ireland-25-plus-8");
assert.equal(ireland25Plus8Schema[0].itemListElement![1].item, ireland25Plus8Schema[1].url);
console.log("PASS 25+8: Round 10 editable JSX, scoped CSS Module, 13 local photos & 22 SVG icons, collapsed FAQs, foldable sections, GA4 consent-gated events, active approved paid booking URL, slashless canonical/JSON-LD and route ownership");
