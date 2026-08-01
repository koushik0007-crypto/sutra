# Sutra

Sutra is an advanced investment research and intelligence platform. It tracks Indian equities (NSE/BSE), monitors financial news, and uses AI to audit corporate filings for red flags, audit changes, and key regulatory disclosures.

## Features

- **AI-Powered Filing Audit**: Automatically scrapes, parses, and audits corporate filings using Anthropic's Claude API. Identifies audit flags (e.g., related party transactions, structural changes) and calculates sentiment/tone scores.
- **Stock Dashboard**: Beautiful, real-time analytics with interactive charts, key financial ratios (PE, Debt-to-Equity, Promoter Holdings), and news aggregators.
- **Advanced Stock Screener**: Screen Indian equities based on market cap, sectors, PE ratios, promoter changes, and revenue trends.
- **Interactive Watchlist**: Monitor specific companies and set up price alerts.
- **Secure Authentication**: Next.js middleware and JWT/cookie-based user authentication.

## Tech Stack

- **Framework**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion, Lucide Icons
- **Visualizations**: Recharts (for sparklines, price graphs, and sentiment charts)
- **Database**: PostgreSQL with Prisma ORM
- **Scraping & Data Source**: Cheerio, Axios, `stock-nse-india`, `nse-bse-api`, `yfinance`
- **AI Integration**: Anthropic Claude SDK
- **Task Queue & Caching**: BullMQ, Redis, ioredis

## Getting Started

### 1. Prerequisites

Make sure you have Node.js (v18+), PostgreSQL, and Redis installed and running on your local machine.

### 2. Clone and Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Ensure the following variables are set in `.env`:
- `DATABASE_URL`: Your PostgreSQL connection string
- `REDIS_URL`: Your Redis connection string (e.g. `redis://localhost:6379`)
- `JWT_SECRET`: Secret key for authentication
- `ANTHROPIC_API_KEY`: Your Anthropic API Key (required for AI filings audits)

### 4. Database Setup

Generate the Prisma Client and run migrations:

```bash
npx prisma generate
npx prisma db push
```

Seed the database with default companies and dummy stock data:

```bash
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the application.
