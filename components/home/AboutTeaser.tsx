import { getTranslations } from "next-intl/server";
import { imageFor } from "@/lib/media";
import { SectionTitle } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";

export async function AboutTeaser() {
  const t = await getTranslations("AboutTeaser");
  const photo = imageFor("/media/events/devfest-izmir-24");
  return (
    <section className="grid items-center gap-8 px-4 pb-24 md:grid-cols-2 md:gap-12 md:px-8 md:pb-36">
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- pre-generated responsive set
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 768px) 50vw, 100vw"
          alt={t("photoAlt")}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
          className="block aspect-[4/3] w-full rounded-[2.25rem] object-cover"
        />
      )}
      <div className="flex flex-col">
        <SectionTitle>{t("heading")}</SectionTitle>
        <p className="max-w-prose text-lg leading-relaxed md:text-xl">{t("body")}</p>
        <Button href="/about" className="mt-8 self-start">{t("more")}</Button>
      </div>
    </section>
  );
}
