export interface ChapterItem {
  id: string;
  number: string;
  label: string;
}

export interface SkillCategory {
  id: string;
  code: string;
  title: string;
  description: string;
  skills: string[];
}

export interface ArchitectureStep {
  id: string;
  label: string;
  detail: string;
  tag: string;
}

export interface ProjectItem {
  number: string;
  name: string;
  category: string;
  status: string;
  description: string;
  technologies: string[];
  highlights: string[];
  architecture: ArchitectureStep[];
  githubUrl?: string;
  liveDemoUrl?: string;
}

export interface ExperienceItem {
  number: string;
  company: string;
  role: string;
  period: string;
  highlights: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  category: string;
}

export const CHAPTERS: ChapterItem[] = [
  { id: 'home', number: '00', label: 'HOME' },
  { id: 'about', number: '01', label: 'ABOUT' },
  { id: 'stack', number: '02', label: 'STACK' },
  { id: 'projects', number: '03', label: 'PROJECTS' },
  { id: 'experience', number: '04', label: 'EXPERIENCE' },
  { id: 'activity', number: '05', label: 'CODE ACTIVITY' },
  { id: 'assistant', number: '06', label: 'AI ASSISTANT' },
  { id: 'contact', number: '07', label: 'CONTACT' },
];

export const PERSONAL_INFO = {
  name: 'HARSHAL MAHAJAN',
  role: 'AI & GENERATIVE AI DEVELOPER',
  headlineTop: 'Building Intelligence.',
  headlineBottom: 'Engineering Possibilities.',
  intro:
    'I build intelligent applications powered by Generative AI, Agentic Systems, Retrieval-Augmented Generation, and Machine Learning.',
  location: 'Pune, India',
  educationShort: 'Currently pursuing B.E. in Artificial Intelligence & Data Science',
  availability: 'OPEN TO AI / GENAI ROLES & COLLABORATION',
  email: 'harshalsmahajan05@gmail.com',
  phone: '+91 8668916598',
  linkedinUrl: process.env.NEXT_PUBLIC_LINKEDIN_URL || 'https://www.linkedin.com/in/harshal260105/',
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com/Harshal2605-M',
  githubUsername: process.env.NEXT_PUBLIC_GITHUB_USERNAME || 'Harshal2605-M',
  leetcodeUrl: process.env.NEXT_PUBLIC_LEETCODE_URL || 'https://leetcode.com/u/Harshal2613/',
  leetcodeUsername: process.env.NEXT_PUBLIC_LEETCODE_USERNAME || 'Harshal2613',
};

export const ABOUT_INTERESTS = [
  'Generative AI',
  'Large Language Models',
  'Agentic AI',
  'Retrieval-Augmented Generation',
  'Machine Learning',
  'Data Engineering',
  'Intelligent Automation',
];

