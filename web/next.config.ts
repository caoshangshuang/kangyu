import type { NextConfig } from "next";

// GitHub Pages 静态导出 / Docker standalone 双模式
const isPages = process.env.DEPLOY_TARGET === "pages";

const nextConfig: NextConfig = {
  output: isPages ? "export" : "standalone",
  basePath: isPages ? process.env.NEXT_PUBLIC_BASE_PATH || "" : "",
};

export default nextConfig;
