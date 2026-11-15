import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PrototypeProvider } from "@/components/prototype/provider";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "ISCAE EMBA Companion",
  description:
    "Démonstration du portail de candidature et de concours Executive MBA de l’ISCAE.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body><PrototypeProvider>{children}</PrototypeProvider></body>
    </html>
  );
}
