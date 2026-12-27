export const OG_SIZE = { width: 1200, height: 630 } as const;
// Light-theme values from app/globals.css; lib/og/template.test.tsx keeps them in step (image pixels, not UI classes).
export const OG_BG = "#d7eaf6";
export const OG_FG = "#4d0d29";
const MAX_CHARS = 120;

export function fitTitle(title: string): { fontSize: number; text: string } {
  let text = title.trim();
  if (text.length > MAX_CHARS) {
    const cut = text.slice(0, MAX_CHARS);
    // Prefer the last word boundary, unless there is none or it would throw away more than half of the limit.
    const space = cut.lastIndexOf(" ");
    text = `${(space >= MAX_CHARS / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
  }
  const n = text.length;
  return { fontSize: n <= 24 ? 112 : n <= 48 ? 88 : n <= 80 ? 68 : 56, text };
}

/** `name` is the large word (project or person), `title` the line under it, `object` the clay object as a data URL. */
export function OgTemplate({ object, eyebrow, name, title, footer }: { object: string; eyebrow: string; name: string; title: string; footer: string }) {
  const fit = fitTitle(title);
  const nameSize = Math.min(150, Math.floor(1240 / Math.max(6, [...name].length)));
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: OG_BG, color: OG_FG, padding: 64 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 660 }}>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Gabarito", fontWeight: 700 }}>
          <div style={{ display: "flex", fontSize: nameSize, lineHeight: 1, letterSpacing: "-0.05em" }}>{name}</div>
          <div style={{ display: "flex", fontSize: Math.min(54, fit.fontSize), lineHeight: 1.1, marginTop: 28 }}>{fit.text}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Figtree", fontWeight: 600, fontSize: 28, lineHeight: 1.4 }}>
          <div style={{ display: "flex" }}>{eyebrow}</div>
          <div style={{ display: "flex" }}>{footer}</div>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- pixels of a generated image */}
      <img src={object} width={440} height={440} style={{ position: "absolute", right: 36, top: 95 }} />
    </div>
  );
}
