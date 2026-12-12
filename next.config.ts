import type { NextConfig } from "next";
import { realpathSync } from "fs";

const nextConfig: NextConfig = {
  turbopack: {
    // realpathSync returns the canonical-case path on Windows,
    // fixing pnpm/Turbopack path-comparison mismatch (Desktop vs desktop).
    root: realpathSync(process.cwd()),
  },
  experimental: {
    // Trust the certificates Windows trusts when downloading Google Fonts.
    // Antivirus tools such as Avast inspect secure connections with their own
    // certificate; without this, the Tidewater fonts fail to download locally.
    turbopackUseSystemTlsCerts: true,
  },
};

export default nextConfig;
