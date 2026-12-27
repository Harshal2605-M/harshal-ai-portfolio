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
  url: string;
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
    'I develop intelligent applications and machine learning solutions, combining Generative AI, Agentic Systems, Large Language Models, and data-driven approaches to solve practical problems.',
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
      'Vector Databases',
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
    title: 'DEVELOPMENT & TOOLS',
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
      'Developed an AI-powered knowledge assistant that enables users to interact with PDF documents through natural-language queries. Implemented a Retrieval-Augmented Generation (RAG) pipeline using BGE-base embeddings (768 dimensions) and Qdrant local persistent storage to retrieve relevant document context and generate context-aware responses using an integrated LLM.',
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
      'Developed a production-oriented multimodal AI agent that processes text, PDFs, images, audio files, and YouTube URLs. Implemented a custom LangGraph workflow with structured LLM planning, Pydantic schema validation, semantic plan validation, bounded plan repair, and deterministic multi-step tool execution. Integrated Groq as the primary LLM provider with Gemini fallback and six allowlisted tools, incorporating prompt-injection protection and controlled execution. Containerized the application using Docker and deployed it on Render.',

    technologies: [
      'Python',
      'FastAPI',
      'Pydantic',
      'LangGraph',
      'LangChain',
      'Groq',
      'Gemini',
      'PyMuPDF',
      'Tesseract OCR',
      'Faster-Whisper',
      'FFmpeg',
      'YouTube Transcript API',
      'Docker',
      'Render',
      'Pytest',
    ],

    highlights: [
      'Multimodal processing of text, PDFs, images, audio & YouTube URLs',
      'Custom LangGraph planner-validator-executor workflow',
      'Six allowlisted tools with deterministic execution',
      'Multi-step tool chaining and cross-input reasoning',
      'Groq primary LLM with Gemini fallback',
      'Pydantic schema validation and semantic plan repair',
      'Prompt-injection boundaries and secure tool execution',
      'Docker containerization and public Render deployment',
      'Automated unit and integration testing',
    ],

    architecture: [
      {
        id: 'input',
        label: 'Multimodal Input',
        detail: 'Text, PDF, Image, Audio & YouTube URL',
        tag: 'INPUT',
      },
      {
        id: 'preprocessing',
        label: 'Preprocessing',
        detail: 'PyMuPDF, Tesseract OCR, faster-whisper & transcript extraction',
        tag: 'EXTRACT',
      },
      {
        id: 'planner',
        label: 'LLM Planner',
        detail: 'Structured task planning using Groq with Gemini fallback',
        tag: 'PLAN',
      },
      {
        id: 'validator',
        label: 'Plan Validation',
        detail: 'Pydantic schemas, semantic validation & bounded repair',
        tag: 'VALIDATE',
      },
      {
        id: 'executor',
        label: 'Tool Executor',
        detail: 'LangGraph orchestration and six allowlisted tools',
        tag: 'EXECUTE',
      },
      {
        id: 'response',
        label: 'Response Composer',
        detail: 'Grounded final answers and safe execution traces',
        tag: 'DELIVER',
      },
    ],

    githubUrl: 'https://github.com/Harshal2605-M/multimodal-agent.git',
    liveDemoUrl: 'https://multimodal-agent-dv2h.onrender.com',
  },


  {
    number: '03',
    name: 'MLPILOT – AGENTIC ML EXPERIMENTATION PLATFORM',
    category: 'Agentic AI / Machine Learning',
    status: 'IN PROGRESS',

    description:
      'Building an agentic ML experimentation platform that streamlines dataset profiling, experiment planning, human-in-the-loop approvals, and machine learning workflows. Implemented a FastAPI-based dataset profiling API with automated data quality analysis and validation. Established LangChain and LangGraph agent workflow infrastructure with Groq integration and persistent PostgreSQL checkpointing. Designed and implemented a nine-model PostgreSQL database schema using SQLAlchemy and Alembic to manage experiments, plans, approvals, model runs, evaluation metrics, recommendations, model selection, and artifacts. Completed milestones M1–M5, with database integration planned for M6.',

    technologies: [
      'Python',
      'FastAPI',
      'Pandas',
      'LangChain',
      'LangGraph',
      'Groq',
      'PostgreSQL',
      'SQLAlchemy',
      'Alembic',
      'Pytest',
      'Docker',
    ],

    highlights: [
      'Automated dataset profiling and data quality analysis',
      'CSV upload API with input and file validation',
      'LangGraph-based agent workflow orchestration',
      'Persistent workflow state using PostgreSQL PostgresSaver',
      'Human-in-the-loop approval, rejection and resume functionality',
      'Nine SQLAlchemy ORM models for experiment lifecycle management',
      'Four Alembic database migrations',
      'Structured experiment, approval, training and recommendation storage',
      'Database schema and migration verification',
    ],

    architecture: [
      {
        id: 'dataset',
        label: 'Dataset Input',
        detail: 'CSV upload and target column selection',
        tag: 'INPUT',
      },
      {
        id: 'profiling',
        label: 'Dataset Profiler',
        detail: 'Pandas-based profiling, validation and data quality analysis',
        tag: 'PROFILE',
      },
      {
        id: 'agent',
        label: 'Agent Workflow',
        detail: 'LangChain, LangGraph and Groq-powered workflow foundation',
        tag: 'AGENT',
      },
      {
        id: 'approval',
        label: 'Human Approval',
        detail: 'Pause, approve, reject and resume persistent workflows',
        tag: 'HUMAN LOOP',
      },
      {
        id: 'database',
        label: 'Persistence Layer',
        detail: 'PostgreSQL, SQLAlchemy, Alembic and LangGraph checkpoints',
        tag: 'DATABASE',
      },
      {
        id: 'experiments',
        label: 'Experiment Lifecycle',
        detail: 'Experiment plans, model runs, metrics, recommendations and artifacts',
        tag: 'ML WORKFLOW',
      },
    ],

    githubUrl: 'https://github.com/Harshal2605-M/MLPilot.git',
    liveDemoUrl: '',
  },

  {
    number: '04',
    name: 'POWER BI MCP AI ANALYST',
    category: 'Generative AI / Agentic AI / Business Intelligence',
    status: 'COMPLETE',

    description:
      'Developed an AI-powered Business Intelligence Analyst that connects Microsoft Power BI and Fabric semantic models through the Model Context Protocol (MCP). Integrated Google Gemini to translate natural-language business questions into mathematically grounded DAX queries, execute them against live semantic models, and generate interactive visualizations with executive insights. Implemented dynamic schema discovery, automatic Power BI Desktop port detection, direct PBIX/PBIT model extraction, and Microsoft Fabric XMLA connectivity through a custom Express-based MCP gateway.',

    technologies: [
      'React 19',
      'TypeScript',
      'Vite',
      'Node.js',
      'Express.js',
      'Google Gemini',
      'Power BI',
      'Microsoft Fabric',
      'Power BI MCP',
      'DAX',
      'SVG Visualization',
      'Vercel',
    ],

    highlights: [
      'Natural-language business questions converted into DAX queries',
      'Power BI semantic model integration through MCP',
      'Gemini-powered DAX generation and query execution',
      'Dynamic schema discovery with strict schema grounding',
      'PBIX/PBIT file upload and semantic model extraction',
      'Automatic Power BI Desktop port discovery',
      'Microsoft Fabric XMLA endpoint connectivity',
      'Interactive SVG charts, tables and data visualizations',
      'Context-aware business questions and follow-up suggestions',
      'Custom DAX developer console with execution timing',
    ],

    architecture: [
      {
        id: 'input',
        label: 'Business Question',
        detail: 'Natural-language query from the React interface',
        tag: 'INPUT',
      },
      {
        id: 'schema',
        label: 'Schema Discovery',
        detail: 'Power BI tables, columns, data types and measures',
        tag: 'CONTEXT',
      },
      {
        id: 'llm',
        label: 'Gemini AI',
        detail: 'Grounded DAX generation using active model schema',
        tag: 'GENERATE',
      },
      {
        id: 'mcp',
        label: 'MCP Gateway',
        detail: 'Express gateway and Power BI Modeling MCP',
        tag: 'EXECUTE',
      },
      {
        id: 'model',
        label: 'Semantic Model',
        detail: 'Power BI Desktop or Microsoft Fabric XMLA',
        tag: 'QUERY',
      },
      {
        id: 'visualization',
        label: 'AI Insights',
        detail: 'Interactive SVG visualizations and executive narratives',
        tag: 'DELIVER',
      },
    ],

    githubUrl: 'https://github.com/Harshal2605-M/Power-BI-AI-Analyst',
    liveDemoUrl: 'https://power-bi-ai-analyst.vercel.app',
  },

