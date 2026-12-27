import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getNow } from "@/lib/content/site";
import { formatDate } from "@/lib/format";
import { getNowStats } from "@/lib/now";
import { ExternalLink } from "@/components/ui/ExternalLink";

export async function NowPanel({ locale }: { locale: Locale }) {
  const t = await getTranslations("Now");
  const tc = await getTranslations("Common");
  const now = getNow(locale);
  const stats = await getNowStats();
  return (
    <section aria-labelledby="now-heading" data-now className="mx-4 rounded-[2rem] bg-surface px-6 py-6 md:mx-8 md:px-8">
      <div className="grid gap-4 md:grid-cols-12">
        <h2 id="now-heading" className="font-display text-lg font-bold md:col-span-2">
          {t("heading")}
        </h2>
        <div className="md:col-span-6">
          <p className="text-lg">{now.text}</p>
          <p className="mt-1 text-sm text-muted">
            {t("updated")} <time dateTime={now.updated}>{formatDate(now.updated, locale)}</time>
          </p>
        </div>
        {stats && (
          <div data-now-live className="md:col-span-4">
            <p>
              <span className="text-muted">{t("lastPush")}: </span>
              <ExternalLink href={stats.repo.url} newTabLabel={tc("newTab")} className="md:min-h-0">
                {stats.repo.name}
              </ExternalLink>
              <span className="text-muted"> · </span>
              <time dateTime={stats.pushedAt}>{formatDate(stats.pushedAt, locale)}</time>
            </p>
            {stats.commits30d !== null && <p className="text-muted">{t("commits", { count: stats.commits30d })}</p>}
            <p className="mt-1 text-sm text-muted">{t("source")}</p>
          </div>
        )}
      </div>
    </section>
  );
}
