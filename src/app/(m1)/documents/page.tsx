import { Drive } from "@/components/m1/drive";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session?: string; candidat?: string }>;
}) {
  const p = await searchParams;
  return <Drive session={p.session} candidate={p.candidat} />;
}