{
  number: '05',
  name: 'AZURE DEMAND FORECASTING & CAPACITY OPTIMIZATION',
  category: 'Data Engineering / Machine Learning / Business Intelligence',
  status: 'COMPLETE',

  description:
    'Developed an end-to-end cloud demand forecasting and capacity optimization system as part of the Infosys Springboard 6.0 internship. Built automated data ingestion and transformation pipelines using Azure Data Factory, Azure Databricks, and Azure Data Lake Storage Gen2, following the Medallion Architecture (Bronze, Silver, and Gold). Integrated multi-source data from Snowflake, GCP, and REST APIs, and implemented regional compute and storage demand forecasting using Prophet, XGBoost, Random Forest, Holt-Winters, and ARIMA. Evaluated models using MAPE, selected the best-performing model for each region, and developed interactive Power BI dashboards for demand analysis and capacity planning.',

  technologies: [
    'Azure Data Factory',
    'Azure Databricks',
    'Azure Data Lake Gen2',
    'PySpark',
    'Snowflake',
    'Google Cloud Platform',
    'REST APIs',
    'Prophet',
    'XGBoost',
    'Random Forest',
    'Holt-Winters',
    'ARIMA',
    'Power BI',
  ],

  highlights: [
    'Automated multi-source data ingestion from Snowflake, GCP and REST APIs',
    'Implemented Bronze, Silver and Gold Medallion Architecture',
    'Built data cleaning, transformation and feature engineering pipelines using PySpark',
    'Forecasted compute and storage demand across Azure regions',
    'Compared five forecasting models using MAPE',
    'Selected the best-performing model for each region and service',
    'Generated daily next-month and 12-month demand forecasts',
    'Developed four interactive Power BI dashboards',
    'Enabled region-wise capacity planning and resource optimization',
  ],

  architecture: [
    {
      id: 'sources',
      label: 'Data Sources',
      detail: 'Snowflake, GCP and REST APIs',
      tag: 'INGEST',
    },
    {
      id: 'bronze',
      label: 'Bronze Layer',
      detail: 'Raw data ingestion and schema-aligned storage',
      tag: 'RAW',
    },
    {
      id: 'silver',
      label: 'Silver Layer',
      detail: 'Data cleaning, integration and feature engineering with PySpark',
      tag: 'TRANSFORM',
    },
    {
      id: 'gold',
      label: 'Gold Layer',
      detail: 'Aggregated demand tables and ML-ready datasets',
      tag: 'ANALYTICS',
    },
    {
      id: 'forecast',
      label: 'ML Forecasting',
      detail: 'Prophet, XGBoost, Random Forest, Holt-Winters and ARIMA',
      tag: 'PREDICT',
    },
    {
      id: 'dashboard',
      label: 'Power BI',
      detail: 'Cloud summary, regional analysis, compute and storage forecasts',
      tag: 'VISUALIZE',
    },
  ],

  githubUrl: 'https://github.com/Harshal2605-M/azure-demand-forecasting-harshal.git',
  liveDemoUrl: '',
},

