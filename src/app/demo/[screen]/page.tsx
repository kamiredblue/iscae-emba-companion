import { notFound } from "next/navigation";
import { PrototypeFrame } from "@/components/prototype/frame";
import manifest from "@/data/figma-manifest.json";

export function generateStaticParams() {
  return manifest.map(item => ({ screen: item.id.replace(":", "-") }));
}

export const dynamicParams = false;

export default async function ScreenPage({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  const id = screen.replace("-", ":");
  if (!manifest.some(item => item.id === id)) notFound();
  return <PrototypeFrame key={id} screenId={id} />;
}
