// Server-only callers: route handlers and server actions. No public env prefix.
import { createHmac,timingSafeEqual } from "node:crypto";
import { uuidPattern } from "../orders/model";
export const referralWeek=7*24*60*60;
export const visitorCookie="droply_ref_visitor";
export const visitCookie="droply_ref_visit";
export function referralKey():Buffer|null{
 const value=process.env.DROPLY_REFERRAL_SIGNING_KEY?.trim();
 return value&&/^[0-9a-f]{64}$/.test(value)?Buffer.from(value,"hex"):null;
}
export function signProof(key:Buffer,parts:(string|number|null)[]){
 return createHmac("sha256",key).update(parts.map(p=>p===null?"-":String(p)).join("|"),"utf8").digest("hex");
}
function matches(key:Buffer,parts:(string|number|null)[],sig:string){
 return /^[0-9a-f]{64}$/.test(sig)&&timingSafeEqual(Buffer.from(sig,"hex"),Buffer.from(signProof(key,parts),"hex"));
}
export const proofNow=()=>Math.floor(Date.now()/1000);
function expiryValid(raw:string){const n=Number(raw),now=proofNow();return /^\d{1,12}$/.test(raw)&&Number.isSafeInteger(n)&&n>=now&&n<=now+referralWeek;}
export function issueVisitor(key:Buffer,visitor:string,exp:number){
 return [visitor,exp,signProof(key,["cookie-visitor-v1",visitor,exp])].join(".");
}
export function readVisitor(key:Buffer,raw:string|undefined){
 if(!raw||raw.length>180)return null;
 const parts=raw.split(".");if(parts.length!==3)return null;
 const [id,exp,sig]=parts;
 return uuidPattern.test(id)&&id===id.toLowerCase()&&expiryValid(exp)&&matches(key,["cookie-visitor-v1",id,exp],sig)?id:null;
}
export function issueVisit(key:Buffer,visit:string,visitor:string,exp:number){
 return [visit,visitor,exp,signProof(key,["cookie-visit-v1",visit,visitor,exp])].join(".");
}
export function readVisit(key:Buffer,raw:string|undefined,visitor:string|null){
 if(!raw||raw.length>220||!visitor)return null;
 const parts=raw.split(".");if(parts.length!==4)return null;
 const [id,bound,exp,sig]=parts;
 return uuidPattern.test(id)&&id===id.toLowerCase()&&bound===visitor&&expiryValid(exp)&&matches(key,["cookie-visit-v1",id,bound,exp],sig)?id:null;
}
