import { ApplicationWorkspace } from "@/components/m1/application";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ApplicationWorkspace id={id} mode="assistant" />;
}