export const JOURNEY_TIMELINE = [
  {
    period: 'AUG 2023 – PRESENT',
    title: 'B.E. in Artificial Intelligence & Data Science',
    place: "Pune Vidhyarthi Griha's College of Engineering and Technology",
    summary:
      'Focused on Generative AI application development, RAG pipelines, ML/data lifecycle, and cloud data engineering.',
  },
  {
    period: 'OCT 2025 – NOV 2025',
    title: 'Artificial Intelligence Intern',
    place: 'Infosys Springboard · Remote',
    summary:
      'Executed end-to-end data science workflows, time-series forecasting (RMSE, MAE, MAPE), Azure ETL pipelines, and Power BI dashboards.',
  },
  {
    period: 'JAN 2026 – JUN 2026',
    title: 'AI & Cloud Intern',
    place: 'CloudinnTech · Remote',
    summary:
      'Built multi-step n8n AI automation workflows, webhook-based AI chatbots, REST API integrations, and JSON-driven response systems.',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'genai',
    code: '01 / GENAI',
    title: 'GENERATIVE AI',
    description: 'Designing grounded retrieval pipelines, multi-step agent graphs, and LLM observability.',
    skills: [
      'RAG',
      'LLMs',
      'Embeddings',
      'Semantic Search',
      'Qdrant',
      'Gemini API',
      'LangChain',
      'LangGraph',
      'LangSmith',
      'Prompt Engineering',
    ],
  },
  {
    id: 'programming',
    code: '02 / CORE',
    title: 'PROGRAMMING',
    description: 'Strongly typed, algorithmic, and data-centric programming foundations.',
    skills: ['Python', 'SQL', 'C', 'C++', 'Java'],
  },
  {
    id: 'ml',
    code: '03 / ML & DATA',
    title: 'MACHINE LEARNING',
    description: 'Statistical modeling, time-series forecasting, feature engineering, and visual analytics.',
    skills: ['Scikit-learn', 'Pandas', 'NumPy', 'TensorFlow', 'Matplotlib', 'Seaborn'],
  },
  {
    id: 'cloud',
    code: '04 / CLOUD',
    title: 'CLOUD & DATA',
    description: 'Scalable lakehouse architectures, ETL orchestration, and distributed Spark processing.',
    skills: ['Azure Data Factory', 'Azure Databricks', 'Azure Data Lake Gen2', 'PySpark'],
  },
  {
    id: 'development',
    code: '05 / SYSTEMS',
    title: 'DEVELOPMENT',
    description: 'Full-stack APIs, containerized deployment, workflow automation, and BI reporting.',
    skills: ['React', 'Flask', 'FastAPI', 'Docker', 'REST APIs', 'Git', 'GitHub', 'n8n', 'Power BI'],
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    number: '01',
    name: 'ENTERPRISE AI CODE ASSISTANT',
    category: 'Retrieval-Augmented Generation',
    status: 'IN PROGRESS',
    description:
      'Full-stack RAG application enabling natural-language queries over enterprise PDF documents with a Flask backend and React + Vite frontend, extending toward repository-level code-aware RAG.',
    technologies: [
      'Python',
      'Flask',
      'React',
      'Google Gemini API',
      'Qdrant',
      'Sentence Transformers',
    ],
    highlights: [
      'BGE-base 768-dimensional embeddings',
      'Qdrant semantic search & Top-30 retrieval',
      'BGE Cross-Encoder reranking',
      'Engineered prompts & conversation memory',
      'Grounded multi-turn LLM responses',
      'Code-aware repository RAG (in progress)',
    ],
    architecture: [
      { id: 'pdf', label: 'PDF Documents', detail: 'Enterprise PDFs & repository sources', tag: 'INGEST' },
      { id: 'extract', label: 'Extraction', detail: 'Structured text & metadata parsing', tag: 'PARSE' },
      { id: 'chunk', label: 'Chunking', detail: 'Context-preserving semantic splits', tag: 'SPLIT' },
      { id: 'embed', label: 'BGE-base (768d)', detail: 'Sentence Transformers 768-dim embeddings', tag: 'ENCODE' },
      { id: 'qdrant', label: 'Qdrant', detail: 'Vector database semantic search', tag: 'INDEX' },
      { id: 'top30', label: 'Top-30 Retrieval', detail: 'Broad dense candidate recall', tag: 'RECALL' },
      { id: 'rerank', label: 'BGE Cross-Encoder', detail: 'Fine-grained relevance reranking', tag: 'RANK' },
      { id: 'gemini', label: 'Gemini', detail: 'Engineered prompts + conversation memory', tag: 'GENERATE' },
      { id: 'answer', label: 'Grounded Answer', detail: 'Multi-turn grounded response', tag: 'OUTPUT' },
    ],
    githubUrl: '',
    liveDemoUrl: '',
  },
  {
    number: '02',
    name: 'MULTIMODAL AGENTIC AI APPLICATION',
    category: 'Agentic AI / Multimodal AI',
    status: 'COMPLETE',
    description:
      'Multimodal AI agent processing text, PDFs, images, audio, and YouTube content via FastAPI and LangGraph orchestration, containerized with Docker and evaluated in LangSmith.',
    technologies: [
      'Python',
      'FastAPI',
      'LangChain',
      'LangGraph',
      'LangSmith',
      'Groq',
      'Gemini',
      'Docker',
      'PyMuPDF',
      'Tesseract OCR',
      'Faster-Whisper',
    ],
    highlights: [
      'Text, PDF, image, audio & YouTube inputs',
      'Planner-validator-executor LangGraph workflow',
      'LLM provider fallback (Groq with Gemini backup)',
      'PyMuPDF, Tesseract OCR & Faster-Whisper STT',
      'YouTube transcript extraction',
      'Docker containerization & deployment',
      'LangSmith tracing & LLM application evals',
    ],
    architecture: [
      { id: 'input', label: 'User Input', detail: 'Text, PDF, Image, Audio, or YouTube URL', tag: 'MODALITIES' },
      { id: 'planner', label: 'Planner', detail: 'LangGraph task decomposition & routing', tag: 'PLAN' },
      { id: 'executor', label: 'Executor', detail: 'PyMuPDF, Tesseract OCR, Faster-Whisper & Groq/Gemini', tag: 'EXECUTE' },
      { id: 'validator', label: 'Validator', detail: 'Output verification & Gemini backup fallback', tag: 'VALIDATE' },
      { id: 'response', label: 'Response', detail: 'LangSmith traced & evaluated via FastAPI + Docker', tag: 'DELIVER' },
    ],
    githubUrl: '',
    liveDemoUrl: '',
  },
  {
    number: '03',
    name: 'AZURE DEMAND FORECASTING & CAPACITY OPTIMIZATION',
    category: 'Cloud Data Engineering / Machine Learning',
    status: 'COMPLETE',
    description:
      'End-to-end cloud demand forecasting system using a Medallion (Bronze-Silver-Gold) architecture across Azure Data Factory, Databricks, and Data Lake Gen2, unifying Snowflake, GCP, and REST API data.',
    technologies: ['Azure Data Factory', 'Azure Databricks', 'Azure Data Lake Gen2', 'PySpark', 'Power BI'],
    highlights: [
      'Medallion (Bronze-Silver-Gold) architecture',
      'Multi-source ETL (Snowflake, GCP, REST APIs)',
      'PySpark region & service KPIs (compute/storage)',
      'Prophet, XGBoost, Random Forest, Holt-Winters, ARIMA',
      'Automated MAPE-based daily & 12-month selection',
      'Four Power BI dashboards with drill-through',
    ],
    architecture: [
      { id: 'sources', label: 'Multi-Source Data', detail: 'Snowflake, GCP & REST APIs via Data Factory', tag: 'INGEST' },
      { id: 'bronze', label: 'Bronze Layer', detail: 'Raw immutable data in Data Lake Gen2', tag: 'RAW' },
      { id: 'silver', label: 'Silver Layer', detail: 'PySpark cleansing & schema alignment', tag: 'CLEAN' },
      { id: 'gold', label: 'Gold Layer', detail: 'Databricks KPIs (usage, peak, demand index, WoW)', tag: 'CURATE' },
      { id: 'models', label: 'Model Tournament', detail: 'Prophet, XGBoost, RF, Holt-Winters, ARIMA', tag: 'FORECAST' },
      { id: 'mape', label: 'MAPE Selection', detail: 'Automated daily & 12-month model selection', tag: 'OPTIMIZE' },
      { id: 'powerbi', label: '4 Power BI Dashboards', detail: 'Cloud Summary, Regional, Compute & Storage', tag: 'VISUALIZE' },
    ],
    githubUrl: '',
    liveDemoUrl: '',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    number: '01',
    company: 'CLOUDINNTECH',
    role: 'AI & Cloud Intern · Remote',
    period: 'January 2026 – June 2026',
    highlights: [
      'AI-powered multi-step automation workflows using n8n',
      'AI chatbot systems on a webhook-based architecture',
      'JSON-driven response generation & REST API integrations',
      'Cross-functional delivery of scalable AI workflows',
    ],
  },
  {
    number: '02',
    company: 'INFOSYS SPRINGBOARD',
    role: 'Artificial Intelligence Intern · Remote',
    period: 'October 2025 – November 2025',
    highlights: [
      'End-to-end data science workflows & EDA',
      'Time-series forecasting evaluated with RMSE, MAE & MAPE',
      'Scalable ETL with Azure Data Factory, Databricks, Data Lake Gen2 & PySpark',
      'Interactive Power BI dashboards for business decisions',
    ],
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Engineering',
  major: 'Artificial Intelligence & Data Science',
  institution: "Pune Vidhyarthi Griha's College of Engineering and Technology",
  period: 'Aug 2023 – Present',
};

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'CloudinnTech AI & Cloud Internship Certificate',
    issuer: 'CloudinnTech',
    category: 'INTERNSHIP',
  },
  {
    title: 'Infosys Springboard AI Internship Certificate',
    issuer: 'Infosys Springboard',
    category: 'INTERNSHIP',
  },
  {
    title: 'Artificial Intelligence Certification',
    issuer: 'Verified Credential',
    category: 'AI',
  },
  {
    title: 'Basic Python Certification',
    issuer: 'Verified Credential',
    category: 'PROGRAMMING',
  },
];

export const AI_EXAMPLE_QUESTIONS = [
  'What Generative AI projects has Harshal built?',
  'Explain his RAG architecture.',
  'What technologies does he use?',
  'Tell me about his internship experience.',
  'What is his experience with LangGraph?',
  'What makes his projects interesting?',
];
