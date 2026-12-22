import type { Locale } from "@/i18n/routing";
import { getSkills } from "@/lib/content";

export function Skills({ locale }: { locale: Locale }) {
  return (
    <dl className="m-0 border-t border-line">
      {getSkills(locale).map((s) => (
        <div key={s.title} data-reveal className="grid gap-2 border-b border-line py-4 md:grid-cols-12 md:gap-6">
          <dt className="font-mono text-sm text-muted md:col-span-3">{s.title}</dt>
          <dd className="m-0 md:col-span-9">{s.items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}
