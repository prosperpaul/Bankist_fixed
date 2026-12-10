import type { NextConfig } from "next";
import { realpathSync } from "fs";

const nextConfig: NextConfig = {
  turbopack: {
    // realpathSync returns the canonical-case path on Windows,
    // fixing pnpm/Turbopack path-comparison mismatch (Desktop vs desktop).
    root: realpathSync(process.cwd()),
  },
};

export default nextConfig;
