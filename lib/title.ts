/** Project titles read "Name — what it is". */
export function splitTitle(title: string): { name: string; tagline: string } {
  const [name = title, ...rest] = title.split(" — ");
  return { name, tagline: rest.join(" — ") };
}

/** Font size for a one-line page title: long names get smaller so that they stay on one line at any width. */
export function titleSize(text: string): string {
  return `min(${Math.min(17, 165 / Math.max(1, [...text].length)).toFixed(1)}vw, 12rem)`;
}
