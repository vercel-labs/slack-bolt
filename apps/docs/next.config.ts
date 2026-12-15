import { createGeistdocs } from "@vercel/geistdocs/next";
import type { NextConfig } from "next";

const withGeistdocs = createGeistdocs();

// Distinct favicon per environment; production keeps the default (no-op).
const ENV_FAVICONS = {
  development: "/favicon.development.ico",
  preview: "/favicon.preview.ico",
} as const;

const environment = process.env.VERCEL_ENV ?? process.env.NODE_ENV;
const envFavicon = ENV_FAVICONS[environment as keyof typeof ENV_FAVICONS];

const config: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  rewrites() {
    if (!envFavicon) {
      return Promise.resolve([]);
    }

    return Promise.resolve({
      beforeFiles: [{ source: "/favicon.ico", destination: envFavicon }],
      afterFiles: [],
      fallback: [],
    });
  },
};

export default withGeistdocs(config);
