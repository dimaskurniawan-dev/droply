// Mock adapter for the documented gateway response envelope. No external requests.
export type QrisCreateResult={success:true;data:{qris_url:string;amount:number;expires_at:string;expires_in:string}};
export type QrisCheckResult={success:true;paid:false;state:"pending"|"expired"|"cancelled"}|{success:true;paid:true;state:"paid";transaction:{transactionId:string;amount:number;status:"success";time:string;issuer:"SIMULATION"}};
export function parseQrisCreate(value:unknown):QrisCreateResult|null{
 if(!value||typeof value!=="object")return null;
 const v=value as QrisCreateResult;
 return v.success===true&&v.data&&Number.isSafeInteger(v.data.amount)&&v.data.amount>=1000&&typeof v.data.qris_url==="string"&&v.data.qris_url.startsWith("/account/transactions/")&&typeof v.data.expires_at==="string"&&Number.isFinite(Date.parse(v.data.expires_at))&&typeof v.data.expires_in==="string"?v:null;
}
export function parseQrisCheck(value:unknown):QrisCheckResult|null{
 if(!value||typeof value!=="object")return null;
 const v=value as QrisCheckResult;
 if(v.success!==true)return null;
 if(v.paid===false&&["pending","expired","cancelled"].includes(v.state))return v;
 if(v.paid===true&&v.state==="paid"&&v.transaction?.issuer==="SIMULATION"&&typeof v.transaction.transactionId==="string"&&/^SIM-[a-f0-9-]{36}$/.test(v.transaction.transactionId)&&Number.isSafeInteger(v.transaction.amount)&&v.transaction.amount>=1000&&v.transaction.status==="success"&&typeof v.transaction.time==="string")return v;
 return null;
}
