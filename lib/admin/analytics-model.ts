export type AnalyticsPeriod="1"|"7"|"30"|"90"|"custom";
export type Analytics={revenue:number;sales:number;commission:number;created:number;pending:number;cancelled:number;days:{day:string;revenue:number;sales:number}[];categories:{name:string;count:number}[];products:{id:string;name:string;sales:number}[];affiliates:{id:string;name:string;sales:number}[];recent:{id:string;day:string;name:string;amount:number}[]};
const DAY=86400000;
function dateNumber(s:string){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+"T00:00:00Z"))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s?Date.parse(s+"T00:00:00Z"):NaN;}
export function analyticsRange(q:Record<string,string|string[]|undefined>,today:string){
 const period:AnalyticsPeriod=q.period==="1"||q.period==="7"||q.period==="90"||q.period==="custom"?q.period:"30";
 const end=dateNumber(today);
 const fallback=()=>new Date(end-29*DAY).toISOString().slice(0,10);
 if(period==="custom"){
  const from=typeof q.from==="string"?q.from:"",to=typeof q.to==="string"?q.to:"";
  const a=dateNumber(from),b=dateNumber(to);
  if(Number.isFinite(a)&&Number.isFinite(b)&&b>=a&&b<=end&&b-a<366*DAY)return {period,from,to};
  return {period,from:fallback(),to:today};
 }
 return {period,from:new Date(end-(Number(period)-1)*DAY).toISOString().slice(0,10),to:today};
}
