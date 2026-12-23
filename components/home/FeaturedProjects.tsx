import { getTranslations } from "next-intl/server";
import type { Project } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { Button } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { FACET_LABEL_KEYS } from "@/lib/content/facets";
import { MediaCover } from "@/components/media/MediaCover";

// Every cover sits in the same 16:10 stage, whatever its own shape. Framed covers start at
// the top and are cut at the bottom edge on purpose, so the screen stays readable. The typographic cover fills the stage.
const COVER_BOX =
  "flex aspect-[16/10] flex-col justify-center overflow-hidden border border-line bg-surface group-hover:border-fg " +
  "[&_[data-frame=none]]:border-0 [&_[data-frame=browser]]:mx-6 [&_[data-frame=browser]]:mt-8 has-[[data-frame=browser]]:justify-start md:[&_[data-frame=browser]]:mx-10 " +
  "[&_[data-frame=phone]]:mt-8 [&_[data-frame=phone]]:max-w-48 md:[&_[data-frame=phone]]:max-w-60 has-[[data-frame=phone]]:justify-start " +
  "[&_[data-typo-cover]]:aspect-auto [&_[data-typo-cover]]:grow [&_[data-typo-cover]]:border-0 [&_[data-typo-cover]]:p-6 " +
  "[&_figcaption]:text-4xl md:[&_figcaption]:text-5xl";

export async function FeaturedProjects({ projects }: { projects: Project[] }) {
  const t = await getTranslations("Home");
  const tc = await getTranslations("Capabilities");
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  return (
    <section className="px-4 py-16 md:px-6">
      <SectionHeader number="02" title={t("projectsHeading")} />
      <SectionReveal>
        <ol className="m-0 grid list-none gap-x-6 gap-y-12 p-0 md:grid-cols-2">
          {featured.map((p, i) => {
            const labels = p.facets.map((f) => tc(FACET_LABEL_KEYS[f]));
            return (
              <li key={p.slug} data-reveal data-testid="project">
                <Link href={`/work/${p.slug}`} className="group block">
                  <div aria-hidden="true" className={COVER_BOX}>
                    <MediaCover project={p} kind="list" facetLabels={labels} />
                  </div>
                  <div className="mt-4 grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-y-2">
                    <span aria-hidden="true" className="font-mono text-sm text-muted">0{i + 1}</span>
                    <h3 className="font-display text-2xl leading-tight group-hover:text-accent md:text-3xl">{p.title}</h3>
                    <span className="col-start-2 font-mono text-xs uppercase text-muted">
                      {p.year} — {labels.join(" · ")}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="mt-8">
          <Button href="/work" variant="ghost">{t("allWork")} <span aria-hidden="true">→</span></Button>
        </div>
      </SectionReveal>
    </section>
  );
}
