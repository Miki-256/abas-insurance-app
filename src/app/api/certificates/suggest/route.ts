import { NextResponse } from "next/server";
import { suggestNextPolicyNo } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ policyNo: suggestNextPolicyNo() });
}
