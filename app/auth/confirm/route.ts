import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { supabaseConfig } from "../../../lib/supabase/config";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const destination = request.nextUrl.clone();
  destination.search = "";
  destination.pathname = "/login";
  if (token && type === "email" && supabaseConfig()) {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.verifyOtp({ token_hash: token, type: "email" });
    if (!error) {
      destination.pathname = "/account";
      return NextResponse.redirect(destination, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
    }
  }
  destination.searchParams.set("status", "confirm-failed");
  return NextResponse.redirect(destination, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
