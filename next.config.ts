import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker-friendly output: a minimal self-contained server in .next/standalone
  output: "standalone",
  // Plain dynamic SSR: the dashboard always reads fresh data from SQLite
  cacheComponents: false,
  partialPrefetching: false,
  // Hardening: do not advertise the framework
  poweredByHeader: false,
  // Node-only libraries that must not be bundled by Turbopack
  serverExternalPackages: ["pino", "prom-client", "rotating-file-stream"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
