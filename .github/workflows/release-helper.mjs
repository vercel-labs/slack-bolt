const channels = new Set(["canary", "rc", "stable"]);
const prereleaseSuffix = /^[1-9][0-9]*$/;

function output({
  channel = "",
  snapshot = "",
  versionPr = true,
  publish = false,
} = {}) {
  return {
    channel,
    snapshot,
    "version-pr": versionPr,
    publish,
  };
}

function explicitFalse(value) {
  return value === false || value === "false";
}

export function mergedVersionPr(pulls, sha, repo) {
  return pulls.some(
    (p) =>
      p.merged_at &&
      p.merge_commit_sha === sha &&
      p.base?.ref === "main" &&
      p.head?.repo?.full_name === repo &&
      p.head?.ref === "changeset-release/main",
  );
}

export function releaseTag(channel, version) {
  if (channel === "stable" && /^[0-9]+\.[0-9]+\.[0-9]+$/.test(version))
    return "latest";

  const prerelease = /^([0-9]+\.[0-9]+\.[0-9]+)-(canary|rc)\.([0-9]+)$/.exec(
    version,
  );
  if (
    prerelease &&
    prerelease[2] === channel &&
    prereleaseSuffix.test(prerelease[3])
  )
    return channel;

  throw new Error(`Unexpected ${channel} version: ${version}`);
}

export function plan(i) {
  if (i.event === "push") return output();

  if (!channels.has(i.channel))
    throw new Error("channel must be canary, rc, or stable");

  const typedFalse = explicitFalse(i.dryRun);
  const rawFalse = explicitFalse(i.rawDryRun);
  const publishRequested = typedFalse && rawFalse;
  if ((typedFalse || rawFalse) && !publishRequested)
    throw new Error(
      "publish requires dryRun=false in typed and raw workflow_dispatch inputs",
    );

  if (publishRequested) {
    if (i.ref !== "refs/heads/main")
      throw new Error("publishes must run on main");
    if (!i.releaseOwner)
      throw new Error(
        "RELEASE_OWNER repository variable is required to publish",
      );
    if (i.actor !== i.releaseOwner || i.triggeringActor !== i.releaseOwner)
      throw new Error(
        "publishes require actor and triggering_actor to match RELEASE_OWNER",
      );
    if (i.channel === "stable" && !i.merged)
      throw new Error(
        "stable publish requires the dispatch SHA to be the merged Changesets version PR",
      );
  }

  return output({
    channel: i.channel,
    snapshot: i.channel === "stable" && i.merged ? "" : i.channel,
    versionPr: false,
    publish: publishRequested,
  });
}

async function main() {
  if (process.argv[2] === "merged-version-pr") {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    console.log(
      mergedVersionPr(
        JSON.parse(Buffer.concat(chunks)),
        process.env.GITHUB_SHA,
        process.env.GITHUB_REPOSITORY,
      ),
    );
    return;
  }

  if (process.argv[2] === "tag") {
    console.log(releaseTag(process.env.CHANNEL, process.env.VERSION));
    return;
  }

  if (process.argv[2] !== "plan")
    throw new Error("usage: release-helper.mjs <merged-version-pr|plan|tag>");
  const result = plan({
    event: process.env.GITHUB_EVENT_NAME,
    ref: process.env.GITHUB_REF,
    channel: process.env.CHANNEL || "",
    dryRun: process.env.DRY_RUN,
    rawDryRun: process.env.RAW_DRY_RUN,
    actor: process.env.GITHUB_ACTOR || "",
    triggeringActor: process.env.TRIGGERING_ACTOR || "",
    releaseOwner: process.env.RELEASE_OWNER || "",
    merged: process.env.MERGED_VERSION_PR === "true",
  });
  process.stdout.write(
    Object.entries(result)
      .map(([k, v]) => `${k}=${v}\n`)
      .join(""),
  );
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
