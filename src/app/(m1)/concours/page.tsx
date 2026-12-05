import { ConcoursPage } from "@/components/m2/planning";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  return <ConcoursPage initialSession={(await searchParams).session} />;
}
