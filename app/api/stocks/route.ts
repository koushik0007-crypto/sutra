import { NextResponse } from "next/server";
import { getStockQuote, getMultipleQuotes } from "@/lib/nse";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const symbol = searchParams.get("symbol");
    const symbols = searchParams.get("symbols");

    if (symbol) {
      const quote = await getStockQuote(symbol);
      if (!quote) {
        return NextResponse.json({ error: "Stock not found" }, { status: 404 });
      }
      return NextResponse.json(quote);
    }

    if (symbols) {
      const symList = symbols.split(",");
      const quotes = await getMultipleQuotes(symList);
      return NextResponse.json(quotes);
    }

    // Return all tracked companies
    const companies = await db.company.findMany({
      where: { isActive: true },
      orderBy: { marketCap: "desc" },
    });
    return NextResponse.json(companies);
  } catch (error) {
    console.error("Stocks API error:", error);
    return NextResponse.json({ error: "Failed to fetch stock data" }, { status: 500 });
  }
}
