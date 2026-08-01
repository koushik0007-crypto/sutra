import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const companies = [
  { symbol: "RELIANCE", name: "Reliance Industries Limited", sector: "Conglomerate", industry: "Oil & Gas, Telecom, Retail", isin: "INE002A01018", bseCode: "500325", marketCap: 19200000000000n, pe: 24.5, debtToEquity: 0.42, revenueGrowth: 12.4, marginTrend: 3.2, promoterHolding: 50.65, promoterChange: 0.0 },
  { symbol: "TCS", name: "Tata Consultancy Services Limited", sector: "IT Services", industry: "Software & Consulting", isin: "INE467B01029", bseCode: "532540", marketCap: 15400000000000n, pe: 28.3, debtToEquity: 0.08, revenueGrowth: 8.2, marginTrend: -1.5, promoterHolding: 72.30, promoterChange: 0.0 },
  { symbol: "HDFCBANK", name: "HDFC Bank Limited", sector: "Banking", industry: "Private Sector Bank", isin: "INE040A01034", bseCode: "500180", marketCap: 12600000000000n, pe: 18.7, debtToEquity: 0.0, revenueGrowth: 15.8, marginTrend: 2.1, promoterHolding: 25.82, promoterChange: -0.15 },
  { symbol: "INFY", name: "Infosys Limited", sector: "IT Services", industry: "Software & Consulting", isin: "INE009A01021", bseCode: "500209", marketCap: 7700000000000n, pe: 26.1, debtToEquity: 0.05, revenueGrowth: 10.5, marginTrend: 4.3, promoterHolding: 14.82, promoterChange: 0.0 },
  { symbol: "ICICIBANK", name: "ICICI Bank Limited", sector: "Banking", industry: "Private Sector Bank", isin: "INE090A01021", bseCode: "532174", marketCap: 8900000000000n, pe: 19.2, debtToEquity: 0.0, revenueGrowth: 14.3, marginTrend: 1.8, promoterHolding: 0.0, promoterChange: 0.0 },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever Limited", sector: "FMCG", industry: "Personal Care & Home Products", isin: "INE030A01027", bseCode: "500696", marketCap: 6200000000000n, pe: 58.4, debtToEquity: 0.0, revenueGrowth: 5.2, marginTrend: -0.8, promoterHolding: 61.90, promoterChange: 0.0 },
  { symbol: "SBIN", name: "State Bank of India", sector: "Banking", industry: "Public Sector Bank", isin: "INE062A01020", bseCode: "500112", marketCap: 7800000000000n, pe: 11.8, debtToEquity: 0.0, revenueGrowth: 16.5, marginTrend: 3.2, promoterHolding: 57.50, promoterChange: 0.0 },
  { symbol: "BHARTIARTL", name: "Bharti Airtel Limited", sector: "Telecom", industry: "Telecommunications", isin: "INE397D01024", bseCode: "532454", marketCap: 8000000000000n, pe: 32.4, debtToEquity: 1.85, revenueGrowth: 6.8, marginTrend: -2.1, promoterHolding: 55.05, promoterChange: 0.0 },
  { symbol: "ITC", name: "ITC Limited", sector: "FMCG", industry: "Diversified FMCG", isin: "INE154A01025", bseCode: "500875", marketCap: 5500000000000n, pe: 28.9, debtToEquity: 0.0, revenueGrowth: 7.2, marginTrend: 1.8, promoterHolding: 0.0, promoterChange: 0.0 },
  { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank Limited", sector: "Banking", industry: "Private Sector Bank", isin: "INE237A01028", bseCode: "500247", marketCap: 3500000000000n, pe: 20.1, debtToEquity: 0.0, revenueGrowth: 11.2, marginTrend: -0.5, promoterHolding: 25.93, promoterChange: -0.30 },
  { symbol: "HCLTECH", name: "HCL Technologies Limited", sector: "IT Services", industry: "Software & Consulting", isin: "INE860A01027", bseCode: "532281", marketCap: 4100000000000n, pe: 22.8, debtToEquity: 0.12, revenueGrowth: 13.6, marginTrend: 5.2, promoterHolding: 60.72, promoterChange: 0.0 },
  { symbol: "WIPRO", name: "Wipro Limited", sector: "IT Services", industry: "Software & Consulting", isin: "INE075A01022", bseCode: "507685", marketCap: 2800000000000n, pe: 24.5, debtToEquity: 0.15, revenueGrowth: 1.8, marginTrend: -3.2, promoterHolding: 72.86, promoterChange: 0.0 },
  { symbol: "AXISBANK", name: "Axis Bank Limited", sector: "Banking", industry: "Private Sector Bank", isin: "INE238A01034", bseCode: "532215", marketCap: 3400000000000n, pe: 16.8, debtToEquity: 0.0, revenueGrowth: 13.2, marginTrend: 2.5, promoterHolding: 8.49, promoterChange: 0.0 },
  { symbol: "ASIANPAINT", name: "Asian Paints Limited", sector: "Consumer Durables", industry: "Paints & Coatings", isin: "INE021A01026", bseCode: "500820", marketCap: 2900000000000n, pe: 62.3, debtToEquity: 0.05, revenueGrowth: 3.5, marginTrend: -4.2, promoterHolding: 52.63, promoterChange: 0.0 },
  { symbol: "MARUTI", name: "Maruti Suzuki India Limited", sector: "Auto", industry: "Passenger Vehicles", isin: "INE585B01010", bseCode: "532500", marketCap: 3800000000000n, pe: 28.6, debtToEquity: 0.02, revenueGrowth: 8.9, marginTrend: 1.2, promoterHolding: 56.37, promoterChange: 0.0 },
  { symbol: "TITAN", name: "Titan Company Limited", sector: "Consumer Durables", industry: "Jewellery & Watches", isin: "INE280A01028", bseCode: "500114", marketCap: 3200000000000n, pe: 85.2, debtToEquity: 0.35, revenueGrowth: 22.4, marginTrend: 6.8, promoterHolding: 52.90, promoterChange: 0.0 },
  { symbol: "ULTRACEMCO", name: "UltraTech Cement Limited", sector: "Cement", industry: "Cement & Cement Products", isin: "INE481G01011", bseCode: "532538", marketCap: 2700000000000n, pe: 42.1, debtToEquity: 0.28, revenueGrowth: 9.5, marginTrend: 2.8, promoterHolding: 59.96, promoterChange: 0.0 },
  { symbol: "SUNPHARMA", name: "Sun Pharmaceutical Industries Limited", sector: "Pharma", industry: "Pharmaceuticals", isin: "INE044A01036", bseCode: "524715", marketCap: 3600000000000n, pe: 35.8, debtToEquity: 0.18, revenueGrowth: 12.1, marginTrend: 3.5, promoterHolding: 54.48, promoterChange: 0.0 },
  { symbol: "NESTLEIND", name: "Nestle India Limited", sector: "FMCG", industry: "Food Processing", isin: "INE239A01024", bseCode: "500790", marketCap: 2400000000000n, pe: 78.5, debtToEquity: 0.0, revenueGrowth: 6.8, marginTrend: -1.2, promoterHolding: 62.76, promoterChange: 0.0 },
  { symbol: "TATAMOTORS", name: "Tata Motors Limited", sector: "Auto", industry: "Commercial & Passenger Vehicles", isin: "INE155A01022", bseCode: "500570", marketCap: 3100000000000n, pe: 12.4, debtToEquity: 0.85, revenueGrowth: 18.5, marginTrend: 8.2, promoterHolding: 46.36, promoterChange: 0.0 },
  { symbol: "POWERGRID", name: "Power Grid Corporation of India Limited", sector: "Power", industry: "Power Transmission", isin: "INE752E01010", bseCode: "532898", marketCap: 2600000000000n, pe: 18.5, debtToEquity: 1.65, revenueGrowth: 7.8, marginTrend: 1.5, promoterHolding: 51.34, promoterChange: 0.0 },
  { symbol: "ADANIENT", name: "Adani Enterprises Limited", sector: "Conglomerate", industry: "Diversified", isin: "INE423A01024", bseCode: "512599", marketCap: 3300000000000n, pe: 98.5, debtToEquity: 1.25, revenueGrowth: 35.2, marginTrend: 12.5, promoterHolding: 74.92, promoterChange: 0.0 },
  { symbol: "BAJFINANCE", name: "Bajaj Finance Limited", sector: "NBFC", industry: "Non-Banking Financial Company", isin: "INE296A01024", bseCode: "500034", marketCap: 4500000000000n, pe: 28.5, debtToEquity: 3.85, revenueGrowth: 28.4, marginTrend: 4.2, promoterHolding: 56.13, promoterChange: 0.0 },
  { symbol: "LT", name: "Larsen & Toubro Limited", sector: "Infrastructure", industry: "Engineering & Construction", isin: "INE018A01030", bseCode: "500510", marketCap: 4800000000000n, pe: 32.8, debtToEquity: 1.42, revenueGrowth: 16.8, marginTrend: 2.1, promoterHolding: 0.0, promoterChange: 0.0 },
  { symbol: "TECHM", name: "Tech Mahindra Limited", sector: "IT Services", industry: "Software & Consulting", isin: "INE669C01036", bseCode: "532755", marketCap: 1400000000000n, pe: 32.4, debtToEquity: 0.08, revenueGrowth: -2.5, marginTrend: -5.2, promoterHolding: 35.19, promoterChange: 0.0 },
  { symbol: "INDUSINDBK", name: "IndusInd Bank Limited", sector: "Banking", industry: "Private Sector Bank", isin: "INE095A01012", bseCode: "532187", marketCap: 1100000000000n, pe: 14.2, debtToEquity: 0.0, revenueGrowth: 10.5, marginTrend: -8.5, promoterHolding: 16.45, promoterChange: -1.25 },
  { symbol: "DRREDDY", name: "Dr. Reddy's Laboratories Limited", sector: "Pharma", industry: "Pharmaceuticals", isin: "INE089A01023", bseCode: "500124", marketCap: 1200000000000n, pe: 22.5, debtToEquity: 0.12, revenueGrowth: 14.2, marginTrend: 5.8, promoterHolding: 26.72, promoterChange: 0.0 },
  { symbol: "BAJAJFINSV", name: "Bajaj Finserv Limited", sector: "Financial Services", industry: "Holding Company", isin: "INE918I01026", bseCode: "532978", marketCap: 2800000000000n, pe: 35.2, debtToEquity: 2.85, revenueGrowth: 22.8, marginTrend: 6.5, promoterHolding: 60.78, promoterChange: 0.0 },
];

async function main() {
  console.log("Seeding database...");

  for (const company of companies) {
    await prisma.company.upsert({
      where: { symbol: company.symbol },
      update: company,
      create: company,
    });
  }

  console.log(`Seeded ${companies.length} companies`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
