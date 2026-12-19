import { afterEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "./github";

const details = { stargazers_count: 3, forks_count: 1, license: { spdx_id: "MIT" } };

describe("getRepo", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("reads the details and the latest release", async () => {
    vi.stubGlobal("fetch", async (url: string) =>
      Response.json(url.endsWith("/releases/latest") ? { tag_name: "v2.0.0" } : details),
    );
    expect(await getRepo("me/thing")).toEqual({
      name: "me/thing",
      stars: 3,
      forks: 1,
      license: "MIT",
      release: "v2.0.0",
    });
  });

  it("does without a release when there isn't one", async () => {
    vi.stubGlobal("fetch", async (url: string) =>
      url.endsWith("/releases/latest")
        ? Response.json({}, { status: 404 })
        : Response.json(details),
    );
    expect(await getRepo("me/thing")).toMatchObject({ stars: 3, release: undefined });
  });

  it("keeps the name when GitHub can't be reached", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", async () => Response.json({}, { status: 403 }));
    expect(await getRepo("me/thing")).toEqual({ name: "me/thing" });
  });
});
