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

export function buildDemoAnswer(query: string, chunks: KnowledgeChunk[]): string {
  const q = query.toLowerCase();
  if (q.includes('rag') || q.includes('rerank') || q.includes('qdrant')) {
    return "Harshal's Enterprise AI Code Assistant uses a multi-stage RAG pipeline: PDF Documents → Extraction → Chunking → BGE-base 768-dim Embeddings → Qdrant → Top-30 Retrieval → BGE Cross-Encoder Reranking → Google Gemini API → Grounded Answer with conversation memory. It is currently in progress toward code-aware repository understanding.";
  }
  if (q.includes('langgraph') || q.includes('agent') || q.includes('multimodal')) {
    return 'Harshal built a Multimodal Agentic AI Application using Python, FastAPI, LangChain, LangGraph, and LangSmith. It follows a Planner → Executor → Validator → Response workflow supporting text, PDFs, images (PyMuPDF + Tesseract OCR), audio (Faster-Whisper), and YouTube transcripts, with Groq/Gemini fallback and Docker deployment.';
  }
  if (q.includes('intern') || q.includes('experience') || q.includes('cloudinntech') || q.includes('infosys')) {
    return 'Harshal completed two remote internships: (1) AI & Cloud Intern at CloudinnTech (Jan 2026 – Jun 2026), building n8n AI automation workflows, webhook-based AI chatbots, REST API integrations, and JSON response pipelines; and (2) Artificial Intelligence Intern at Infosys Springboard (Oct 2025 – Nov 2025), working on data science workflows, EDA, time-series forecasting (RMSE, MAE, MAPE), Azure ETL, and Power BI dashboards.';
  }
  if (q.includes('tech') || q.includes('stack') || q.includes('skill')) {
    return 'His stack spans Generative AI (RAG, LLMs, Qdrant, Gemini API, LangChain, LangGraph, LangSmith), Programming (Python, SQL, C, C++, Java), Machine Learning (Scikit-learn, Pandas, NumPy, TensorFlow), Cloud & Data (Azure Data Factory, Databricks, Data Lake Gen2, PySpark), and Development (React, Flask, FastAPI, Docker, REST APIs, n8n, Power BI).';
  }

  return `Based on Harshal's verified portfolio records: ${chunks
    .slice(0, 2)
    .map((c) => c.content)
    .join(' ')}`;
}
