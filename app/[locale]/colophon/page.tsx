import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { REPO_URL } from "@/lib/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { ExternalLink } from "@/components/ui/ExternalLink";

type Props = { params: Promise<{ locale: string }> };

const STACK = [
  "Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "next-intl", "Velite", "GSAP",
  "Lenis", "Vitest", "Playwright", "Lighthouse CI", "Vercel",
];
const PARAGRAPHS = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"] as const;
const PROCESS = ["process1", "process2", "process3", "process4"] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Colophon" });
  return { title: t("title"), description: t("description"), alternates: alternatesFor("/colophon", locale), ...openGraphFor({ path: "/colophon", locale, title: t("title"), description: t("description") }) };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function ColophonPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Colophon" });
  const tc = await getTranslations({ locale, namespace: "Common" });
  return (
    <main>
      <PageHeader title={t("title")} />
      <div className="px-4 py-12 md:px-8 md:py-16">
      <div className="flex max-w-[68ch] flex-col gap-4 text-lg leading-relaxed">
        {PARAGRAPHS.map((k) => (
          <p key={k}>{t(k)}</p>
        ))}
      </div>
      <div className="mt-14 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="font-display text-2xl font-bold">{t("stackHeading")}</h2>
          <ul className="mt-4 list-none p-0 text-lg">
            {STACK.map((s) => (
              <li key={s} className="py-1">{s}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">{t("processHeading")}</h2>
          <ol className="mt-4 list-none p-0 text-lg">
            {PROCESS.map((k, i) => (
              <li key={k} className="flex gap-3 py-1">
                <span className="text-muted">{i + 1}</span>
                {t(k)}
              </li>
            ))}
          </ol>
        </section>
      </div>
      <p className="mt-10">
        <ExternalLink href={REPO_URL} newTabLabel={tc("newTab")} className="text-lg text-accent">
          {t("repo")}
        </ExternalLink>
      </p>
      </div>
    </main>
  );
}
