import { expect, it } from "vitest";
import { splitTitle, titleSize } from "./title";

it("splits the name from the tagline, and copes without one", () => {
  expect(splitTitle("Kipgöz — BEP Takibi")).toEqual({ name: "Kipgöz", tagline: "BEP Takibi" });
  expect(splitTitle("A — b — c")).toEqual({ name: "A", tagline: "b — c" });
  expect(splitTitle("Plain")).toEqual({ name: "Plain", tagline: "" });
});

it("shrinks long titles so they stay on one line", () => {
  const vw = (s: string) => Number(titleSize(s).match(/min\(([\d.]+)vw/)![1]);
  expect(vw("Work")).toBe(17);
  // Gabarito Bold with tight tracking is about 0.52em per letter.
  for (const name of ["Cursor Notion MCP", "Karaoke Sync", "Hakkımda"]) expect(vw(name) * 0.52 * name.length).toBeLessThan(92);
});
