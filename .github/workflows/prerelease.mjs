const channels = new Set(["canary", "rc"]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parseVersions(raw) {
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed) || parsed.some((v) => typeof v !== "string")) {
    throw new Error("npm versions response must be a JSON array of strings");
  }
  return parsed;
}

export function nextPrerelease(base, channel, versions) {
  if (!/^\d+\.\d+\.\d+$/.test(base)) {
    throw new Error("base version must be plain semver");
  }
  if (!channels.has(channel)) {
    throw new Error("snapshot must be canary or rc");
  }

  const match = new RegExp(`^${escapeRegex(base)}-${channel}\\.([1-9][0-9]*)$`);
  let max = 0;
  for (const version of versions) {
    const found = match.exec(version);
    if (found) max = Math.max(max, Number(found[1]));
  }

  const floor = base === "2.0.0" && channel === "canary" ? 2 : 0;
  return `${base}-${channel}.${Math.max(max, floor) + 1}`;
}

async function main() {
  const [base, channel] = process.argv.slice(2);
  if (!base || !channel) {
    throw new Error("usage: prerelease.mjs <base-version> <canary|rc>");
  }

  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const versions = parseVersions(Buffer.concat(chunks).toString("utf8"));
  process.stdout.write(`${nextPrerelease(base, channel, versions)}\n`);
}

if (
  process.argv[1] &&
  import.meta.url === new URL(process.argv[1], "file:").href
) {
  main().catch((error) => {
    console.error(`::error::${error.message}`);
    process.exit(1);
  });
}
