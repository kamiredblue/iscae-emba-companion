import { CoordinationList } from "@/components/m1/coordination-list";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  return <CoordinationList initialSession={(await searchParams).session} />;
}
