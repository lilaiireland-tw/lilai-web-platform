import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
for(const width of [375,1440]) test(`WP actual shared bundle ${width}px: legacy, grant, duplicate mount, revoke`,async({page})=>{
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];page.on("pageerror",error=>errors.push(error.message));
  await page.context().addCookies([{name:"lilai_consent_v1",value:"v1.111",url:"https://lilaiireland.com"}]);
  await page.route("**/*",async route=>{
    const url=new URL(route.request().url());
    if(url.hostname!=="lilaiireland.com")return route.fulfill({contentType:"application/javascript",body:""});
    if(url.pathname==="/entry.js")return route.fulfill({contentType:"application/javascript",body:readFileSync(".next/attribution-entry/attribution-entry.js","utf8")});
    if(url.pathname==="/entry.css")return route.fulfill({contentType:"text/css",body:readFileSync(".next/attribution-entry/attribution-entry.css","utf8")});
    if(url.pathname==="/assets/google-measurement.html")return route.fulfill({contentType:"text/html",body:readFileSync(".next/attribution-entry/google-measurement.html","utf8")});
    await route.fulfill({contentType:"text/html",body:'<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/entry.css"><h1>WordPress public landing fixture</h1><script type="module" src="/entry.js"></script>'});
  });
  await page.goto("https://lilaiireland.com/about/?utm_source=google&utm_campaign=issue80&gclid=synthetic");
  await expect(page.getByRole("button",{name:"自訂設定",exact:true})).toBeVisible();expect(await page.locator("iframe").count()).toBe(0);
  await page.getByRole("button",{name:"接受全部",exact:true}).click();await expect(page.locator("iframe")).toHaveCount(2);
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem("lilai_attribution_v1")??"null")?.touches?.length)).toBe(1);
  await page.evaluate(()=>{const script=document.createElement("script");script.type="module";script.src="/entry.js?duplicate";document.body.append(script)});
  await expect(page.locator("#lilai-shared-consent")).toHaveCount(1);await expect(page.locator("iframe")).toHaveCount(2);
  await page.getByRole("button",{name:"Cookie 設定",exact:true}).click();await page.getByRole("button",{name:"拒絕非必要",exact:true}).click();await expect(page.locator("iframe")).toHaveCount(0);
  expect(await page.evaluate(()=>localStorage.getItem("lilai_attribution_v1"))).toBeNull();
  await page.getByRole("button",{name:"Cookie 設定",exact:true}).focus();await expect(page.getByRole("button",{name:"Cookie 設定",exact:true})).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
