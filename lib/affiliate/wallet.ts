import { requireAffiliateWorkspace } from "./data";
import { requireAdmin } from "../admin/data";
import { createSupabaseServer } from "../supabase/server";
export type WithdrawalStatus="requested"|"completed"|"rejected";
export type Withdrawal={id:string;amount:number;status:WithdrawalStatus;created_at:string;reviewed_at:string|null};
export type Wallet={held:number;released:number;reserved:number;completed:number;available:number;requests:Withdrawal[];events:{id:string;kind:"credit"|"reserve"|"refund"|"complete";label:string;delta:number;at:string}[]};
export type WalletQueue={held:{order_id:string;product_name:string;amount:number;created_at:string;display_name:string}[];withdrawals:(Withdrawal&{display_name:string})[]};
export async function readWallet():Promise<Wallet|null>{
 const {profile}=await requireAffiliateWorkspace();
 if(profile.role!=="affiliate")return null;
 const db=await createSupabaseServer();const {data,error}=await db.rpc("my_test_wallet");
 return error||!data?null:data as Wallet;
}
export async function readWalletQueue():Promise<WalletQueue|null>{
 await requireAdmin();const db=await createSupabaseServer();const {data,error}=await db.rpc("admin_test_wallet_queue");
 return error||!data?null:data as WalletQueue;
}
