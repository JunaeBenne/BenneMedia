import { LINK_FIELDS, type LinkData } from "./links";
import { fetchSanity } from "./sanity";
import { getLinkResolver } from "./site";
import type { Img } from "./home";

const IMG = `{asset, alt, decorative, hotspot, crop}`;

interface Raw {
  title: string;
  developer?: string;
  releaseDate?: string;
  genres?: string[];
  services?: { title: string }[];
  cover?: Img;
  shortDescription?: string;
  steamUrl?: string;
  ctaText?: string;
  wishlistCtaText?: string;
  tagline?: string;
  challenge?: string;
  stats?: { label: string; value: string }[];
  goal?: string;
  strategy?: string;
  gallery?: { image: Img; size?: "normal" | "wide" | "tall" | "big" }[];
  whatMoved?: string[];
  fieldNotes?: string[];
  landscapeCover?: Img;
  description?: string;
  closingHeading?: string;
  closingBody?: string;
  closingCta?: LinkData;
  seo?: { title?: string; description?: string; image?: Img };
}

export async function getCaseStudySlugs() {
  return fetchSanity<string[]>(
    `*[_type == "caseStudy" && defined(slug.current)].slug.current`
  );
}

export async function getCaseStudy(slug: string) {
  const c = await fetchSanity<Raw>(
    `*[_type == "caseStudy" && slug.current == $slug][0]{
      title, developer, releaseDate, genres,
      "services": services[]->{title},
      cover${IMG}, shortDescription, steamUrl, ctaText, wishlistCtaText,
      tagline, challenge, stats[]{label, value}, goal, strategy,
      gallery[]{image${IMG}, size},
      whatMoved, fieldNotes, landscapeCover${IMG}, description,
      closingHeading, closingBody, closingCta${LINK_FIELDS}, seo,
    }`,
    { slug }
  );
  if (!c) return null;
  const link = await getLinkResolver();
  const released = !!c.releaseDate && new Date(c.releaseDate) <= new Date();
  return {
    ...c,
    services: (c.services ?? []).filter(Boolean),
    genres: c.genres ?? [],
    stats: c.stats ?? [],
    gallery: (c.gallery ?? []).filter((g) => g?.image),
    whatMoved: c.whatMoved ?? [],
    fieldNotes: c.fieldNotes ?? [],
    dateLabel: c.releaseDate
      ? new Date(`${c.releaseDate}T00:00:00Z`).toLocaleDateString("en-US", {
          dateStyle: "long",
          timeZone: "UTC",
        })
      : "TBD",
    heroCta: c.ctaText || "View on Steam",
    splitCta:
      c.wishlistCtaText || (released ? "Play on Steam" : "Wishlist on Steam"),
    closingHeading: c.closingHeading,
    closingBody: c.closingBody,
    closingCta: link(c.closingCta),
  };
}
