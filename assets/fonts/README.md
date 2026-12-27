# Fonts

All fonts are under the SIL Open Font License 1.1; the licence texts are next to the files (`*-OFL.txt`).

| File | Use | Source (github.com/google/fonts) |
|---|---|---|
| `public/fonts/Gabarito-Variable.woff2` | headings, buttons (`font-display`) | `ofl/gabarito`, wght 500-800 |
| `public/fonts/Figtree-Variable.woff2` | body text (`font-sans`) | `ofl/figtree`, wght 300-900 |
| `assets/fonts/Gabarito-Bold.ttf`, `Figtree-SemiBold.ttf` | OG images (`lib/og/fonts.ts`; `next/og` accepts only ttf/otf/woff), not served | static cuts of the same originals |

Subsets (Latin-1 + Turkish), made by `scripts/fonts/build.py`.
