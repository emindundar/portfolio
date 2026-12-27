import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Terminal } from "@/components/terminal/Terminal";
import { LangToggle } from "./LangToggle";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

export async function Nav() {
  const t = await getTranslations("Nav");
  const locale = await getLocale();
  const items = [
    { href: "/", label: t("home"), hideOnMobile: true },
    { href: "/work", label: t("work") },
    { href: "/about", label: t("about") },
    { href: "/services", label: t("services") },
    { href: "/contact", label: t("contact") },
  ];
  return (
    // Anchored during view transitions (see app/globals.css): the header never cross-fades or moves.
    <header
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-2 z-40 mx-2 mt-2 flex flex-wrap items-center justify-between gap-x-4 rounded-[1.75rem] bg-surface px-4 py-1 md:top-3 md:mx-6 md:mt-3 md:rounded-full md:px-6 md:py-1.5"
    >
      <Link href="/" className="inline-flex min-h-11 items-center font-display text-xl font-bold tracking-[-0.03em]">
        Emin Dündar
      </Link>
      {/* Below md the nav scrolls horizontally, and overflow-x-auto also clips vertically. `py-1` extends the clip box
          by the 4px the focus ring needs (2px outline + 2px offset); `-my-1` keeps the header height unchanged. */}
      <nav
        aria-label={t("primary")}
        className="order-last -mx-4 -my-1 flex w-[calc(100%+2rem)] gap-4 overflow-x-auto md:gap-6 px-4 py-1 md:order-none md:mx-0 md:my-0 md:w-auto md:overflow-visible md:px-0 md:py-0"
      >
        <NavLinks items={items} />
      </nav>
      <div className="flex items-center gap-3 sm:gap-4">
        <LangToggle />
        <ThemeToggle />
        <Terminal key={locale} locale={locale} />
      </div>
    </header>
  );
}
