import { HomeBrandFilm } from "@/components/home/HomeBrandFilm";
import { HomeInteractions } from "@/components/home/HomeInteractions";
import { getHomeBodyHtml } from "@/lib/home-html";

export default function HomePage() {
  const { beforeBrandFilm, afterBrandFilm } = getHomeBodyHtml();

  return (
    <>
      <div>
        <main id="top">
          <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: beforeBrandFilm }} />
          <HomeBrandFilm />
          <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: afterBrandFilm }} />
        </main>
      </div>
      <HomeInteractions />
    </>
  );
}
