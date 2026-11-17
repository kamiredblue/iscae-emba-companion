import { SessionDetail } from "@/components/m2/planning";
export default async function Page({params}:{params:Promise<{id:string}>}){return <SessionDetail id={(await params).id}/>;}
