import { getTranslations } from "next-intl/server";
import { DiveScene } from "@/components/motion/DiveScene";
import { buttonClasses } from "@/components/ui/Button";

const STEPS = ["energy", "topic", "advice", "sky"] as const;
/** In the scene all captions share one place and only the active one is visible (assistive tech still reads them all). */
const CAPTION =
  "dive:absolute dive:inset-x-0 dive:bottom-0 dive:translate-y-6 dive:opacity-0 dive:transition-[opacity,transform] dive:duration-300 dive:data-active:translate-y-0 dive:data-active:opacity-100 md:dive:bottom-auto md:dive:top-0";

/**
 * Tour of the Astro app on its case page (facts: content/projects/bio-astral.*.mdx). Opt-in: the page offers it, and only
 * the start button turns it into the scroll-driven scene (`dive-idle` → `dive`, see app/globals.css). Where the scene
 * cannot run (no JavaScript, reduced motion) the four steps are a plain list and there is no button.
 */
export async function AppDive() {
  const t = await getTranslations("Dive");
  return (
    <DiveScene labelledBy="dive-title" className="mx-2 rounded-[2.25rem] bg-surface md:mx-6 dive:relative dive:mx-0 dive:rounded-none dive:h-[800svh] dive:bg-bg">
      <div
        data-dive-stage
        className="grid gap-10 px-4 py-12 text-fg md:grid-cols-12 md:items-center md:gap-6 md:px-8 md:py-16 dive:sticky dive:top-0 dive:flex dive:h-svh dive:flex-col dive:items-stretch dive:justify-end dive:overflow-hidden dive:pb-6 md:dive:pt-24"
      >
        <canvas data-dive-canvas aria-hidden="true" className="absolute inset-0 hidden h-full w-full dive:block" />
        <div data-dive-text className="md:col-span-7 dive:flex dive:flex-col md:dive:relative md:dive:h-full md:dive:w-[42%] dive:z-10 md:dive:justify-between md:dive:py-[8svh]">
          <h2 id="dive-title" className="font-display text-4xl font-bold leading-none tracking-[-0.04em] md:text-6xl dive:text-lg md:dive:text-xl dive:max-md:absolute dive:max-md:left-4 dive:max-md:top-32">
            {t("title")}
          </h2>
          <p className="mt-4 hidden max-w-xl text-lg leading-relaxed md:text-xl dive-idle:block">{t("teaser")}</p>
          <div className="mt-8 hidden dive-idle:block">
            <button type="button" data-dive-start className={buttonClasses("primary", "cursor-pointer")}>
              {t("start")}
            </button>
          </div>
          <div className="mt-6 dive-idle:hidden dive:relative dive:h-40 md:dive:mt-0 md:dive:h-72">
            <p data-dive-caption data-active="" className={`hidden font-display text-3xl font-bold leading-tight md:text-5xl dive:block ${CAPTION}`}>
              {t("intro")}
            </p>
            <ol className="m-0 grid list-none gap-6 p-0 dive:block">
              {STEPS.map((s) => (
                <li key={s} data-dive-caption className={CAPTION}>
                  <h3 className="font-display text-2xl font-bold leading-tight md:text-3xl dive:text-3xl md:dive:text-6xl">{t(`${s}.title`)}</h3>
                  <p className="mt-2 max-w-md text-lg md:dive:mt-4">{t(`${s}.body`)}</p>
                </li>
              ))}
            </ol>
            <p data-dive-caption className={`mt-8 text-lg dive:mt-0 dive:font-display dive:text-2xl dive:font-bold dive:leading-tight md:dive:text-4xl ${CAPTION}`}>
              {t("outro")}
            </p>
          </div>
          <div className="mt-4 hidden dive:block">
            <button type="button" data-dive-close className={buttonClasses("ghost", "cursor-pointer")}>
              {t("close")}
            </button>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- one small pre-built still */}
        <img src="/media/dive/still.webp" width={480} height={480} alt={t("alt")} loading="lazy" decoding="async" className="mx-auto w-full max-w-xs md:col-span-5 md:max-w-sm dive:hidden" />
      </div>
    </DiveScene>
  );
}
