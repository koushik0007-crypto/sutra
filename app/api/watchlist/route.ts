import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getMultipleQuotes } from "@/lib/nse";

export async function GET() {
  try {
    const user = await requireAuth();

    const watchlist = await db.watchlist.findMany({
      where: { userId: user.id },
      include: { company: true },
    });

    const symbols = watchlist.map(w => w.company.symbol);
    const quotes = symbols.length > 0 ? await getMultipleQuotes(symbols) : [];

    const enriched = watchlist.map(w => {
      const quote = quotes.find(q => q?.symbol === w.company.symbol);
      return {
        ...w,
        company: {
          ...w.company,
          price: quote?.price || null,
          change: quote?.change || null,
          changePercent: quote?.changePercent || null,
          isDelayed: true,
        },
      };
    });

    return NextResponse.json(enriched);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch watchlist" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { companyId } = await req.json();

    const watchlist = await db.watchlist.create({
      data: { userId: user.id, companyId },
      include: { company: true },
    });

    return NextResponse.json(watchlist);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to add to watchlist" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("companyId");

    if (!companyId) {
      return NextResponse.json({ error: "Company ID required" }, { status: 400 });
    }

    await db.watchlist.deleteMany({
      where: { userId: user.id, companyId },
    });

    return NextResponse.json({ message: "Removed from watchlist" });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to remove from watchlist" }, { status: 500 });
  }
}
