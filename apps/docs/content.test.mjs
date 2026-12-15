import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";
import { previewUrl } from "../../examples/nextjs-preview-deployments/src/routing.ts";
import { frameworkSnippets } from "./lib/framework-snippets.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const meta = JSON.parse(read("./content/docs/meta.json"));
// Sidebar links, such as the migration guide, have no page of their own.
const pages = meta.pages.filter((page) => !page.includes("]("));
const docs = new Map(
  pages.map((slug) => [
    slug === "index" ? "/docs" : `/docs/${slug}`,
    read(`./content/docs/${slug}.mdx`),
  ]),
);

function jsonBlocks(text) {
  const blocks = text.matchAll(/^```json[^\n]*\n([\s\S]*?)^```/gm);
  return Array.from(blocks, ([, code]) => JSON.parse(code));
}

const jsonExamples = (route) => jsonBlocks(docs.get(route));

test("the docs section and its index share the Overview title", () => {
  // Geistdocs uses the section title for an Overview page’s tab and social cards.
  const title = docs.get("/docs").match(/^title: (.+)$/m)?.[1];
  assert.equal(title, "Overview");
  assert.equal(meta.title, title);
});

test("internal links point to pages in the sidebar", () => {
  for (const [page, text] of docs) {
    for (const [, link] of text.matchAll(/\]\((\/docs[^#)]*)/g)) {
      assert.ok(docs.has(link), `${page} links to ${link}`);
    }
  }
});

test("each framework snippet parses and registers the overview command", () => {
  for (const { code, label } of frameworkSnippets) {
    stripTypeScriptTypes(code);
    assert.match(code, /app\.command\("\/hello"/, label);
    assert.match(code, /deferInitialization: true/, label);
  }
});

test("the quickstart matches the starter command and request URLs", () => {
  const guide = docs.get("/docs/quickstart");
  const { features, settings } = JSON.parse(
    read("../../examples/nextjs/manifest.json"),
  );
  const [command] = features.slash_commands;
  assert.ok(guide.includes(`\`${command.command}\``));
  const urls = [
    command.url,
    settings.event_subscriptions.request_url,
    settings.interactivity.request_url,
  ];
  for (const url of urls) {
    const { origin, pathname } = new URL(url);
    assert.ok(guide.includes(`\`${origin}\``), origin);
    assert.ok(guide.includes(`\`${pathname}\``), pathname);
  }
});

test("local development hooks match the starter", () => {
  const starter = JSON.parse(read("../../examples/nextjs/.slack/hooks.json"));
  const [example] = jsonExamples("/docs/local-development");
  assert.deepEqual(example.hooks, starter.hooks);
});

test("the OAuth guide matches the example's routes", () => {
  const guide = docs.get("/docs/oauth");
  const example = read("../../examples/nextjs-oauth/src/bolt/app.ts");
  const paths = guide.match(/^ +(?:installPath|redirectUriPath): ".+",$/gm);
  assert.equal(paths.length, 2);
  for (const path of paths) assert.ok(example.includes(path.trim()), path);
  for (const [, code] of guide.matchAll(
    /^```typescript[^\n]*\n([\s\S]*?)^```/gm,
  )) {
    stripTypeScriptTypes(code);
  }
});

test("the preview example accepts the documented Global Config values", () => {
  process.env.VERCEL_PROJECT_NAME = "my-bot";
  process.env.VERCEL_URL = "my-bot-p0r0o0d0a-my-team.vercel.app";
  const [store, single, workspace] = jsonExamples("/docs/preview-deployments");
  const user = { teamId: "T123", userId: "U123" };
  const teammate = { teamId: "T123", userId: "U456" };
  assert.equal(previewUrl(store.slackPreviews, user), undefined);
  assert.equal(previewUrl(single, user)?.hostname, single.T123.users.U123);
  assert.equal(previewUrl(single, teammate), undefined);
  assert.equal(previewUrl(workspace, user)?.hostname, workspace.T123.default);
  assert.equal(previewUrl(workspace, teammate), undefined);
});

test("the package README shows the overview's Next.js route", () => {
  const readme = read("../../packages/slack-bolt/README.md");
  const [next] = frameworkSnippets;
  const example = `\`\`\`typescript\n// ${next.title}\n${next.code}\n\`\`\``;
  assert.ok(readme.includes(example));
});

test("the preview example README uses the documented Global Config values", () => {
  process.env.VERCEL_PROJECT_NAME = "my-bot";
  process.env.VERCEL_URL = "my-bot-p0r0o0d0a-my-team.vercel.app";
  const [, documented] = jsonExamples("/docs/preview-deployments");
  const [single, workspace] = jsonBlocks(
    read("../../examples/nextjs-preview-deployments/README.md"),
  );
  const { users } = workspace.T123;
  const route = (userId) => previewUrl(workspace, { teamId: "T123", userId });
  assert.deepEqual(single, documented);
  assert.equal(route("U123")?.hostname, users.U123);
  assert.equal(route("U456"), undefined);
  assert.equal(route("U789")?.hostname, workspace.T123.default);
});
