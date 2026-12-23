import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TypoCover } from "./TypoCover";

describe("TypoCover", () => {
  it("shows slug, year, facet labels and a captioned figure", () => {
    const { container } = render(<TypoCover slug="my-slug" year={2026} facetLabels={["AI", "Web"]} title="T" />);
    expect(screen.getByText("my-slug")).toBeTruthy();
    expect(screen.getByText("2026")).toBeTruthy();
    expect(screen.getByText("AI")).toBeTruthy();
    expect(screen.getByText("Web")).toBeTruthy();
    expect(screen.getByRole("figure")).toBeTruthy();
    expect(container.querySelector("figcaption")?.textContent).toContain("T");
    expect(container.querySelector("[data-typo-cover]")).not.toBeNull();
  });
  it("compact variant shows only the project name and year (no slug, tagline or facet labels)", () => {
    const { container } = render(<TypoCover variant="compact" slug="my-slug" year={2026} facetLabels={["AI", "Web"]} title="Name — Long Title" />);
    expect(screen.getByText("Name")).toBeTruthy();
    expect(screen.queryByText("my-slug")).toBeNull();
    expect(screen.getByText("2026")).toBeTruthy();
    expect(screen.queryByText(/Long Title/)).toBeNull();
    expect(screen.queryByText("AI")).toBeNull();
    expect(container.querySelector("ul")).toBeNull();
    expect(container.querySelector('[data-typo-cover][data-variant="compact"]')).not.toBeNull();
  });
});
