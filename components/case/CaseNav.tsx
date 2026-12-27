import { getTranslations } from "next-intl/server";
import type { Project } from "@/lib/content";
import { splitTitle } from "@/lib/title";
import { ClayObject } from "@/components/motion/ClayObject";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

const CELL =
  "flex min-w-0 items-center justify-between gap-4 rounded-[2.25rem] bg-surface p-6 transition-colors duration-200 hover:bg-line/40 md:p-8";

function Cell({ project, label, back }: { project: Project; label: string; back?: boolean }) {
  const { name, tagline } = splitTitle(project.title);
  return (
    <Link href={`/work/${project.slug}`} transitionTypes={[back ? "nav-back" : "nav-forward"]} className={CELL}>
      <span className="font-display font-bold">
        <span className="block font-sans text-lg font-normal">
          {label}
          <span className="sr-only">: </span>
        </span>
        <span className="mt-2 block text-4xl leading-none tracking-[-0.04em] md:text-5xl">{name}</span>
        <span className="sr-only"> — </span>
        <span className="mt-2 block text-lg leading-tight">{tagline}</span>
      </span>
      <ClayObject slug={project.slug} className="w-24 shrink-0 md:w-36" />
    </Link>
  );
}

/** Previous / next case by `order`, each with its object; at the ends of the list the one neighbour takes the full width. */
export async function CaseNav({ prev, next }: { prev?: Project; next?: Project }) {
  const t = await getTranslations("Case");
  return (
    <nav aria-label={t("nav")} data-case-nav className="mt-16 md:mt-24">
      <div className="px-4 pb-8 md:px-8">
        <Button href="/work" variant="ghost">{t("backToWork")}</Button>
      </div>
      <div className={prev && next ? "grid gap-3 px-2 sm:grid-cols-2 md:px-6" : "grid px-2 md:px-6"}>
        {prev && <Cell project={prev} label={t("prev")} back />}
        {next && <Cell project={next} label={t("next")} />}
      </div>
    </nav>
  );
}
