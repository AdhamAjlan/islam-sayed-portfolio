import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the CMS reads content/site.json from disk at request time — ship it with the server bundle
  outputFileTracingIncludes: { "/*": ["./content/**"] },
};

export default nextConfig;
