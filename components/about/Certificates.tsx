import type { Locale } from "@/i18n/routing";
import { getTimeline, orgName } from "@/lib/content";

export function Certificates({ locale }: { locale: Locale }) {
  const certs = getTimeline(locale).filter((e) => e.kind === "cert");
  return (
    <ul className="m-0 list-none p-0 text-lg">
      {certs.map((c) => (
        <li key={c.text.title} className="py-2">
          {c.text.title} <span className="text-muted">— {orgName(c, locale)}</span>
        </li>
      ))}
    </ul>
  );
}
