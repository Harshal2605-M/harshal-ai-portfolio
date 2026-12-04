export interface KnowledgeChunk {
  id: string;
  title: string;
  keywords: string[];
  content: string;
}

export const KNOWLEDGE_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'profile',
    title: 'Profile & Education',
    keywords: [
      'harshal',
      'mahajan',
      'pune',
      'education',
      'college',
      'degree',
      'student',
      'about',
      'email',
      'contact',
      'linkedin',
      'github',
    ],
    content:
      "Harshal Mahajan is an AI & Generative AI Developer based in Pune, India. He is pursuing a Bachelor of Engineering in Artificial Intelligence & Data Science at Pune Vidhyarthi Griha's College of Engineering and Technology (Aug 2023 – Present). His interests include Generative AI, Large Language Models, Agentic AI, Retrieval-Augmented Generation, Machine Learning, Data Engineering, and Intelligent Automation. Contact: harshalsmahajan05@gmail.com | +91 8668916598 | LinkedIn: https://www.linkedin.com/in/harshal260105/ | GitHub: https://github.com/Harshal2605-M | LeetCode: https://leetcode.com/u/Harshal2613/.",
  },
  {
    id: 'project_01_rag',
    title: 'Project 01: Enterprise AI Code Assistant',
    keywords: [
      'rag',
      'enterprise',
      'code',
      'assistant',
      'qdrant',
      'rerank',
      'cross-encoder',
      'bge',
      'pdf',
      'chunk',
      'flask',
      'gemini',
      'memory',
    ],
    content:
      'Project 01 — Enterprise AI Code Assistant – RAG Pipeline (Status: IN PROGRESS). Full-stack RAG application enabling natural-language queries over enterprise PDF documents using a Flask backend and React + Vite frontend. Uses PDF extraction, chunking, BGE-base 768-dimensional embeddings, Qdrant semantic search, Top-30 candidate retrieval, BGE Cross-Encoder reranking, engineered prompts, and conversation memory with Google Gemini API; currently extending toward code-aware RAG and repository-level code understanding.',
  },
  {
    id: 'project_02_agentic',
    title: 'Project 02: Multimodal Agentic AI Application',
    keywords: [
      'agent',
      'agentic',
      'multimodal',
      'langgraph',
      'langchain',
      'langsmith',
      'groq',
      'whisper',
      'ocr',
      'pymupdf',
      'tesseract',
      'youtube',
      'docker',
      'fastapi',
      'planner',
    ],
    content:
      'Project 02 — Multimodal Agentic AI Application (Category: Agentic AI / Multimodal AI). Processes text, PDFs, images, audio, and YouTube content using FastAPI and LangGraph orchestration with a planner-validator-executor workflow and LLM provider fallback (Groq with Gemini backup), plus LangSmith tracing and LLM application evals. Containerized and deployed with Docker, integrating PyMuPDF, Tesseract OCR, Faster-Whisper STT, and transcript extraction.',
  },
  {
    id: 'project_03_azure',
    title: 'Project 03: Azure Demand Forecasting & Capacity Optimization',
    keywords: [
      'azure',
      'forecast',
      'forecasting',
      'demand',
      'capacity',
      'databricks',
      'pyspark',
      'power bi',
      'medallion',
      'snowflake',
      'gcp',
      'prophet',
      'xgboost',
      'arima',
      'mape',
    ],
    content:
      'Project 03 — Azure Demand Forecasting & Capacity Optimization System (Oct 2025 – Nov 2025). Built using Medallion (Bronze-Silver-Gold) architecture across Azure Data Factory, Azure Databricks, and Azure Data Lake Gen2, unifying Snowflake, GCP, and REST API sources. PySpark feature pipelines compute region- and service-level KPIs; Prophet, XGBoost, Random Forest, Holt-Winters, and ARIMA models with automated MAPE-based selection generate daily and 12-month forecasts across four Power BI dashboards (Cloud Summary, Regional Analysis, Compute Forecast, Storage Forecast).',
  },
  {
    id: 'experience_cloudinntech',
    title: 'Experience: CloudinnTech',
    keywords: [
      'cloudinntech',
      'internship',
      'intern',
      'n8n',
      'webhook',
      'chatbot',
      'automation',
      'rest',
      'json',
    ],
    content:
      '01 — CloudinnTech (Remote): AI & Cloud Intern (January 2026 – June 2026). Key work: AI-powered multi-step automation workflows using n8n, AI chatbot systems on a webhook-based architecture, JSON-driven response generation, and REST API integrations.',
  },
  {
    id: 'experience_infosys',
    title: 'Experience: Infosys Springboard',
    keywords: [
      'infosys',
      'springboard',
      'internship',
      'intern',
      'eda',
      'data science',
      'azure',
      'power bi',
      'forecasting',
    ],
    content:
      '02 — Infosys Springboard (Remote): Artificial Intelligence Intern (October 2025 – November 2025). Key work: End-to-end data science workflows, exploratory data analysis, time-series forecasting evaluated with RMSE, MAE, and MAPE, scalable ETL with Azure Data Factory, Databricks, Data Lake Gen2, and PySpark, and Power BI dashboards.',
  },
  {
    id: 'skills',
    title: 'Technical Arsenal & Certifications',
    keywords: [
      'skills',
      'technologies',
      'stack',
      'python',
      'sql',
      'c++',
      'java',
      'react',
      'tensorflow',
      'scikit',
      'docker',
      'certifications',
      'certificate',
    ],
    content:
      'Technical Arsenal — Generative AI: RAG, LLMs, Embeddings, Semantic Search, Qdrant, Gemini API, LangChain, LangGraph, LangSmith, Prompt Engineering. Programming: Python, SQL (MySQL), C, C++, Java. Machine Learning: Scikit-learn, Pandas, NumPy, TensorFlow, Matplotlib, Seaborn. Cloud & Data: Azure Data Factory, Azure Databricks, Azure Data Lake Gen2, PySpark. Development: React, Flask, FastAPI, Docker, REST APIs, Git, GitHub, n8n, Power BI. Certifications: CloudinnTech AI & Cloud Internship Certificate, Infosys Springboard AI Internship Certificate, Artificial Intelligence Certification, Basic Python Certification.',
  },
];

