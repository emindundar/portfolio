import type { Locale } from "@/i18n/routing";
import { getSkills } from "@/lib/content";

export function Skills({ locale }: { locale: Locale }) {
  return (
    <dl className="m-0">
      {getSkills(locale).map((s) => (
        <div key={s.title} className="grid gap-1 py-3 md:grid-cols-12 md:gap-6">
          <dt className="font-display text-xl font-bold md:col-span-3">{s.title}</dt>
          <dd className="m-0 text-lg md:col-span-9">{s.items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}
