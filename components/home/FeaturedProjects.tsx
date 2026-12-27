import { getTranslations } from "next-intl/server";
import type { Project } from "@/lib/content";
import { FACET_LABEL_KEYS } from "@/lib/content/facets";
import { splitTitle } from "@/lib/title";
import { ClayObject } from "@/components/motion/ClayObject";
import { MediaCover } from "@/components/media/MediaCover";
import { SectionTitle } from "@/components/ui/PageHeader";
import { Link } from "@/i18n/navigation";

/** The stage is a fixed shape; framed covers hang from its top edge and are cut at the bottom, others are centred. */
const STAGE =
  "flex aspect-[4/3] flex-col overflow-hidden rounded-[1.75rem] bg-bg px-[12%] pt-[9%] has-[[data-frame=none]]:justify-center has-[[data-frame=none]]:p-0 " +
  "[&_[data-frame=none]_img]:h-full [&_[data-frame=none]_img]:w-full [&_[data-frame=none]_img]:object-cover [&_[data-frame=none]]:h-full [&_[data-frame=phone]]:max-w-[58%]";
const CARD = "group flex h-full flex-col rounded-[2.25rem] bg-surface p-3 md:p-4";

export async function FeaturedProjects({ projects }: { projects: Project[] }) {
  const t = await getTranslations("Home");
  const tc = await getTranslations("Capabilities");
  const featured = projects.filter((p) => p.featured);
  return (
    <section aria-label={t("projectsHeading")} className="px-4 pb-24 pt-16 md:px-8 md:pb-36 md:pt-28">
      <SectionTitle>{t("projectsHeading")}</SectionTitle>
      <ol className="m-0 grid list-none gap-x-6 gap-y-14 p-0 md:grid-cols-2 md:gap-y-20">
        {featured.map((p) => {
          const { name, tagline } = splitTitle(p.title);
          return (
            <li key={p.slug} data-testid="project" className="relative md:even:top-20">
              <Link href={`/work/${p.slug}`} className={CARD}>
                {p.cover ? (
                  <div aria-hidden="true" className={STAGE}>
                    <MediaCover project={p} kind="list" />
                  </div>
                ) : (
                  <div aria-hidden="true" className="flex aspect-[4/3] items-center justify-center rounded-[1.75rem] bg-bg">
                    <ClayObject slug={p.slug} className="w-[62%]" />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-3 px-3 pb-4 pt-6 md:px-4 md:pt-7">
                  <h3 className="font-display font-bold">
                    <span className="block text-4xl leading-none tracking-[-0.04em] md:text-6xl">{name}</span>
                    <span className="sr-only"> — </span>
                    <span className="mt-2 block text-xl leading-tight tracking-[-0.01em]">{tagline}</span>
                  </h3>
                  <p className="max-w-xl leading-relaxed">{p.summary}</p>
                  <p className="mt-auto text-muted">
                    {p.facets.map((f) => tc(FACET_LABEL_KEYS[f])).join(", ")}, {p.year}
                  </p>
                </div>
              </Link>
              {/* The object leans over the corner of the card. Astro's cover already shows Pilo. */}
              {p.cover && p.slug !== "bio-astral" && (
                <ClayObject slug={p.slug} drift={p.order * 1.3} className="absolute! -right-2 -top-12 w-32 md:-right-6 md:-top-16 md:w-52" />
              )}
            </li>
          );
        })}
        <li className="relative md:even:top-20">
          <Link href="/work" data-ink className={`${CARD} min-h-56 justify-end px-7 py-7 font-display text-5xl font-bold leading-none tracking-[-0.04em] md:px-8 md:py-9 md:text-7xl`}>
            <span aria-hidden="true" className="mb-auto hidden justify-end gap-4 md:flex">
              {projects.filter((p) => !p.featured).map((p, i) => (
                <ClayObject key={p.slug} slug={p.slug} drift={i * 2 + 1} className={i % 2 ? "mt-24 w-[38%]" : "w-[38%]"} />
              ))}
            </span>
            {t("allWork")}
          </Link>
        </li>
      </ol>
    </section>
  );
}