export function retrieveChunks(query: string, topK = 3): KnowledgeChunk[] {
  const lowerQuery = query.toLowerCase();
  const tokens = new Set(lowerQuery.match(/[a-z0-9]+/g) ?? []);

  const scored = KNOWLEDGE_CHUNKS.map((chunk) => {
    const chunkTokens = new Set(chunk.content.toLowerCase().match(/[a-z0-9]+/g) ?? []);
    const keywordHits = chunk.keywords.reduce(
      (sum, kw) => (lowerQuery.includes(kw) ? sum + 3 : sum),
      0
    );
    let overlapHits = 0;
    for (const token of tokens) {
      if (chunkTokens.has(token)) overlapHits += 1;
    }
    return { score: keywordHits + overlapHits, chunk };
  });

  scored.sort((a, b) => b.score - a.score);
  const selected = scored.filter((item) => item.score > 0).slice(0, topK).map((i) => i.chunk);
  return selected.length > 0 ? selected : KNOWLEDGE_CHUNKS.slice(0, 2);
}

export function buildDemoAnswer(query: string, _chunks: KnowledgeChunk[]): string {
  const q = query.trim().toLowerCase();

  // Greetings
  if (/^(hi|hello|hey|hii+|hola|namaste|good\s+(morning|afternoon|evening))[\s!.,?]*$/i.test(q)) {
    return [
      "Hi! I'm **ASK HARSHAL AI**.",
      'I can help you explore Harshal Mahajan’s verified work:',
      '- **Projects**: Enterprise RAG Code Assistant, Multimodal LangGraph Agent, Azure Demand Forecasting',
      '- **Internships**: CloudinnTech (AI & Cloud) and Infosys Springboard (AI)',
      '- **Skills & Profiles**: GenAI stack, Education, Certifications, GitHub & LeetCode',
    ].join('\n');
  }

  // Projects overview
  if (
    (q.includes('project') || q.includes('built') || q.includes('interesting')) &&
    !q.includes('azure') &&
    !q.includes('rag architecture')
  ) {
    return [
      '**Harshal’s Featured AI & Data Projects**',
      '- **01 — Enterprise AI Code Assistant** *(In Progress)*: Full-stack RAG (`Flask`, `React`, `Qdrant`, `Gemini API`) with BGE-base 768d embeddings, Top-30 retrieval, BGE Cross-Encoder reranking, and conversation memory.',
      '- **02 — Multimodal Agentic AI Application**: `FastAPI` + `LangGraph` Planner-Executor-Validator agent supporting text, PDFs (`PyMuPDF`), images (`Tesseract OCR`), audio (`Faster-Whisper`), and YouTube transcripts with Groq/Gemini fallback in `Docker` & `LangSmith`.',
      '- **03 — Azure Demand Forecasting & Capacity Optimization**: Medallion (`Bronze-Silver-Gold`) ETL across `Azure Data Factory`, `Databricks`, `Data Lake Gen2`, and `PySpark`, with automated MAPE selection across 5 models and 4 `Power BI` dashboards.',
    ].join('\n');
  }

  if (q.includes('rag') || q.includes('rerank') || q.includes('qdrant')) {
    return [
      '**Enterprise AI Code Assistant — RAG Architecture** *(In Progress)*',
      '- **Ingestion**: PDF Documents → Extraction → Semantic Chunking → `BGE-base` (768d) Embeddings → `Qdrant`',
      '- **Retrieval**: Top-30 dense candidate recall followed by `BGE Cross-Encoder` reranking',
      '- **Generation**: Grounded multi-turn responses via `Google Gemini API` with engineered prompts & conversation memory',
      '- **Roadmap**: Extending toward code-aware repository-level understanding',
    ].join('\n');
  }

  if (q.includes('langgraph') || q.includes('agent') || q.includes('multimodal')) {
    return [
      '**Multimodal Agentic AI Application**',
      '- **Orchestration**: `LangGraph` **Planner → Executor → Validator → Response** workflow on `FastAPI`',
      '- **Modalities**: Text, PDFs (`PyMuPDF`), Images (`Tesseract OCR`), Audio (`Faster-Whisper`), and YouTube transcripts',
      '- **Reliability & Ops**: `Groq` with `Gemini` backup fallback, `LangSmith` tracing & LLM application evals, containerized in `Docker`',
    ].join('\n');
  }

  if (q.includes('azure') || q.includes('forecast') || q.includes('power bi') || q.includes('medallion')) {
    return [
      '**Azure Demand Forecasting & Capacity Optimization** *(Oct 2025 – Nov 2025)*',
      '- **Architecture**: Medallion (`Bronze-Silver-Gold`) ETL across `Azure Data Factory`, `Databricks`, and `Data Lake Gen2` unifying Snowflake, GCP & REST APIs',
      '- **ML Pipeline**: `PySpark` KPIs + `Prophet`, `XGBoost`, `Random Forest`, `Holt-Winters`, and `ARIMA` with automated MAPE-based selection',
      '- **Dashboards**: 4 interactive `Power BI` views (*Cloud Summary*, *Regional Analysis*, *Compute Forecast*, *Storage Forecast*)',
    ].join('\n');
  }

  if (q.includes('intern') || q.includes('experience') || q.includes('cloudinntech') || q.includes('infosys')) {
    return [
      '**Internship Experience**',
      '- **CloudinnTech — AI & Cloud Intern** *(Jan 2026 – Jun 2026 · Remote)*: Multi-step `n8n` AI automation workflows, webhook-based chatbots, REST API integrations, and JSON-driven responses.',
      '- **Infosys Springboard — Artificial Intelligence Intern** *(Oct 2025 – Nov 2025 · Remote)*: End-to-end data science workflows, EDA, time-series forecasting (`RMSE`, `MAE`, `MAPE`), Azure ETL (`Data Factory`, `Databricks`, `Data Lake Gen2`, `PySpark`), and `Power BI` dashboards.',
    ].join('\n');
  }

  if (q.includes('tech') || q.includes('stack') || q.includes('skill') || q.includes('language')) {
    return [
      '**Technical Arsenal**',
      '- **Generative AI**: RAG, LLMs, Embeddings, Semantic Search, `Qdrant`, `Gemini API`, `LangChain`, `LangGraph`, `LangSmith`, Prompt Engineering',
      '- **Programming**: `Python`, `SQL` (`MySQL`), `C`, `C++`, `Java`',
      '- **Machine Learning**: `Scikit-learn`, `Pandas`, `NumPy`, `TensorFlow`, `Matplotlib`, `Seaborn`',
      '- **Cloud & Data**: `Azure Data Factory`, `Azure Databricks`, `Azure Data Lake Gen2`, `PySpark`',
      '- **Development**: `React`, `Flask`, `FastAPI`, `Docker`, `REST APIs`, `Git`, `GitHub`, `n8n`, `Power BI`',
    ].join('\n');
  }

  if (q.includes('education') || q.includes('college') || q.includes('degree') || q.includes('study')) {
    return [
      '**Education**',
      "- **Degree**: Bachelor of Engineering in Artificial Intelligence & Data Science (`Aug 2023 – Present`)",
      "- **Institution**: Pune Vidhyarthi Griha's College of Engineering and Technology, Pune, India",
    ].join('\n');
  }

  if (q.includes('certif')) {
    return [
      '**Verified Certifications**',
      '- CloudinnTech AI & Cloud Internship Certificate',
      '- Infosys Springboard AI Internship Certificate',
      '- Artificial Intelligence Certification',
      '- Basic Python Certification',
    ].join('\n');
  }

  if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('linkedin') || q.includes('hire') || q.includes('reach')) {
    return [
      '**Contact Harshal Mahajan**',
      '- **Email**: harshalsmahajan05@gmail.com',
      '- **Phone**: +91 8668916598',
      '- **Location**: Pune, India',
      '- **LinkedIn**: https://www.linkedin.com/in/harshal260105/',
      '- **GitHub**: https://github.com/Harshal2605-M',
      '- **LeetCode**: https://leetcode.com/u/Harshal2613/',
    ].join('\n');
  }

  if (q.includes('leetcode') || q.includes('dsa') || q.includes('coding')) {
    return [
      '**Competitive Coding & DSA**',
      '- **LeetCode**: https://leetcode.com/u/Harshal2613/',
      '- Live solved stats, difficulty breakdown, and 1-year submission calendar are displayed in **Chapter 05 — Code Activity**.',
    ].join('\n');
  }

  return [
    '**Harshal Mahajan — AI & Generative AI Developer** *(Pune, India)*',
    '- **Education**: B.E. in AI & Data Science at PVGCOET (`Aug 2023 – Present`)',
    '- **Core Focus**: RAG pipelines, `LangGraph` agentic systems, `Azure` data engineering, and `n8n` AI automations',
    '- **Try asking**: *"What Generative AI projects has Harshal built?"*, *"Explain his RAG architecture"*, or *"Tell me about his internship experience"*',
  ].join('\n');
}
