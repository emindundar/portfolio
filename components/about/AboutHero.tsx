import { imageFor } from "@/lib/media";
import { titleSize } from "@/lib/title";

/** Text-first hero. The portrait appears automatically once `/media/about/portrait` exists in the media manifest. */
export function AboutHero({ title, intro, portraitAlt }: { title: string; intro: string; portraitAlt: string }) {
  const portrait = imageFor("/media/about/portrait");
  return (
    <header className="grid gap-8 px-4 pb-10 pt-10 md:grid-cols-12 md:gap-6 md:px-8 md:pb-14 md:pt-16">
      <div className={portrait ? "md:col-span-8" : "md:col-span-12"}>
        <h1 style={{ fontSize: titleSize(title) }} className="font-display font-bold leading-[0.95] tracking-[-0.05em]">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed md:text-xl">{intro}</p>
      </div>
      {portrait && (
        <div className="md:col-span-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-generated responsive set */}
          <img
            src={portrait.src}
            srcSet={portrait.srcSet}
            sizes="(min-width: 768px) 30vw, 100vw"
            alt={portraitAlt}
            width={portrait.width}
            height={portrait.height}
            decoding="async"
            className="block h-auto w-full rounded-[2.25rem]"
          />
        </div>
      )}
    </header>
  );
}
