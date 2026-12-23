import { ViewTransition } from "react";
import { getTranslations } from "next-intl/server";
import type { Facet } from "@/content/facet-list";
import type { Project } from "@/lib/content";
import { FACET_LABEL_KEYS } from "@/lib/content/facets";
import { Link } from "@/i18n/navigation";
import { MediaCover } from "@/components/media/MediaCover";
import { WorkFlip } from "@/components/motion/WorkFlip";

// The list cover is a thumbnail (below the text on a phone, beside it from `md`): MediaCover's phone frame is sized for a wide column and the browser frame's
// poster would overflow the 12rem box, so both are scaled down here.
const COVER_BOX =
  "col-start-2 mt-5 flex h-48 flex-col justify-center overflow-hidden md:col-start-auto md:mt-0 " +
  "[&_[data-typo-cover]]:aspect-auto [&_[data-typo-cover]]:h-full max-md:[&_[data-frame=phone]]:ml-0 [&_[data-frame=phone]]:max-w-24 [&_[data-video-poster]]:max-h-40 [&_[data-video-poster]]:w-auto";

// Server component. Rows keep their identity across filter changes (key = slug, no key on the list),
// which is what lets WorkFlip animate the same DOM nodes to their new positions.
export async function WorkList({ items, facet }: { items: Project[]; facet: Facet | null }) {
  const t = await getTranslations("Work");
  const tc = await getTranslations("Capabilities");
  if (items.length === 0) {
    return (
      <p data-work-empty className="mt-8 border-t border-line pt-6 font-mono text-muted">
        {t("empty")}
      </p>
    );
  }

  return (
    <>
      {/* Before the list on purpose: see WorkFlip. */}
      <WorkFlip facet={facet ?? "all"} />
      <ol data-work-list className="m-0 mt-8 list-none border-t border-line p-0">
        {items.map((p, i) => {
          const labels = p.facets.map((f) => tc(FACET_LABEL_KEYS[f]));
          return (
            <li key={p.slug} data-work-item data-flip-id={p.slug} className="border-b border-line bg-bg">
              <Link
                href={`/work/${p.slug}`}
                transitionTypes={["nav-forward"]}
                className="group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-6 hover:bg-surface md:grid-cols-[4rem_minmax(0,1fr)_16rem] md:items-center md:gap-x-6 md:py-8"
              >
                <div aria-hidden="true" className="self-start pt-1 font-mono text-sm text-muted md:pt-2">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="flex min-w-0 flex-col gap-3 self-start">
                  <h2 className="font-display text-2xl leading-tight md:text-4xl">{p.title}</h2>
                  <div className="font-mono text-xs uppercase text-muted">
                    {p.year} — {labels.join(" · ")}
                  </div>
                  <div className="max-w-2xl text-muted md:line-clamp-2">{p.summary}</div>
                  <div className="font-mono text-xs uppercase text-fg group-hover:text-accent">
                    {t("viewCase")} <span aria-hidden="true">→</span>
                  </div>
                </div>
                <div aria-hidden="true" className={COVER_BOX}>
                  {/* Never eager: on a phone the first box is below the row's text, and the page's LCP element is text.
                      Same name as the hero cover on /work/[slug], so the thumbnail morphs into it. */}
                  <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
                    <MediaCover project={p} kind="list" facetLabels={labels} />
                  </ViewTransition>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
