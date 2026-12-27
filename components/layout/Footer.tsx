import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { GITHUB_URL, LINKEDIN_URL } from "@/lib/site";
import { ExternalLink } from "@/components/ui/ExternalLink";

// Computed once at module load: a build-time constant is correct for a statically built site.
const YEAR = new Date().getFullYear();

const linkClass = "inline-flex min-h-11 items-center hover:text-fg";

export async function Footer() {
  const t = await getTranslations("Footer");
  const tn = await getTranslations("Nav");
  const tc = await getTranslations("Common");
  const externals = [
    { href: GITHUB_URL, label: "GitHub" },
    { href: LINKEDIN_URL, label: "LinkedIn" },
  ];
  return (
    <footer className="flex flex-col gap-2 px-4 pb-6 pt-12 md:px-8 text-muted md:flex-row md:items-center md:justify-between">
      <p>
        © {YEAR} {t("rights")}
      </p>
      <nav aria-label={t("nav")} className="flex flex-wrap gap-x-6">
        <Link href="/colophon" className={linkClass}>{tn("colophon")}</Link>
        {externals.map((e) => (
          <ExternalLink key={e.href} href={e.href} newTabLabel={tc("newTab")} unstyled className={linkClass}>
            {e.label}
          </ExternalLink>
        ))}
      </nav>
    </footer>
  );
}
