export const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const methods=["qris","va","wallet"] as const;
export type Method=typeof methods[number];
export const methodLabels:Record<Method,string>={qris:"QRIS",va:"Virtual account",wallet:"E-wallet"};
export type TestStatus="test_pending"|"test_cancelled"|"test_paid";
export const statusLabels:Record<TestStatus,string>={test_pending:"Menunggu (uji)",test_cancelled:"Dibatalkan (uji)",test_paid:"Berhasil (uji)"};
export type TestOrder={id:string;product_id:string;product_name:string;list_price:number;total:number;currency:"IDR";payment_method:Method;status:TestStatus;created_at:string;cancelled_at:string|null};
export type AdminTestOrder={id:string;buyer_name:string;product_name:string;total:number;payment_method:Method;status:TestStatus;created_at:string;affiliate_name:string|null;commission_percent:number;estimated_commission:number};
export const orderColumns="id,product_id,product_name,list_price,total,currency,payment_method,status,created_at,cancelled_at";
export const orderNumber=(id:string)=>"TEST-"+id.toUpperCase();
export const orderDate=(s:string)=>new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Jakarta"}).format(new Date(s));
export function safeCheckoutReturn(value:unknown):string {
 return typeof value==="string"&&/^\/checkout\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)?value:"";
}
