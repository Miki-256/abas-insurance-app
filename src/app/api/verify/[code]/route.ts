import { NextResponse } from "next/server";
import { getBrandSettings, getCertificateByVerificationOrPolicy } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const cert = getCertificateByVerificationOrPolicy(code);
  const brand = getBrandSettings();
  if (!cert) {
    return NextResponse.json({ verified: false, error: "Certificate not found" }, { status: 404 });
  }
  return NextResponse.json({ verified: true, certificate: cert, brand });
}
