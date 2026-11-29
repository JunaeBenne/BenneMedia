import { client } from "./sanity";
import { QUIZ_ROUTE } from "./links";
import { getLinkResolver } from "./site";

/** Links the quiz result screen needs. Shared by the quiz page and the home embed. */
export async function getQuizLinks(origin: string | URL) {
  // The hub page (Work With Me) has an editable slug, so read it from Sanity.
  const hubSlug = await client.fetch<string | null>(
    `*[_type == "workWithMePage"][0].slug.current`
  );
  const link = await getLinkResolver();
  const hub = hubSlug ? `/${hubSlug}` : "/";
  const booking =
    link({ kind: "site", site: "booking", label: "Book a Call" })?.href ??
    "/contact";
  return {
    routes: {
      guides: "/guides",
      roadmap: hub,
      build: hub,
      execute: hub,
      consultation: booking,
    },
    booking,
    // Sharing always points at the dedicated page, never the home embed.
    pageUrl: new URL(QUIZ_ROUTE, origin).href,
  };
}
