import { ClayObject } from "@/components/motion/ClayObject";
import { titleSize } from "@/lib/title";

/** Large one-line title with the intro below it and, optionally, a clay object beside it. */
export function PageHeader({ title, object, children }: { title: string; object?: string; children?: React.ReactNode }) {
  return (
    <header className="relative px-4 pb-10 pt-10 md:px-8 md:pb-14 md:pt-16">
      <h1 style={{ fontSize: titleSize(title) }} className="font-display font-bold leading-[0.95] tracking-[-0.05em]">
        {title}
      </h1>
      <div className="mt-6 flex items-end justify-between gap-6 md:mt-8">
        <div className="max-w-2xl text-lg leading-relaxed md:text-xl">{children}</div>
        {object && <ClayObject slug={object} drift={2} className="-mt-24 hidden w-56 shrink-0 md:block lg:-mt-40 lg:w-80" />}
      </div>
    </header>
  );
}

export function SectionTitle({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-8 font-display text-4xl font-bold leading-none tracking-[-0.04em] md:mb-12 md:text-6xl">
      {children}
    </h2>
  );
}
