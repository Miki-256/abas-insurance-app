import { NextResponse } from "next/server";
import { getBrandSettings, getCertificateById, getCertificateByVerificationOrPolicy } from "@/lib/db";
import { resolveRequestOrigin } from "@/lib/format";
import { generateCertificatePdf } from "@/lib/pdf-generator";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cert = getCertificateById(id) || getCertificateByVerificationOrPolicy(id);
    if (!cert) {
      return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
    }
    const brand = getBrandSettings();
    const origin = resolveRequestOrigin(req);
    const pdfBuffer = await generateCertificatePdf(cert, brand, origin);
    const safeName = cert.policyNo.replace(/[^A-Za-z0-9_-]+/g, "-");
    const url = new URL(req.url);
    const inline = url.searchParams.get("inline") === "1";

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="Abas-Certificate-${safeName}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("PDF generation failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
