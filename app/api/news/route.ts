import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const symbol = searchParams.get("symbol");
    const limit = parseInt(searchParams.get("limit") || "20");

    const news = await db.news.findMany({
      where: symbol ? { company: { symbol } } : undefined,
      include: { company: true },
      orderBy: { publishedAt: "desc" },
      take: limit,
    });

    return NextResponse.json(news);
  } catch (error) {
    console.error("News API error:", error);
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}
