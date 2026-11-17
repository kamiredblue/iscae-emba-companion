import { EvaluationDetail } from "@/components/m2/evaluations";
export default async function Page({params}:{params:Promise<{id:string}>}){return <EvaluationDetail id={(await params).id}/>;}
