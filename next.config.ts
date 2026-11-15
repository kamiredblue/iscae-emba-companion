import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Conserver les consignes du dépôt sans ajout automatique par Next.js.
  agentRules: false,
};

export default nextConfig;
