import { cn } from "@/lib/utils/cn";
import { ViewTransition } from "react";
import { getTranslations } from "next-intl/server";
import type { Project } from "@/lib/content";
import { splitTitle, titleSize } from "@/lib/title";
import { ClayObject } from "@/components/motion/ClayObject";

const ROLE_KEYS = { solo: "roleSolo", lead: "roleLead", contributor: "roleContributor" } as const;

export async function CaseHeader({ project, facetLabels }: { project: Project; facetLabels: string[] }) {
  const t = await getTranslations("Case");
  const { name, tagline } = splitTitle(project.title);
  return (
    <header className="grid gap-x-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
      <h1 className="font-display font-bold md:col-span-2">
        <span style={{ fontSize: titleSize(name) }} className="block whitespace-nowrap leading-[0.95] tracking-[-0.055em]">{name}</span>
        <span className="sr-only"> — </span>
        <span className="mt-4 block max-w-3xl text-2xl leading-tight tracking-[-0.02em] md:mt-6 md:text-5xl md:leading-none">{tagline}</span>
      </h1>
      <div>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed md:text-xl">{project.summary}</p>
        <p className="mt-4 text-muted">
          {project.year}, {facetLabels.join(", ")}. <span className="sr-only">{t("role")}: </span>
          {t(ROLE_KEYS[project.role])}.
        </p>
      </div>
      {/* Astro's cover right below already shows Pilo. */}
      {project.slug !== "bio-astral" && (
        <ViewTransition name={`object-${project.slug}`} share="morph" default="none">
          <ClayObject slug={project.slug} drift={0} eager className={cn("justify-self-end md:-mt-32 md:mb-0 md:w-[min(26vw,26rem)]", project.cover ? "z-10 -mb-24 -mt-6 w-28" : "-mt-4 w-40")} />
        </ViewTransition>
      )}
    </header>
  );
}
