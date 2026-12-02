import { EvaluationsPage } from "@/components/m2/evaluations";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  return <EvaluationsPage initialId={(await searchParams).id} />;
}
