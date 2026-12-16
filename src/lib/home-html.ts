import { readFileSync } from "node:fs";
import { join } from "node:path";

export function getHomeBodyHtml() {
  const html = readFileSync(join(process.cwd(), "src/content/home.html"), "utf8");
  const main = html.match(/<main id="top">([\s\S]*?)<\/main>/i)?.[1];
  if (!main) throw new Error("Missing homepage main content");

  const sections = main
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<link[^>]+styles\.css[^>]*>/gi, "")
    .replaceAll("./assets/", "/assets/")
    .replaceAll('href="#work"', 'href="#life"');

  const [beforeBrandFilm, afterBrandFilm] = sections.split("<!-- home-brand-film -->");
  if (afterBrandFilm === undefined) throw new Error("Missing homepage brand film placement");

  return { beforeBrandFilm, afterBrandFilm };
}
