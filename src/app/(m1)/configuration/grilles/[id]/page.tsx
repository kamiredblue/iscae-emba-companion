import { GridDetail } from "@/components/m2/grids";
export default async function Page({params}:{params:Promise<{id:string}>}){return <GridDetail id={(await params).id}/>;}
