import { NextResponse } from "next/server";
import { createCertificate, getDashboardStats, listCertificates } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status") || "All";
    const certificates = listCertificates({ search, status });
    const stats = getDashboardStats();
    return NextResponse.json({ certificates, stats });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list certificates" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.policyNo?.trim() || !body?.insuredName?.trim()) {
      return NextResponse.json(
        { error: "Policy No and Insured Name are required." },
        { status: 400 }
      );
    }
    const created = createCertificate(body);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create certificate" },
      { status: 400 }
    );
  }
}
