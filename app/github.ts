export type Repo = {
  /** As GitHub writes it, "owner/name". */
  name: string;
  /** Missing, like the rest, when GitHub couldn't be reached. */
  stars?: number;
  forks?: number;
  license?: string;
  /** The tag of the latest release. */
  release?: string;
};

/**
 * A repository's public details. The site is static, so this runs when it's built and the numbers
 * are as old as the last deploy. If GitHub can't be reached the build carries on without them.
 */
export async function getRepo(name: string): Promise<Repo> {
  const read = async (path: string) => {
    const response = await fetch(`https://api.github.com/repos/${name}${path}`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    return response.json();
  };

  try {
    const [repo, release] = await Promise.all([
      read(""),
      // A repository without releases answers 404.
      read("/releases/latest").catch(() => undefined),
    ]);
    return {
      name,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      license: repo.license?.spdx_id,
      release: release?.tag_name,
    };
  } catch (error) {
    console.warn(`No details for ${name}, so its card only has the name.`, error);
    return { name };
  }
}
