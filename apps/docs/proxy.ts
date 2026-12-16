import { createProxy } from "@vercel/geistdocs/proxy";
import { config as geistdocsConfig } from "@/lib/geistdocs/config";
import { trackMdRequest } from "@/lib/geistdocs/md-tracking";

const proxy = createProxy({
  config: geistdocsConfig,
  trackMarkdownRequest: trackMdRequest,
  // Disabled until https://vercel.com/oss/slack-bolt is live (it currently 404s).
  // Let Geistdocs serve Markdown at the root before redirecting browsers.
  // after: ({ request }) => {
  //   if (request.nextUrl.pathname !== "/") return null;
  //
  //   const landingPage = new URL("https://vercel.com/oss/slack-bolt");
  //   landingPage.search = request.nextUrl.search;
  //   return Response.redirect(landingPage, 307);
  // },
  additionalMarkdownRoutes: [
    {
      from: "/changelog/page/*path",
      to: "/[lang]/changelog-pages.mdx/*path",
    },
    { from: "/changelog", to: "/[lang]/changelog.md" },
  ],
});

export const config = {
  matcher: [
    "/((?!api(?:/|$)|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};

export default proxy;
