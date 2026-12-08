# Harshal Mahajan | AI & Generative AI Developer Portfolio

An interactive developer portfolio showcasing my work in **Artificial Intelligence, Generative AI, Agentic AI, Machine Learning, and AI-powered applications**.

Built with Next.js, React, TypeScript, and Tailwind CSS, this portfolio brings together my technical skills, projects, developer activity, and an AI-powered portfolio assistant.

**ASK HARSHAL AI** is an intelligent chatbot that answers questions about my professional profile, technical skills, projects, internships, and education using Google Gemini and Qdrant Cloud.

<p align="center">
  <a href="https://github.com/Harshal2605-M/harshal-ai-portfolio">GitHub Repository</a>
  ·
  <a href="[YOUR_VERCEL_DEPLOYMENT_URL](https://harshal-ai-portfolio.vercel.app/)">Live Portfolio</a>
</p>

---

## Table of Contents

- [About the Portfolio](#about-the-portfolio)
- [Key Features](#key-features)
- [ASK HARSHAL AI](#ask-harshal-ai)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [RAG Setup](#rag-setup)
- [Testing and Evaluation](#testing-and-evaluation)
- [Deployment](#deployment)
- [Security and Reliability](#security-and-reliability)
- [Author](#author)

---

## About the Portfolio

This portfolio presents my journey and work as an **AI & Generative AI Developer**.

It showcases my interests and experience across:

- Generative AI and Large Language Models (LLMs)
- Agentic AI and AI Agents
- Retrieval-Augmented Generation (RAG)
- Machine Learning and Deep Learning
- Python and AI application development
- Data Analytics and Visualization
- Supporting web technologies for AI applications

The portfolio combines an interactive user experience with practical AI integrations rather than functioning as a static resume website.

## Key Features

### 1. Interactive Portfolio Experience

- Editorial dark-themed interface.
- Responsive design and chapter-based navigation.
- Animated terminal-style loading introduction.
- Interactive cursor and magnetic button effects.
- Neural-network-inspired hero section.
- Custom HM brand logo and SVG favicon.
- Animated project presentation and interactive project details.
- Resume and contact sections.

### 2. Technical Skills Showcase

A categorized technical skills section covering:

- Programming Languages
- Artificial Intelligence and Machine Learning
- Generative AI and Agentic AI
- Databases and Data Management
- Development Tools and Technologies

Includes interactive category filtering and technology icons.

### 3. Project Showcase

An interactive project presentation with a 3D card deck and detailed project information.

Project details include:

- Project overview and objectives.
- Technologies and frameworks used.
- Architecture and implementation details.
- Development progress and completion status.
- Interactive architecture pipeline visualizations.

### 4. ASK HARSHAL AI

An intelligent portfolio assistant that answers questions about my:

- Professional profile
- Technical skills
- Projects and implementations
- Internships and experience
- Education and certifications

**Key Features:**

- Answers questions using verified portfolio information.
- Supports contextual follow-up questions.
- Handles project comparisons and multi-part queries.
- Uses semantic and hybrid retrieval to find relevant information.
- Provides source-grounded responses.
- Includes fallback responses when AI services are unavailable.

**Technology Stack:**

- Google Gemini 2.5 Flash
- Gemini Embeddings
- Qdrant Cloud
- Custom RAG Pipeline
- Next.js API Routes

**RAG Evaluation:**

A custom evaluation framework covers 40 test cases to assess retrieval quality, answer accuracy, source attribution, hallucination checks, and response consistency.

| Evaluation | Result |
|---|---:|
| Offline fallback evaluation | 40/40 passed |
| Offline evaluation pass rate | 100% |
| Live Gemini evaluation | 38/40 passed |
| Live evaluation pass rate | 95% |

*Results represent completed evaluation runs. Live model availability and performance may vary.*

### 5. Live Developer Activity

**GitHub Integration**

Displays developer activity using the GitHub API:

- Public repositories
- Stars and followers
- Contribution activity
- Contribution trends
- Top repositories
- Programming language distribution
- Recent public events

Includes server-side caching to reduce unnecessary API requests.

**LeetCode Integration**

Displays competitive programming statistics:

- Total problems solved
- Easy, Medium, and Hard progress
- Global ranking information
- Submission activity
- Submission calendar
- Active days and streak statistics

### 6. Resume and Contact

- Downloadable PDF resume.
- Print-friendly A4 resume layout.
- Direct email and professional profile links.
- Contact form integrated with Resend.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend Framework | Next.js, React |
| Programming Languages | TypeScript, JavaScript, Python |
| Styling | Tailwind CSS |
| Animations | Framer Motion, GSAP |
| AI / LLM | Google Gemini 2.5 Flash |
| Embeddings | Gemini Embedding 001 |
| RAG | Custom RAG Pipeline |
| Vector Database | Qdrant Cloud |
| Retrieval | Semantic Search, Lexical Search, Hybrid Retrieval |
| Ranking | Reciprocal Rank Fusion (RRF) |
| Backend | Next.js Route Handlers |
| Integrations | GitHub API, LeetCode, Resend |
| Deployment | Vercel |
| Version Control | Git, GitHub |

---

## Project Structure

```text
harshal-ai-portfolio/
│
├── public/
│   ├── favicon.svg
│   └── Gen_AI_Resume.pdf
│
├── scripts/
│   ├── ingest-rag.mjs
│   └── evaluate-rag.mjs
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/
│   │   │   │   └── route.ts
│   │   │   ├── contact/
│   │   │   │   └── route.ts
│   │   │   ├── github/
│   │   │   │   └── route.ts
│   │   │   ├── health/
│   │   │   │   └── route.ts
│   │   │   └── leetcode/
│   │   │       └── route.ts
│   │   │
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │
│   ├── data/
│   │   └── portfolioData.ts
│   │
│   └── lib/
│       ├── knowledgeBase.ts
│       └── rag/
│           ├── config.ts
│           ├── documents.ts
│           ├── lexical.ts
│           ├── qdrant.ts
│           ├── queryPrep.ts
│           └── retriever.ts
│
├── .env.example
├── .gitignore
├── package.json
├── next.config.ts
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js and npm.
- Google Gemini API key.
- Qdrant Cloud account and collection.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Harshal2605-M/harshal-ai-portfolio.git

cd harshal-ai-portfolio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root using `.env.example` as a reference.

Example configuration:

```env
# Google Gemini
GEMINI_API_KEY=your_gemini_api_key

# Qdrant Cloud
QDRANT_URL=your_qdrant_cloud_url
QDRANT_API_KEY=your_qdrant_api_key

# GitHub Integration
GITHUB_USERNAME=your_github_username
GITHUB_TOKEN=your_github_token

# LeetCode Integration
LEETCODE_USERNAME=your_leetcode_username

# Resend Contact Form
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=your_verified_sender_email
CONTACT_TO_EMAIL=your_contact_email
```

Configure the credentials required by the features you intend to use.

**Never commit `.env.local` or expose API keys in client-side code.**

---

## RAG Setup

### 1. Validate Portfolio Documents

```bash
npm run rag:check
```

This validates the canonical portfolio data and previews the generated document chunks.

### 2. Ingest Documents into Qdrant

```bash
npm run rag:ingest
```

This process:

1. Reads the canonical portfolio information.
2. Generates document chunks.
3. Creates embeddings using Gemini.
4. Uploads vectors to Qdrant Cloud.

Run ingestion whenever the indexed portfolio information changes.

---

## Testing and Evaluation

Run the evaluation suite:

```bash
npm run rag:eval
```

Supported evaluation modes:

```bash
node scripts/evaluate-rag.mjs --mode=fallback

node scripts/evaluate-rag.mjs --mode=live

node scripts/evaluate-rag.mjs --mode=retrieval
```

Run repeated consistency tests:

```bash
node scripts/evaluate-rag.mjs --mode=fallback --runs=3
```

The evaluation framework checks:

- Retrieval relevance and coverage.
- Project information coverage.
- Answer accuracy and grounding.
- Source attribution.
- Hallucination-related assertions.
- Response consistency.

For live evaluation, configure valid Gemini and Qdrant credentials.

---

## Running Locally

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### Production Build

```bash
npx tsc --noEmit

npm run build

npm run start
```

---

## Deployment

The portfolio is deployed using **Vercel**, with source code maintained in GitHub.

### Vercel Deployment Steps

1. Connect the GitHub repository to Vercel.
2. Configure the required environment variables in Vercel Project Settings.
3. Select the production branch (`main`).
4. Deploy the application.
5. Verify the deployment and test the portfolio features.

### Updating the RAG Knowledge Base

The portfolio uses `src/data/portfolioData.ts` as the canonical source for portfolio information.

When updating indexed portfolio information:

1. Update `src/data/portfolioData.ts`.
2. Run `npm run rag:check`.
3. Run `npm run rag:ingest` to synchronize the Qdrant Cloud collection.
4. Commit and push the changes to GitHub.
5. Verify the new Vercel deployment.

**Note:** Updating the application code does not automatically synchronize the external Qdrant collection. Re-ingestion is required when indexed portfolio content changes.

---

## Security and Reliability

- Environment-based API credential management.
- Server-side API integrations.
- Input validation on API endpoints.
- Rate limiting on the chat endpoint.
- Retrieved-context-based answer generation.
- Handling of unsupported and out-of-scope questions.
- Gemini timeout and service-error handling.
- Deterministic fallback generation.
- Lexical retrieval fallback.
- Automated RAG evaluation.
- Git exclusions for environment files and generated evaluation reports.

### Known Limitations

- Live Gemini requests may experience upstream 503 errors or timeouts.
- Fallback generation is less flexible than live LLM generation.
- Automated evaluation uses structured assertions and does not provide a complete semantic assessment of every response.
- Production-scale load testing and browser-based end-to-end validation are separate from the completed RAG evaluation suite.

---

## Author

### Harshal Mahajan

**AI & Generative AI Developer**

Interested in building intelligent applications using Artificial Intelligence, Generative AI, Agentic AI, Machine Learning, and Retrieval-Augmented Generation.

**Connect with me:**

- GitHub: [Harshal2605-M](https://github.com/Harshal2605-M)
- LinkedIn: https://www.linkedin.com/in/harshal260105/
- LeetCode: [Harshal2613](https://leetcode.com/u/Harshal2613/)

---

<p align="center">
  <strong>Built with curiosity, experimentation, and a passion for AI.</strong>
</p>
