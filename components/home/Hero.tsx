import { getTranslations } from "next-intl/server";
import type { Project } from "@/lib/content";
import { splitTitle } from "@/lib/title";
import { Link } from "@/i18n/navigation";
import { ClayObject } from "@/components/motion/ClayObject";
import { Button } from "@/components/ui/Button";

/** Where each project's object hangs: phone (in a box above the name), then `md` (over the whole hero). */
const PLACE: Record<string, string> = {
  geotrack: "left-[-2%] top-[8%] w-[34%] md:left-[3%] md:top-[14%] md:w-[min(15vw,27svh)]",
  kipgoz: "left-[30%] top-[-2%] w-[29%] md:left-[19%] md:top-[1%] md:w-[min(13vw,24svh)]",
  "bio-astral": "left-[24%] top-[33%] w-[52%] md:left-[36%] md:top-[5%] md:w-[min(23vw,40svh)]",
  "karaoke-sync": "right-[3%] top-[-1%] w-[33%] md:right-[24%] md:top-[2%] md:w-[min(14vw,25svh)]",
  gymai: "right-[-4%] top-[42%] w-[34%] md:right-[7%] md:top-[2%] md:w-[min(15vw,27svh)]",
  notifyx: "left-[-3%] top-[55%] w-[29%] md:left-[auto] md:right-[1%] md:top-[25%] md:w-[min(11vw,20svh)]",
  "cursor-notion-mcp": "hidden md:block md:right-[19%] md:top-[25%] md:w-[min(10vw,18svh)]",
};

export async function Hero({ projects }: { projects: Project[] }) {
  const t = await getTranslations("Hero");
  return (
    <section className="relative flex flex-col justify-end overflow-x-clip px-4 pb-12 md:min-h-[calc(100svh-5.5rem)] md:px-8 md:pb-10">
      <ul aria-label={t("objects")} className="relative m-0 h-[82vw] max-h-[46svh] list-none p-0 md:absolute md:inset-0 md:h-auto md:max-h-none">
        {projects.map((p, i) => (
          <li key={p.slug} className={`group absolute z-10 hover:z-20 ${PLACE[p.slug] ?? "hidden"}`}>
            <Link href={`/work/${p.slug}`} aria-label={splitTitle(p.title).name} className="block rounded-[2rem]">
              <ClayObject slug={p.slug} drift={i * 1.7} eager className="w-full" />
              <span aria-hidden="true" className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-fg px-4 py-1.5 font-display text-bg opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100">
                {splitTitle(p.title).name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <h1 className="font-display font-bold">
        <span className="-ml-[0.05em] block whitespace-nowrap text-[17.9vw] leading-[0.9] tracking-[-0.055em] md:text-[min(18.6vw,40svh)]">Emin Dündar</span>
        {" "}
        <span className="mt-4 block max-w-[24ch] text-3xl leading-[1.05] tracking-[-0.03em] md:mt-6 md:text-4xl lg:text-5xl">{t("headline")}</span>
      </h1>
      <div className="mt-5 flex flex-col gap-7 md:mt-4 md:flex-row md:items-end md:justify-between">
        <p className="max-w-2xl text-lg leading-relaxed">{t("sub")}</p>
        <Button href="/work" className="shrink-0 self-start md:self-auto">{t("cta")}</Button>
      </div>
    </section>
  );
}
