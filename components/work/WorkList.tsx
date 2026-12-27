import { ViewTransition } from "react";
import { getTranslations } from "next-intl/server";
import type { Facet } from "@/content/facet-list";
import type { Project } from "@/lib/content";
import { FACET_LABEL_KEYS } from "@/lib/content/facets";
import { Link } from "@/i18n/navigation";
import { splitTitle } from "@/lib/title";
import { ClayObject } from "@/components/motion/ClayObject";
import { WorkFlip } from "@/components/motion/WorkFlip";

// Server component. Rows keep their identity across filter changes (key = slug, no key on the list),
// which is what lets WorkFlip animate the same DOM nodes to their new positions.
export async function WorkList({ items, facet }: { items: Project[]; facet: Facet | null }) {
  const t = await getTranslations("Work");
  const tc = await getTranslations("Capabilities");
  if (items.length === 0) {
    return (
      <p data-work-empty className="px-4 py-10 text-lg text-muted md:px-8">
        {t("empty")}
      </p>
    );
  }

  return (
    <>
      {/* Before the list on purpose: see WorkFlip. */}
      <WorkFlip facet={facet ?? "all"} />
      <ol data-work-list className="m-0 grid list-none gap-3 px-2 pb-10 md:px-6">
        {items.map((p) => {
          const labels = p.facets.map((f) => tc(FACET_LABEL_KEYS[f]));
          const { name, tagline } = splitTitle(p.title);
          return (
            <li key={p.slug} data-work-item data-flip-id={p.slug} className="rounded-[2.25rem] bg-surface">
              <Link
                href={`/work/${p.slug}`}
                transitionTypes={["nav-forward"]}
                className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-[2.25rem] p-5 transition-colors duration-200 hover:bg-line/40 md:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-10 md:px-8 md:py-6"
              >
                {/* Same name as the object in the case header, so it flies there on navigation. */}
                <ViewTransition name={`object-${p.slug}`} share="morph" default="none">
                  <ClayObject slug={p.slug} className="w-24 md:w-52" />
                </ViewTransition>
                <h2 className="font-display font-bold">
                  <span className="block text-4xl leading-none tracking-[-0.045em] md:text-7xl">{name}</span>
                  <span className="sr-only"> — </span>
                  <span className="mt-2 block text-lg leading-tight md:text-2xl">{tagline}</span>
                </h2>
                <div className="col-span-2 flex flex-col gap-2 md:col-span-1">
                  <p className="max-w-xl leading-relaxed">{p.summary}</p>
                  <p className="text-muted">
                    {labels.join(", ")}, {p.year}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
