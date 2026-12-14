import { readFileSync } from "node:fs";

export function parseVersions(raw) {
  const versions = JSON.parse(raw);
  if (!Array.isArray(versions) || versions.some((v) => typeof v !== "string")) {
    throw new Error("npm versions response must be a JSON array of strings");
  }
  return versions;
}

export function nextPrerelease(base, channel, versions) {
  if (!/^\d+\.\d+\.\d+$/.test(base)) {
    throw new Error("base version must be plain semver");
  }
  if (channel !== "canary" && channel !== "rc") {
    throw new Error("snapshot must be canary or rc");
  }

  const prefix = `${base}-${channel}.`;
  // Start numbered v2 canaries at .3. Ignore legacy timestamp.hash suffixes.
  let next = prefix === "2.0.0-canary." ? 3 : 1;
  for (const version of versions) {
    if (!version.startsWith(prefix)) continue;
    const suffix = version.slice(prefix.length);
    if (/^[1-9]\d*$/.test(suffix)) next = Math.max(next, Number(suffix) + 1);
  }
  return `${prefix}${next}`;
}

if (import.meta.main) {
  const [base, channel] = process.argv.slice(2);
  console.log(
    nextPrerelease(base, channel, parseVersions(readFileSync(0, "utf8"))),
  );
}
