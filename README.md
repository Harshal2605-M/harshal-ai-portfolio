# Harshal Mahajan — Full-Stack Next.js Developer Portfolio

An editorial, chapter-based full-stack developer portfolio for **Harshal Mahajan** (AI & Generative AI Developer), built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **GSAP**, **@thesvg/react**, and **Next.js Route Handlers** (`/api/*`) powered by **Google Gemini**, **GitHub**, **LeetCode**, and **Resend**.

## Highlights

- **Editorial Dark Design**: `#090909` canvas, `#F5F5F5` primary typography, `#999999` secondary text, `#C8FF00` electric lime accents, `Space Grotesk`, `Inter`, and `JetBrains Mono` via `next/font/google`.
- **Interactive Experience**: Terminal loading intro, custom pointer-tracking cursor, magnetic buttons, neural-network canvas hero with **HARSHAL MAHAJAN** lockup, custom `HM` SVG favicon & brand logo, and chapter-based navigation (`00 — HOME` through `07 — CONTACT` with clean hash URL sync).
- **Technical Arsenal**: Filterable 5-category skill stack with `@thesvg/react` brand technology icons.
- **Fanned 3D Project Deck & Case Study Modal**: Swipeable 3D card deck and interactive architecture pipeline modal (plus 4-view Power BI dashboard preview) for:
  - **01 — Enterprise AI Code Assistant** (`IN PROGRESS`)
  - **02 — Multimodal Agentic AI Application**
  - **03 — Azure Demand Forecasting & Capacity Optimization**
- **Live Code Activity (`/#activity`)**:
  - **GitHub**: Real-time `PUBLIC REPOS`, `STARS EARNED`, `FOLLOWERS`, 52-week contributions heatmap, Monthly Contribution Trend bar graph, Top Repositories, Language Mix, and Recent Public Events (with 5-min server cache + optional `GITHUB_TOKEN`).
  - **LeetCode (`Harshal2613`)**: Real-time SVG Difficulty Donut Ring, Easy/Medium/Hard progress bars, Global Rank, and month-grouped 1-year Submission Calendar (`Total active days`, `Max streak`).
- **ASK HARSHAL AI (`/#assistant`)**: Genuine embedding-based RAG powered by **Google Gemini** (`gemini-embedding-001` 768d + `gemini-2.5-flash`) and **Qdrant Cloud** vector similarity search, with conversation-aware follow-up resolution, strict grounding/validation, **CLEAR** button, and verified lexical/demo fallback when credentials are omitted.
- **1-Page Print-Ready Resume (`/#resume`)**: Accessible from Hero and navbar with **Hire me ↗**, **PDF version ↗** (`/Gen_AI_Resume.pdf`), and single-page A4 **Print** styling.
- **Contact (`/#contact`)**: Direct links (Email, Phone, LinkedIn, GitHub, LeetCode) and Resend HTTP API contact form.

## Project Structure

```text
Harshal_Portfolio/
├── public/
│   ├── favicon.svg                 # Custom HM SVG favicon
│   └── Gen_AI_Resume.pdf           # Downloadable PDF resume
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts       # ASK HARSHAL AI (Gemini + RAG)
│   │   │   ├── contact/route.ts    # Contact form (Resend API)
│   │   │   ├── github/route.ts     # GitHub API integration (5m cache + token)
│   │   │   ├── health/route.ts     # Health & config status
│   │   │   └── leetcode/route.ts   # LeetCode GraphQL stats & calendar
│   │   ├── globals.css             # Tailwind v4 theme & A4 print rules
│   │   ├── layout.tsx              # Root layout, fonts & metadata
│   │   └── page.tsx                # Main portfolio page & hash URL sync
│   ├── components/                 # Interactive UI & chapter sections
│   ├── data/portfolioData.ts       # Verified portfolio data
│   └── lib/
│       ├── knowledgeBase.ts        # Canonical RAG documents & lexical/demo fallback
│       └── rag/                    # Config, chunker, Gemini embeddings, Qdrant client, query prep & ingestion
├── scripts/ingest-rag.mjs          # CLI script to inspect/upsert RAG vectors into Qdrant Cloud
├── .env.example
├── next.config.ts
├── postcss.config.mjs
└── package.json
```

## Running Locally

```powershell
npm install
copy .env.example .env.local
# Add GEMINI_API_KEY, QDRANT_URL, QDRANT_API_KEY, RESEND_API_KEY, and optional GITHUB_TOKEN in .env.local
npm run rag:check   # Dry-run: preview chunked documents from src/data/portfolioData.ts
npm run rag:ingest  # Embed & upsert portfolio vectors into Qdrant Cloud
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Deployment (Vercel)

```powershell
npm run build
npm run start
```

For **Vercel** deployment (see [DEPLOYMENT.md](DEPLOYMENT.md)):
- Set **Secret** env vars: `GEMINI_API_KEY`, `RESEND_API_KEY`, `GITHUB_TOKEN` (optional, raises GitHub limit to 5,000/hr).
- Set **Config** env vars: `GITHUB_USERNAME`, `LEETCODE_USERNAME`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL` (and any `NEXT_PUBLIC_*` overrides if needed).
