// Server-side sandbox adapter. No payment credential is sent to the browser.
import { uuidPattern } from "./model";
export function gardaConfig(){
 const raw=process.env.GARDAPAY_API_ORIGIN?.trim(),key=process.env.GARDAPAY_API_KEY?.trim();
 if(!raw||!key||! /^[a-f0-9]{64}$/.test(key))return null;
 try{
  const u=new URL(raw);
  if(u.username||u.password||u.pathname!=="/"||u.search||u.hash||!(u.protocol==="https:"||u.protocol==="http:"&&process.env.NODE_ENV!=="production"&&["localhost","127.0.0.1"].includes(u.hostname)))return null;
  if(!["http://127.0.0.1:3001","https://pay.zettaz.my.id"].includes(u.origin))return null;
  const clientId=process.env.GARDAPAY_CF_ACCESS_CLIENT_ID?.trim(),clientSecret=process.env.GARDAPAY_CF_ACCESS_CLIENT_SECRET?.trim();
  const access:Record<string,string>={};
  if(u.origin==="https://pay.zettaz.my.id"){
   if(!clientId||!clientSecret||!/^[a-zA-Z0-9._-]{1,256}$/.test(clientId)||!/^[a-zA-Z0-9_-]{1,256}$/.test(clientSecret))return null;
   access["CF-Access-Client-Id"]=clientId;access["CF-Access-Client-Secret"]=clientSecret;
  }
  return {origin:u.origin,key,access};
 }catch{return null;}
}
export const gardaEnabled=()=>process.env.GARDAPAY_SANDBOX_ENABLED==="true";
export type GardaInvoice={id:string;amount:number;state:"pending"|"paid"|"expired";created:number;expires:number;checkoutUrl:string;transaction:string|null;paid:number|null};
function parse(value:unknown,origin:string,reference:string,amount:number,expectedId:string|null):GardaInvoice|null{
 if(!value||typeof value!=="object")return null;
 const v=value as Record<string,unknown>;
 if(typeof v.id!=="string"||!uuidPattern.test(v.id)||v.id!==v.id.toLowerCase()||(expectedId&&v.id!==expectedId)||v.reference!==reference||v.amount!==amount||v.currency!=="IDR"||v.mode!=="test"||(v.status!=="pending"&&v.status!=="paid"&&v.status!=="expired"))return null;
 if(v.checkout_url!==origin+"/checkout/"+v.id||typeof v.created_at!=="string"||typeof v.expires_at!=="string")return null;
 const created=Date.parse(v.created_at),expires=Date.parse(v.expires_at);
 if(!Number.isSafeInteger(created)||created<0||!Number.isSafeInteger(expires)||expires-created!==900000)return null;
 let transaction:string|null=null,paid:number|null=null;
 if(v.status==="paid"){
  if(!v.transaction||typeof v.transaction!=="object")return null;
  const t=v.transaction as Record<string,unknown>;
  if(typeof t.transactionId!=="string"||!/^SIM-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(t.transactionId)||t.amount!==amount||t.status!=="success"||t.issuer!=="SIMULATION"||typeof t.time!=="string")return null;
  paid=Date.parse(t.time);if(!Number.isSafeInteger(paid)||paid<created||paid>expires)return null;
  transaction=t.transactionId;
 }else if(v.transaction!==undefined)return null;
 return {id:v.id,amount,state:v.status,created,expires,checkoutUrl:v.checkout_url,transaction,paid};
}
export async function readGardaInvoice(order:string,amount:number,gatewayId:string|null,expectedOrigin?:string){
 const config=gardaConfig();if(!config||(expectedOrigin&&expectedOrigin!==config.origin))return null;
 const reference="droply-test-"+order;
 try{
  const response=await fetch(config.origin+(gatewayId?"/v1/invoices/"+gatewayId:"/v1/invoices"),{
   method:gatewayId?"GET":"POST",headers:{"X-API-Key":config.key,"Content-Type":"application/json",...config.access},
   ...(gatewayId?{}:{body:JSON.stringify({reference,amount})}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(5000)
  });
  if(!response.ok||!response.headers.get("content-type")?.includes("application/json"))return null;
  return parse(await response.json(),config.origin,reference,amount,gatewayId);
 }catch{return null;}
}
