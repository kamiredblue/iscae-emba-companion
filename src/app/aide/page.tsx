import Link from "next/link";
import { Brand } from "@/components/m1/shell";
import { PublicAssistant } from "@/components/m1/public-assistant";
export default function Page() {
  return (
    <>
      <header className="portal-header">
        <Brand />
        <Link href="/espace">Mon espace</Link>
      </header>
      <main className="public-main">
        <PublicAssistant />
      </main>
    </>
  );
}
