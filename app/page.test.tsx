import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { experiences } from "./content";
import Home from "./page";
import { projects } from "./projects";

vi.mock("./github", () => ({
  getRepo: async (name: string) => ({ name, stars: 1, forks: 5, release: "v1.3.0" }),
}));

describe("Home page", () => {
  beforeEach(async () => {
    render(await Home());
  });

  it("renders the hero heading and role", () => {
    expect(screen.getByRole("heading", { level: 1, name: "Tiago Eira" })).toBeInTheDocument();
    expect(screen.getByText("Senior Software Developer & Tech Lead")).toBeInTheDocument();
  });

  it("renders every section, in order", () => {
    const ids = [...document.querySelectorAll("section[id]")].map((section) => section.id);
    expect(ids).toEqual(["top", "about", "experience", "projects", "contact"]);
  });

  it("has in-page links that point to existing sections", () => {
    const hashLinks = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href") ?? "")
      .filter((href) => href.startsWith("#"));
    expect(hashLinks.length).toBeGreaterThan(0);
    for (const href of hashLinks) {
      expect(document.getElementById(href.slice(1)), href).not.toBeNull();
    }
  });

  it("renders one article per experience, in order", () => {
    const section = document.getElementById("experience") as HTMLElement;
    const articles = within(section).getAllByRole("article");
    expect(articles).toHaveLength(experiences.length);
    articles.forEach((article, i) => {
      const exp = experiences[i];
      expect(within(article).getByRole("heading", { level: 3 })).toHaveTextContent(exp.company);
      expect(within(article).getByText(exp.period)).toBeInTheDocument();
      expect(within(article).getByRole("list", { name: "Technologies" }).children).toHaveLength(
        exp.technologies.length,
      );
      for (const tech of exp.technologies) {
        expect(within(article).getByText(tech)).toBeInTheDocument();
      }
    });
  });

  it("starts the big year at the current one while a role is ongoing", () => {
    const year = document.querySelector("#experience [data-slot=number-ticker] .sr-only");
    const { period } = experiences[0];
    const expected = period.endsWith("Present") ? new Date().getFullYear() : period.slice(0, 4);
    expect(year).toHaveTextContent(String(expected));
  });

  it("renders company logos with alt text", () => {
    for (const exp of experiences.filter((e) => e.logo)) {
      // Some have a second one for the dark theme. CSS shows one at a time.
      const sources = screen
        .getAllByAltText(`${exp.company} logo`)
        .map((image) => image.getAttribute("src"));
      const other = exp.logoOnDark !== "white" && exp.logoOnDark;
      expect(sources).toEqual(other ? [exp.logo, other] : [exp.logo]);
    }
  });

  it("links to every project, with Eira first", () => {
    const section = document.getElementById("projects") as HTMLElement;
    const titles = within(section).getAllByRole("heading", { level: 3 });
    const links = titles.map((title) => within(title).getByRole("link"));
    expect(links.map((link) => link.getAttribute("href"))).toEqual(projects.map((p) => p.href));
    expect(links[0]).toHaveAccessibleName("Eira");
  });

  it("links to places to start in the featured project", () => {
    for (const { label, href } of projects[0].featured?.links ?? []) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
  });

  it("shows the repository's details on Cobalt's card only", () => {
    const section = document.getElementById("projects") as HTMLElement;
    for (const card of within(section).getAllByRole("article")) {
      const isCobalt = within(card).queryByRole("link", { name: "Cobalt" }) !== null;
      for (const text of ["sbsmnt/bluebox-cobalt-mod", "1 star", "5 forks", "v1.3.0"]) {
        expect(card.textContent?.includes(text), text).toBe(isCobalt);
      }
    }
  });

  it("links to email and GitHub", () => {
    expect(screen.getByRole("link", { name: "Let's talk" })).toHaveAttribute(
      "href",
      "mailto:tiago.eira@gmail.com",
    );
    const github = screen.getByRole("link", { name: "Tiago Eira on GitHub" });
    expect(github).toHaveAttribute("href", "https://github.com/sbsmnt");
    expect(github).toHaveAttribute("target", "_blank");
    expect(github).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
  });

  it("shows the current year in the footer", () => {
    expect(screen.getByText(`© ${new Date().getFullYear()} Tiago Eira`)).toBeInTheDocument();
  });
});