{
  number: '06',
  name: 'BASKET LANE – AI CUSTOMER SUPPORT AGENT',
  category: 'Agentic AI / Customer Support Automation',
  status: 'COMPLETE',

  description:
    'Developed a hybrid AI-powered customer support agent for e-commerce that handles order tracking, delivery queries, and refund requests through conversational interactions in English and Hinglish. Implemented a rules-first agent architecture with deterministic Python business logic, optional LLM-based intent classification, and human-in-the-loop refund authorization. Built policy validation for order ownership, delivery status, refund eligibility, and manager approval limits, with a protected staff approval desk. Added prompt-injection protection, safe human handoff, and comprehensive automated evaluation.',

  technologies: [
    'Python',
    'FastAPI',
    'React',
    'Vite',
    'JavaScript',
    'LLM Integration',
    'Groq',
    'Google Gemini',
    'REST APIs',
    'Pytest',
    'Mutation Testing',
    'Render',
  ],

  highlights: [
    'Conversational order tracking and delivery status queries',
    'English and Hinglish customer conversations',
    'Rules-first hybrid agent architecture',
    'Optional LLM-based intent classification',
    'Deterministic refund policy and ownership validation',
    'Human approval required for every refund',
    'Protected staff approval desk with passcode authentication',
    'Prompt-injection protection and secure tool execution',
    'Automatic escalation for ambiguous and suspicious requests',
    '1,548 automated tests passed with 0 failures and 12 skipped',
    'Golden dataset evaluation: 116/116',
    'Mutation testing: 4/4 detected',
  ],

  architecture: [
    {
      id: 'customer',
      label: 'Customer Query',
      detail: 'English and Hinglish order, delivery and refund requests',
      tag: 'INPUT',
    },
    {
      id: 'agent',
      label: 'Rules-First Agent',
      detail: 'Intent extraction and optional LLM classification',
      tag: 'UNDERSTAND',
    },
    {
      id: 'policy',
      label: 'Policy Validation',
      detail: 'Python checks ownership, eligibility, amount and limits',
      tag: 'VALIDATE',
    },
    {
      id: 'approval',
      label: 'Staff Approval',
      detail: 'Protected human approval or rejection of refund requests',
      tag: 'HUMAN LOOP',
    },
    {
      id: 'execution',
      label: 'Controlled Execution',
      detail: 'Order tracking, refund handling and human handoff',
      tag: 'EXECUTE',
    },
    {
      id: 'response',
      label: 'Customer Response',
      detail: 'Status updates and support responses through FastAPI',
      tag: 'DELIVER',
    },
  ],

  githubUrl: 'https://github.com/Harshal2605-M/basket-lane-support-agent',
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
      'Built Power BI MCP AI Analyst, a natural-language BI copilot that converts business questions into Gemini-generated DAX grounded in the live semantic model.',
      'Developed an Express gateway with Power BI Desktop auto-discovery, Microsoft Fabric XMLA support, and a browser-based .pbix/.pbit data-model and DAX-measure studio.',
      'Built multi-step n8n automation workflows and webhook-based AI chatbot flows with JSON-driven responses over REST APIs.',
    ],
  },
  {
    number: '02',
    company: 'INFOSYS SPRINGBOARD',
    role: 'Artificial Intelligence Intern · Remote',
    period: 'October 2025 – November 2025',
    highlights: [
      'Built end-to-end data science workflows, including exploratory data analysis and data preprocessing.',
      'Developed scalable ETL pipelines using Azure Data Factory, Azure Databricks, Azure Data Lake Storage Gen2, and PySpark, following Medallion Architecture.',
      'Implemented and compared five time-series forecasting models: Prophet, XGBoost, Random Forest, Holt-Winters, and ARIMA, using MAPE for model evaluation.',
      'Generated regional compute and storage demand forecasts and developed four interactive Power BI dashboards for capacity planning and demand analysis.',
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
    url: 'https://drive.google.com/file/d/1sysHkoRECXnEwVaUwYWeP-MKKTZj9Oo0/view',
  },
  {
    title: 'Infosys Springboard AI Internship Certificate',
    issuer: 'Infosys Springboard',
    category: 'INTERNSHIP',
    url: 'https://drive.google.com/file/d/1z9GThjnQflRuA4V21zosaPQFHvv36N1y/view',
  },
  {
    title: 'Artificial Intelligence Certification',
    issuer: 'Verified Credential',
    category: 'AI',
    url: 'https://drive.google.com/file/d/1MqRYoZtrWIJMH8j77ANr_2fx2i2gziJC/view',
  },
  {
    title: 'Basic Python Certification',
    issuer: 'Verified Credential',
    category: 'PROGRAMMING',
    url: 'https://drive.google.com/file/d/1mZasP5hdHQBd7B4wXrjik9nc7ZMFzBe9/view',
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
