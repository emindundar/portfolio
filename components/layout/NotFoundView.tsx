import { useTranslations } from "next-intl";
import { ClayObject } from "@/components/motion/ClayObject";
import { Button } from "@/components/ui/Button";

/** The localized 404 body, inside SiteFrame: app/[locale]/not-found.tsx and the localized global 404. */
export function NotFoundView() {
  const t = useTranslations("NotFound");
  return (
    <main className="relative min-h-[80svh] px-4 py-10 md:px-8 md:py-16">
      <ClayObject slug="geotrack" drift={1} eager className="w-52 md:absolute! md:right-[8%] md:top-16 md:w-[min(34vw,34rem)]" />
      <h1 className="mt-6 max-w-[9ch] font-display text-6xl font-bold leading-[0.95] tracking-[-0.05em] md:mt-24 md:text-8xl">{t("title")}</h1>
      <p className="mt-4 max-w-xl text-lg">{t("body")}</p>
      <div className="mt-8">
        <Button href="/" variant="ghost">
          {t("backHome")}
        </Button>
      </div>
    </main>
  );
}
