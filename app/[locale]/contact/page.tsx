import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { BUDGETS, HONEYPOT_FIELD } from "@/lib/contact";
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/site";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { ExternalLink } from "@/components/ui/ExternalLink";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Contact" });
  return { title: t("title"), description: t("description"), alternates: alternatesFor("/contact", locale), ...openGraphFor({ path: "/contact", locale, title: t("title"), description: t("description") }) };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Build-time constant: reading it at module scope keeps the page static.
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Contact" });
  const tc = await getTranslations({ locale, namespace: "Common" });
  const links = [
    { href: LINKEDIN_URL, label: "LinkedIn" },
    { href: GITHUB_URL, label: "GitHub" },
  ];
  return (
    <main>
      <PageHeader title={t("title")} object="notifyx">
        <p>{t("intro")}</p>
      </PageHeader>
      <div className="grid gap-12 px-4 py-12 md:grid-cols-12 md:px-8 md:py-16">
        <div className="md:col-span-8">
          <ContactForm locale={locale} siteKey={SITE_KEY} linkedinUrl={LINKEDIN_URL} budgets={BUDGETS} honeypotField={HONEYPOT_FIELD} />
        </div>
        <aside className="md:col-span-4">
          <h2 className="mb-4 font-display text-xl font-bold">{t("elsewhere")}</h2>
          <ul className="grid gap-1 text-lg">
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center break-all underline underline-offset-4">
                {CONTACT_EMAIL}
              </a>
            </li>
            {links.map((l) => (
              <li key={l.href}>
                <ExternalLink href={l.href} newTabLabel={tc("newTab")} arrow>
                  {l.label}
                </ExternalLink>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}
