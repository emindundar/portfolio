import { getTranslations } from "next-intl/server";
import { FACETS } from "@/content/facet-list";
import type { Project } from "@/lib/content";
import { facetCounts, FACET_LABEL_KEYS } from "@/lib/content/facets";
import { SectionTitle } from "@/components/ui/PageHeader";
import { Link } from "@/i18n/navigation";

/** The fields as large pills; each opens the filtered project list. */
export async function Capabilities({ projects }: { projects: Project[] }) {
  const t = await getTranslations("Capabilities");
  const counts = facetCounts(projects);
  return (
    <section className="px-4 pb-24 md:px-8 md:pb-36">
      <SectionTitle>{t("heading")}</SectionTitle>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0 md:gap-3">
        {FACETS.map((f) => (
          <li key={f}>
            <Link
              href={{ pathname: "/work", query: { f } }}
              data-testid="capability"
              className="group inline-flex items-baseline gap-3 rounded-full bg-surface px-6 py-3 transition-colors duration-200 hover:bg-fg hover:text-bg md:px-10 md:py-5"
            >
              <span className="font-display text-3xl font-bold leading-none tracking-[-0.04em] md:text-6xl">{t(FACET_LABEL_KEYS[f])}</span>
              <span className="text-muted group-hover:text-bg">{t("projects", { count: counts[f] })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
