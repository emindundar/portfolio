import { getTranslations } from "next-intl/server";
import { ClayObject } from "@/components/motion/ClayObject";
import { Button } from "@/components/ui/Button";

export async function ContactCta() {
  const t = await getTranslations("Cta");
  return (
    <section className="px-4 pt-10 md:px-8">
      <div data-ink className="relative rounded-[2.25rem] px-6 pb-8 pt-24 md:rounded-[3rem] md:px-14 md:py-20">
        <ClayObject slug="notifyx" drift={3} className="absolute! -top-16 right-2 w-40 md:-top-24 md:right-10 md:w-80" />
        <h2 className="max-w-[16ch] font-display text-[clamp(2.5rem,6.4vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.045em]">{t("heading")}</h2>
        <p className="mt-6 text-lg md:text-xl">{t("availability")}.</p>
        <Button href="/contact" className="mt-8">{t("button")}</Button>
      </div>
    </section>
  );
}
