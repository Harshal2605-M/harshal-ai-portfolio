# Harshal Mahajan — Full-Stack Next.js Developer Portfolio

An editorial, chapter-based full-stack developer portfolio for **Harshal Mahajan** (AI & Generative AI Developer), built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **GSAP**, **@thesvg/react**, and **Next.js Route Handlers** (`/api/*`) powered by **Google Gemini** and **Resend**.

## Highlights

- **Editorial Dark Design**: `#090909` canvas, `#F5F5F5` primary typography, `#999999` secondary text, `#C8FF00` electric lime accents, `Space Grotesk`, `Inter`, and `JetBrains Mono` via `next/font/google`.
- **Interactive Experience**: Terminal loading intro, custom pointer-tracking cursor, magnetic buttons, neural-network canvas background, custom `HM` SVG favicon & brand logo, and chapter-based navigation (`00 — HOME` through `07 — CONTACT` with clean hash URL sync).
- **Fanned 3D Project Deck & Case Study Modal**: Interactive architecture pipelines and 4-view Power BI dashboard preview for:
  - **01 — Enterprise AI Code Assistant** (`IN PROGRESS`)
  - **02 — Multimodal Agentic AI Application**
  - **03 — Azure Demand Forecasting & Capacity Optimization**
- **Print-Ready 1-Page Resume View**: Accessible from the Hero and navbar (`/#resume`) with **PDF version ↗** (`/Gen_AI_Resume.pdf`) and 1-page A4 print styling.
- **ASK HARSHAL AI (`/api/chat`)**: Grounded RAG Q&A via `@google/genai` (with verified Demo Mode fallback when `GEMINI_API_KEY` is omitted).
- **GitHub Activity (`/api/github`) & Contact (`/api/contact`)**: Live GitHub repositories/activity for `Harshal2605-M` and Resend email delivery.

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
│   │   │   ├── github/route.ts     # GitHub API integration
│   │   │   └── health/route.ts     # Health & config status
│   │   ├── globals.css             # Tailwind v4 theme & print rules
│   │   ├── layout.tsx              # Root layout, fonts & metadata
│   │   └── page.tsx                # Main portfolio page & URL sync
│   ├── components/                 # Interactive UI & chapter sections
│   ├── data/portfolioData.ts       # Verified portfolio data
│   └── lib/knowledgeBase.ts        # Grounded RAG chunks & demo fallback
├── next.config.ts
├── postcss.config.mjs
└── package.json
```

## Running Locally

```powershell
npm install
copy .env.example .env.local
# Add GEMINI_API_KEY and RESEND_API_KEY in .env.local
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```powershell
npm run build
npm run start
```
