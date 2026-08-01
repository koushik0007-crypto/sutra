import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const symbol = searchParams.get("symbol");
    const limit = parseInt(searchParams.get("limit") || "20");

    const filings = await db.filing.findMany({
      where: symbol ? { company: { symbol } } : undefined,
      include: { company: true, flags: true },
      orderBy: { filingDate: "desc" },
      take: limit,
    });

    return NextResponse.json(filings);
  } catch (error) {
    console.error("Filings API error:", error);
    return NextResponse.json({ error: "Failed to fetch filings" }, { status: 500 });
  }
}
