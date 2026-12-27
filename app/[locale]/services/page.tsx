import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { getServices } from "@/lib/content";
import { Button } from "@/components/ui/Button";
import { ClayObject } from "@/components/motion/ClayObject";
import { PageHeader } from "@/components/ui/PageHeader";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Services" });
  return { title: t("title"), description: t("description"), alternates: alternatesFor("/services", locale), ...openGraphFor({ path: "/services", locale, title: t("title"), description: t("description") }) };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Services" });
  const services = getServices(locale);
  return (
    <main>
      <PageHeader title={t("title")}>
        <p>{t("intro")}</p>
      </PageHeader>
      <div className="grid gap-3 px-2 md:grid-cols-2 md:px-6">
        {services.map((s) => (
          <article key={s.slug} className="flex flex-col gap-5 rounded-[2.25rem] bg-surface p-6 md:min-h-[30rem] md:p-10">
            <ClayObject slug={s.caseSlug} className="w-36 md:w-48" />
            <h2 className="mt-auto font-display text-4xl font-bold leading-none tracking-[-0.04em] md:text-5xl">{s.text.title}</h2>
            <p className="max-w-prose text-lg leading-relaxed">{s.text.body}</p>
            <Link
              href={`/work/${s.caseSlug}`}
              aria-label={`${t("seeCase")}: ${s.text.title}`}
              className="inline-flex min-h-11 items-center self-start text-lg font-semibold underline decoration-2 underline-offset-4"
            >
              {t("seeCase")}
            </Link>
          </article>
        ))}
      </div>
      <div className="px-4 py-14 md:px-8 md:py-20">
        <Button href="/contact">{t("cta")}</Button>
      </div>
    </main>
  );
}
