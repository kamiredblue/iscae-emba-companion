import { auth } from "@/server/auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = (request: Request) => auth().handler(request);
export const POST = (request: Request) => auth().handler(request);
