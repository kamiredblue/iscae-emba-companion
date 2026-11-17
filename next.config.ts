import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["pdfkit", "exceljs"],
  outputFileTracingIncludes: {
    "/api/v1/*": [
      "./node_modules/@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff",
    ],
  },
  // Allows an isolated production check while a local development server runs.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Conserver les consignes du dépôt sans ajout automatique par Next.js.
  agentRules: false,
};

export default nextConfig;
