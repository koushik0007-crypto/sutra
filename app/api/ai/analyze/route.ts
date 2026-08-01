import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const ANALYSIS_PROMPT = `You are a financial analyst reviewing Indian corporate filings. Analyze the following quarterly results and provide:

1. A plain-English summary (3-5 paragraphs) of key business developments
2. A tone score from -1.0 (very cautious/negative) to +1.0 (very confident/positive)
3. Red flags (concerns, risks, negative trends) — maximum 3
4. Green flags (positives, strengths, improvements) — maximum 3
5. For each flag, provide the exact citation from the filing text

CRITICAL RULES:
- NEVER provide buy/sell recommendations or target prices
- NEVER give investment advice
- Keep analysis descriptive and informational only
- Cite exact quotes from the filing for every flag
- Be objective — include both positives and negatives

Respond in this exact JSON format:
{
  "summary": "string",
  "toneScore": number,
  "redFlags": [{"title": "string", "description": "string", "citation": "string"}],
  "greenFlags": [{"title": "string", "description": "string", "citation": "string"}]
}`;

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const { filingText, companyName, quarter } = await req.json();

    if (!filingText || filingText.length < 100) {
      return NextResponse.json({ error: "Insufficient filing text" }, { status: 400 });
    }

    const response = await anthropic.messages.create({
      model: "claude-3-sonnet-20240229",
      max_tokens: 4096,
      system: ANALYSIS_PROMPT,
      messages: [
        {
          role: "user",
          content: `Company: ${companyName}\nQuarter: ${quarter}\n\nFiling Text:\n${filingText.slice(0, 15000)}`,
        },
      ],
    });

    const content = response.content[0].type === "text" ? response.content[0].text : "";

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
    }

    const analysis = JSON.parse(jsonMatch[0]);
    return NextResponse.json(analysis);
  } catch (error: any) {
    console.error("AI analysis error:", error);
    return NextResponse.json(
      { error: "AI analysis failed" },
      { status: 500 }
    );
  }
}
