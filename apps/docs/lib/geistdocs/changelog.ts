import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  type ChangelogEntry,
  type ChangelogSource,
  createChangesetsChangelogSource,
} from "@vercel/geistdocs/changelog";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { config } from "@/lib/geistdocs/config";

const releasesUrl =
  "https://api.github.com/repos/vercel-labs/slack-bolt/releases";
const tagPrefix = "@vercel/slack-bolt@";

type GitHubRelease = {
  body: string | null;
  draft: boolean;
  id: number;
  prerelease: boolean;
  published_at: string | null;
  tag_name: string;
};

const readPackageChangelog = async () => {
  "use cache";

  return await readFile(
    path.join(process.cwd(), "../../packages/slack-bolt/CHANGELOG.md"),
    "utf8",
  );
};

const packageChangelog = createChangesetsChangelogSource({
  read: readPackageChangelog,
});

const fetchReleases = async (): Promise<ChangelogEntry[]> => {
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
      if (release.draft || release.prerelease) continue;

      const version = release.tag_name.startsWith(tagPrefix)
        ? release.tag_name.slice(tagPrefix.length)
        : release.tag_name;

      entries.push({
        id: String(release.id),
        version,
        body: release.body ?? "",
        ...(release.published_at ? { publishedAt: release.published_at } : {}),
      });
    }

    if (releases.length < 100) break;
  }

  return entries;
};

const readEntries = async (lang: string): Promise<ChangelogEntry[]> => {
  "use cache";

  try {
    return await fetchReleases();
  } catch (error) {
    // After deployment, a failed refresh keeps serving the last good entries.
    if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;

    // Don't fail the build when GitHub is unavailable or rate limited. The
    // package changelog has the release notes without dates, and the next
    // revalidation replaces it with the GitHub releases.
    console.warn("Building the changelog from CHANGELOG.md.", error);
    return packageChangelog.getEntries({ lang });
  }
};

const source: ChangelogSource = {
  getEntries: async ({ lang }) => {
    const entries = await readEntries(lang);
    // GitHub tags can be unflagged, and CHANGELOG.md has no prerelease flag.
    return entries.filter(({ version }) =>
      /^v?\d+\.\d+\.\d+$/.test(version ?? ""),
    );
  },
};

export const changelogOptions = {
  config,
  source,
  path: "/changelog",
  markdownPath: "/changelog.md",
  pageSize: 10,
  title: "Changelog",
  description:
    "Review new features, fixes, and breaking changes in @vercel/slack-bolt.",
};
