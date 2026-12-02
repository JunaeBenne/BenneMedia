import { LINK_FIELDS, type LinkData } from "./links";
import { client, fetchSanity } from "./sanity";
import { getLinkResolver } from "./site";
import type { Img } from "./home";

const IMG = `{asset, alt, decorative, hotspot, crop}`;
const MARQUEE = `{label, logos[]{name, image, url}}`;

export const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  shipped: "Shipped",
  "in-development": "In Development",
  archived: "Archived",
};

export interface Slide {
  _id: string;
  title: string;
  slug: string;
  status?: string;
  landscapeCover?: Img;
  cover?: Img;
  shortDescription?: string;
  services?: { title: string }[];
}

interface Marquee {
  label?: string;
  logos?: { name: string; image: Img; url?: string }[];
}

interface Raw {
  intro?: { heading: string; paragraphs?: string[]; cta?: LinkData };
  carouselLabel?: string;
  footprintHeading?: string;
  footprintBody?: string;
  footprintCta?: LinkData;
  footprintStats?: { label: string; value: string }[];
  marquee?: Marquee;
  closingHeading?: string;
  closingBody?: string;
  closingCta?: LinkData;
  seo?: { title?: string; description?: string; image?: Img };
  siteMarquee?: Marquee;
}

export async function getCaseStudiesPage() {
  const [page, slides, link] = await Promise.all([
    client.fetch(`*[_type == "caseStudiesPage"][0]{
      intro{heading, paragraphs, cta${LINK_FIELDS}},
      carouselLabel,
      footprintHeading, footprintBody, footprintCta${LINK_FIELDS}, footprintStats[]{label, value},
      marquee${MARQUEE},
      closingHeading, closingBody, closingCta${LINK_FIELDS},
      seo,
      "siteMarquee": *[_type == "siteSettings"][0].marquee${MARQUEE},
    }`) as Promise<Raw | null>,
    fetchSanity<Slide[]>(
      `*[_type == "caseStudy" && defined(slug.current)] | order(releaseDate desc){
        _id, title, "slug": slug.current, status, landscapeCover${IMG}, cover${IMG}, shortDescription,
        "services": services[]->{title}
      }`
    ),
    getLinkResolver(),
  ]);
  if (!page) return null;
  const marquee = page.marquee?.logos?.length ? page.marquee : page.siteMarquee;
  return {
    ...page,
    intro: page.intro && {
      ...page.intro,
      paragraphs: page.intro.paragraphs ?? [],
      cta: link(page.intro.cta),
    },
    footprintCta: link(page.footprintCta),
    footprintStats: page.footprintStats ?? [],
    marquee,
    closingHeading: page.closingHeading,
    closingBody: page.closingBody,
    closingCta: link(page.closingCta),
    slides: slides.filter(Boolean),
  };
}
