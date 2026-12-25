import { NextResponse } from "next/server";
import { getCompaniesSummary, getDashboardStats } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    stats: getDashboardStats(),
    companies: getCompaniesSummary(),
  });
}
