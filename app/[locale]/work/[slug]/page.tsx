import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { getProjects, getProject } from "@/lib/content";
import { FACET_LABEL_KEYS } from "@/lib/content/facets";
import { caseLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/seo/JsonLd";
import { MDXContent } from "@/components/mdx/MDXContent";
import { MediaCover } from "@/components/media/MediaCover";
import { AppDive } from "@/components/case/AppDive";
import { CaseHeader } from "@/components/case/CaseHeader";
import { CaseAside } from "@/components/case/CaseAside";
import { CaseGallery } from "@/components/case/CaseGallery";
import { CaseNav } from "@/components/case/CaseNav";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Forces the whole route to be prerendered. Slugs outside generateStaticParams are closed ("not-found"): Next.js
// answers them with app/global-not-found.tsx, a server-rendered localized 404 (pinned by e2e/notfound.spec.ts and
// e2e/case.spec.ts). notFound() below stays as a guard.
export const ensureStatic = "navigation";
export const unstable_paramMatching = { slug: "not-found" };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getProjects(locale).map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const p = getProject(locale, slug);
  if (!p) return {};
  // Search metadata: a shorter title where the full one would overflow 70 characters, and a 120-160 character
  // description; the page itself shows `title` and `summary`.
  const title = p.seoTitle ?? p.title;
  return {
    title, description: p.description,
    alternates: alternatesFor(`/work/${slug}`, locale),
    ...openGraphFor({ path: `/work/${slug}`, locale, title, description: p.description, type: "article" }),
  };
}

// Hero sizing lives here, not in MediaCover: the phone frame is capped to ~70% of the viewport height
// (width = height × 9/19.5). Projects without a cover have none here: the header stands alone.
const HERO_BOX =
  "mt-10 rounded-[2.25rem] has-[[data-frame=phone]]:bg-surface has-[[data-frame=phone]]:py-10 [&_[data-frame=none]_img]:rounded-[2.25rem] md:mt-14 [&_[data-frame=phone]]:max-w-[min(20rem,32svh)]";

export default async function CasePage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const all = getProjects(locale);
  const idx = all.findIndex((p) => p.slug === slug);
  const project = all[idx];
  if (!project) notFound();
  const t = await getTranslations({ locale, namespace: "Case" });
  const tc = await getTranslations({ locale, namespace: "Capabilities" });
  const facetLabels = project.facets.map((f) => tc(FACET_LABEL_KEYS[f]));

  return (
    <main>
      <JsonLd data={caseLd({ locale, project, image: `/${locale}/work/${project.slug}/opengraph-image` })} />
      <div className="px-4 pb-12 pt-10 md:px-8 md:pb-16 md:pt-16">
        {project.fallback && (
          <p role="note" className="mb-6 inline-block rounded-full bg-surface px-4 py-2">
            {t("fallbackNote")}
          </p>
        )}
        <CaseHeader project={project} facetLabels={facetLabels} />
        {/* On a phone the cover can be larger than the title, so it is an LCP candidate: fetched eagerly with high priority. */}
        {project.cover && (
          <div className={HERO_BOX}>
            <MediaCover
              project={project}
              kind="hero"
              priority
              videoLabels={{ pause: t("videoPause"), play: t("videoPlay") }}
            />
          </div>
        )}
      </div>
      {project.slug === "bio-astral" && <AppDive />}
      <div className="px-4 md:px-8">
        <div className="mt-12 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-x-6">
          <article className="prose-brutal min-w-0 text-lg md:col-span-8">
            <MDXContent code={project.code} />
          </article>
          <CaseAside project={project} className="md:col-span-4" />
        </div>
        {project.gallery && <CaseGallery items={project.gallery} locale={locale} />}
      </div>
      <CaseNav prev={all[idx - 1]} next={all[idx + 1]} />
    </main>
  );
}
