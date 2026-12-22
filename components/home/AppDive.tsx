import { getTranslations } from "next-intl/server";
import { DiveScene } from "@/components/motion/DiveScene";
import { Button } from "@/components/ui/Button";

const STEPS = ["energy", "topic", "advice", "sky"] as const;
/** In the scene all captions share one place and only the active one is visible (assistive tech still reads them all). */
const CAPTION =
  "dive:absolute dive:inset-x-0 dive:bottom-0 dive:translate-y-6 dive:opacity-0 dive:transition-[opacity,transform] dive:duration-300 dive:data-active:translate-y-0 dive:data-active:opacity-100 md:dive:bottom-auto md:dive:top-0";

/**
 * Scroll-driven trip into the Astro app (facts: content/projects/bio-astral.*.mdx).
 * Without motion or JavaScript it is a still of Pilo next to a numbered list; the `dive` variant turns it into the scene.
 */
export async function AppDive() {
  const t = await getTranslations("Dive");
  return (
    <>
      <DiveScene labelledBy="dive-title" className="border-t border-line dive:relative dive:h-[800svh]">
        <div
          data-dive-stage
          className="grid gap-10 px-4 py-16 text-fg md:grid-cols-12 md:gap-6 md:px-6 dive:sticky dive:top-0 dive:flex dive:h-svh dive:flex-col dive:justify-end dive:overflow-hidden dive:pb-6 md:dive:pt-20"
        >
          <canvas data-dive-canvas aria-hidden="true" className="absolute inset-0 hidden h-full w-full dive:block" />
          <div data-dive-text className="md:col-span-6 dive:flex dive:flex-col md:dive:relative md:dive:h-full md:dive:w-[42%] dive:z-10 md:dive:justify-between md:dive:py-[8svh]">
            <h2 id="dive-title" className="font-mono text-sm uppercase dive:max-md:absolute dive:max-md:top-28 dive:max-md:left-4">{t("title")}</h2>
            <div className="mt-6 dive:relative dive:h-40 md:dive:mt-0 md:dive:h-72">
              <p data-dive-caption data-active="" className={`font-display text-3xl leading-tight md:text-5xl ${CAPTION}`}>
                {t("intro")}
              </p>
              <ol className="m-0 mt-8 grid list-none gap-6 p-0 dive:mt-0 dive:block">
                {STEPS.map((s, i) => (
                  <li key={s} data-dive-caption className={CAPTION}>
                    <p className="font-mono text-sm">0{i + 1} / 0{STEPS.length}</p>
                    <h3 className="mt-1 font-display text-2xl leading-tight md:text-4xl dive:text-3xl md:dive:text-6xl">{t(`${s}.title`)}</h3>
                    <p className="mt-2 max-w-md md:mt-4 md:text-lg">{t(`${s}.body`)}</p>
                  </li>
                ))}
              </ol>
              <p data-dive-caption className={`mt-8 text-lg dive:mt-0 dive:font-display dive:text-2xl dive:leading-tight md:dive:text-4xl ${CAPTION}`}>
                {t("outro")}
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-1 dive:mt-4">
              <Button href="/work/bio-astral" variant="ghost" className="dive:border-fg">
                {t("cta")} <span aria-hidden="true">→</span>
              </Button>
              <a href="#after-dive" className="hidden min-h-11 items-center font-mono text-sm underline underline-offset-4 dive:inline-flex">
                {t("skip")}
              </a>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- one small pre-built still */}
          <img src="/media/dive/still.webp" width={480} height={480} alt={t("alt")} loading="lazy" decoding="async" className="mx-auto w-full max-w-sm md:col-span-6 dive:hidden" />
        </div>
      </DiveScene>
      <span id="after-dive" className="block scroll-mt-24" />
    </>
  );
}
