# SignalCup UI

The React dashboard for [SignalCup](https://github.com/ori-levental/company-trend-analyzer), a tool for comparing a company's current website with historical Wayback Machine snapshots. The UI was initially prototyped with [Lovable](https://lovable.dev); my work focused on connecting it to the backend and handling research history and comparison flows.

## What I built

- Connected the research screen to the backend's scan, historical comparison, text comparison, and history endpoints in [`ResearchTab.tsx`](https://github.com/ori-levental/company-trend-analyzer-ui/blob/main/src/components/ResearchTab.tsx).
- Updated history synchronization and fixed archive data fetching. Representative changes: [history synchronization](https://github.com/ori-levental/company-trend-analyzer-ui/commit/ed4180d) and [archive URL fix](https://github.com/ori-levental/company-trend-analyzer-ui/commit/68c69f5).

## Run locally

### Prerequisites

- Node.js 18 or newer
- The [SignalCup backend](https://github.com/ori-levental/company-trend-analyzer) running at `http://localhost:8002`. The backend requires a reachable MongoDB instance; AI comparison flows also require a Gemini API key.

### Setup

```sh
git clone https://github.com/ori-levental/company-trend-analyzer-ui.git
cd company-trend-analyzer-ui
npm ci
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

The Vite dev server runs at `http://localhost:8080`. `.env.example` sets `VITE_API_URL` to the local backend; change it if your backend uses a different origin.
