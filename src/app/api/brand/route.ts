import { NextResponse } from "next/server";
import { getBrandSettings, updateBrandSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const brand = getBrandSettings();
    return NextResponse.json(brand);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load brand settings" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const updated = updateBrandSettings(body);
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update brand settings" },
      { status: 400 }
    );
  }
}
