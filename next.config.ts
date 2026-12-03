import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["pdfkit", "exceljs", "unpdf", "nodemailer"],
  outputFileTracingIncludes: {
    "/api/v1/*": [
      "./node_modules/@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff",
      "./node_modules/@fontsource/noto-sans/files/noto-sans-latin-600-normal.woff",
      "./node_modules/@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff",
      "./public/brand/iscae-logo-print.png",
    ],
  },
  // Allows an isolated production check while a local development server runs.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Conserver les consignes du dépôt sans ajout automatique par Next.js.
  agentRules: false,
  // Anciennes adresses M2 : elles sont regroupées dans une page par espace.
  async redirects() {
    return [
      {
        source: "/concours/:id",
        destination: "/concours?session=:id",
        permanent: false,
      },
      {
        source: "/evaluations/:id",
        destination: "/evaluations?id=:id",
        permanent: false,
      },
      {
        source: "/configuration/grilles",
        destination: "/configuration",
        permanent: false,
      },
      {
        source: "/configuration/grilles/:id",
        destination: "/configuration?grille=:id",
        permanent: false,
      },
      {
        source: "/configuration/regles",
        destination: "/configuration?onglet=regles",
        permanent: false,
      },
      { source: "/convocations", destination: "/espace", permanent: false },
    ];
  },
};

export default nextConfig;
