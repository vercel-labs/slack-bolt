import type {
  ChangelogEntry,
  ChangelogSource,
} from "@vercel/geistdocs/changelog";
import { config } from "@/lib/geistdocs/config";

const releasesUrl =
  "https://api.github.com/repos/vercel-labs/slack-bolt/releases";
const tagPrefix = "@vercel/slack-bolt@";

type GitHubRelease = {
  body: string | null;
  draft: boolean;
  id: number;
  published_at: string | null;
  tag_name: string;
};

const readEntries = async (): Promise<ChangelogEntry[]> => {
  "use cache";

  const entries: ChangelogEntry[] = [];

  for (let page = 1; ; page += 1) {
    const url = new URL(releasesUrl);
    url.searchParams.set("page", String(page));
    url.searchParams.set("per_page", "100");

    const token = process.env.GITHUB_TOKEN;
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      throw new Error(`GitHub releases request failed: ${response.status}`);
    }

    const releases = (await response.json()) as GitHubRelease[];
    if (!Array.isArray(releases)) {
      throw new Error("Invalid GitHub releases response.");
    }

    for (const release of releases) {
      if (release.draft) continue;

      const version = release.tag_name.startsWith(tagPrefix)
        ? release.tag_name.slice(tagPrefix.length)
        : release.tag_name;

      entries.push({
        id: String(release.id),
        version,
        body: release.body ?? "",
        ...(release.published_at
          ? { publishedAt: release.published_at }
          : {}),
      });
    }

    if (releases.length < 100) break;
  }

  return entries;
};

const source: ChangelogSource = {
  getEntries: () => readEntries(),
};

export const changelogOptions = {
  config,
  source,
  path: "/changelog",
  markdownPath: "/changelog.md",
  pageSize: 10,
  title: "Changelog",
  description: "The latest releases, improvements, and fixes.",
};
