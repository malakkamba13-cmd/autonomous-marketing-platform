import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const ok = code && !(await (await createClient()).auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(ok ? "/reset" : "/login?msg=That+reset+link+did+not+work.+Request+a+new+one.", request.url));
}
