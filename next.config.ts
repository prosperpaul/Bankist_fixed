

import type { NextConfig } from "next";
import { join } from "path";

const nextConfig: NextConfig = {
  /* existing config options */
  

  turbopack: {
    // explicitly set the project root
    root: join(__dirname),
  },
};

export default nextConfig;
