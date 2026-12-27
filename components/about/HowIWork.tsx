import { getTranslations } from "next-intl/server";

const KEYS = ["how1", "how2", "how3", "how4"] as const;

export async function HowIWork() {
  const t = await getTranslations("About");
  return (
    <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-4">
      {KEYS.map((k, i) => (
        <li key={k} className="flex flex-col gap-10 rounded-[2rem] bg-surface p-6 md:min-h-72 md:justify-between">
          <span aria-hidden="true" className="font-display text-6xl font-bold leading-none">{i + 1}</span>
          <p className="text-lg leading-relaxed">{t(k)}</p>
        </li>
      ))}
    </ol>
  );
}
