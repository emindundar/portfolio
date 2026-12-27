import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getProjects, getSkills } from "@/lib/content";
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/site";
import type { TerminalData } from "@/lib/terminal";

const bare = (url: string) => url.replace(/^https:\/\/(www\.)?/, "");

/** Static JSON the terminal fetches when it is first opened, so no page carries it in its HTML. */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: param } = await params;
  const locale = hasLocale(routing.locales, param) ? param : routing.defaultLocale;
  const t = await getTranslations({ locale });
  const data: TerminalData = {
    projects: getProjects(locale).map(({ slug, title, year, facets, stack }) => ({ slug, title, year, facets, stack })),
    whoami: [`Emin Dündar, ${t("Hero.location")}`, t("Hero.headline"), t("AboutTeaser.body"), t("Cta.availability")],
    skills: getSkills(locale),
    channels: [
      { label: t("Contact.email"), text: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      { label: "LinkedIn", text: bare(LINKEDIN_URL), href: LINKEDIN_URL },
      { label: "GitHub", text: bare(GITHUB_URL), href: GITHUB_URL },
    ],
  };
  return Response.json(data);
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
