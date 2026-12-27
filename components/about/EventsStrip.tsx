import type { Locale } from "@/i18n/routing";
import { getEvents } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { imageFor } from "@/lib/media";

export function EventsStrip({ locale }: { locale: Locale }) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {getEvents(locale).map((ev) => {
        const img = imageFor(ev.photo);
        return (
          <figure key={ev.slug} className="m-0 flex flex-col gap-3">
            {img && (
              <div className="aspect-[4/5] overflow-hidden rounded-[2rem] bg-surface">
                {/* Empty alt: the figcaption right below carries the event title, date and place. */}
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-generated responsive set */}
                <img
                  src={img.src}
                  srcSet={img.srcSet}
                  sizes="(min-width: 768px) 30vw, 100vw"
                  alt=""
                  width={img.width}
                  height={img.height}
                  loading="lazy"
                  decoding="async"
                  className="block h-full w-full object-cover"
                />
              </div>
            )}
            <figcaption className="flex flex-col gap-1">
              <span className="font-display text-xl font-bold leading-tight">{ev.text.title}</span>
              <span className="text-muted">
                <time dateTime={ev.date}>{formatDate(ev.date, locale)}</time>, {ev.place}
              </span>
              {ev.text.caption && <span className="text-muted">{ev.text.caption}</span>}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
