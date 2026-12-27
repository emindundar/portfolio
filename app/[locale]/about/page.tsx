import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { SectionTitle } from "@/components/ui/PageHeader";
import { DownloadButton } from "@/components/ui/Button";
import { AboutHero } from "@/components/about/AboutHero";
import { Skills } from "@/components/about/Skills";
import { Timeline } from "@/components/about/Timeline";
import { HowIWork } from "@/components/about/HowIWork";
import { EventsStrip } from "@/components/about/EventsStrip";
import { Certificates } from "@/components/about/Certificates";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "About" });
  return { title: t("title"), description: t("description"), alternates: alternatesFor("/about", locale), ...openGraphFor({ path: "/about", locale, title: t("title"), description: t("description") }) };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "About" });
  return (
    <main>
      <AboutHero title={t("title")} intro={t("intro")} portraitAlt={t("title")} />
      <section className="px-4 py-12 md:px-8 md:py-16">
        <SectionTitle>{t("timelineHeading")}</SectionTitle>
        <Timeline locale={locale} present={t("present")} />
      </section>
      <section className="px-4 py-12 md:px-8 md:py-16">
        <SectionTitle>{t("skillsHeading")}</SectionTitle>
        <Skills locale={locale} />
      </section>
      <section className="px-4 py-12 md:px-8 md:py-16">
        <SectionTitle>{t("howHeading")}</SectionTitle>
        <HowIWork />
      </section>
      <section className="px-4 py-12 md:px-8 md:py-16">
        <SectionTitle>{t("eventsHeading")}</SectionTitle>
        <EventsStrip locale={locale} />
      </section>
      <section className="px-4 py-12 md:px-8 md:py-16">
        <SectionTitle>{t("certsHeading")}</SectionTitle>
        <Certificates locale={locale} />
      </section>
      <section className="px-4 py-12 md:px-8 md:py-16">
        <SectionTitle>{t("cvHeading")}</SectionTitle>
        <div className="flex flex-wrap gap-4">
          <DownloadButton href="/cv/Emin_Dundar_CV_en.pdf">{t("cvDownloadEn")}</DownloadButton>
          <DownloadButton href="/cv/Emin_Dundar_CV_tr.pdf">{t("cvDownloadTr")}</DownloadButton>
        </div>
      </section>
    </main>
  );
}
