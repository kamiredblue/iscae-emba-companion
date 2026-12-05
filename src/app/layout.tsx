import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "./globals.css";
import { demoActive } from "@/server/mode-demonstration";
import { DemoBar } from "@/components/mode-demonstration";

export const metadata: Metadata = {
  title: "ISCAE EMBA Companion",
  description: "Portail de candidature Executive MBA de l’ISCAE.",
  icons: { icon: "/brand/iscae-logo.png" },
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const demo = await demoActive();
  return (
    <html lang="fr">
      <body>
        {demo && <DemoBar />}
        {children}
      </body>
    </html>
  );
}
