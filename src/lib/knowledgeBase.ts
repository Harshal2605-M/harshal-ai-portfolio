import {
  ABOUT_INTERESTS,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  FEATURED_PROJECTS,
  PERSONAL_INFO,
  SKILL_CATEGORIES,
  type ProjectItem,
} from '../data/portfolioData';
import { buildPortfolioRagChunks, type RagDocumentChunk } from './rag/documents';
import type { RetrievedRagChunk } from './rag/qdrant';
import { prepareRetrievalQuery, type ValidatedChatTurn } from './rag/queryPrep';

export type KnowledgeChunk = RagDocumentChunk;

export const KNOWLEDGE_CHUNKS: KnowledgeChunk[] = buildPortfolioRagChunks();

const STOP_WORDS = new Set([
  'harshal',
  'mahajan',
  'his',
  'him',
  'he',
  'the',
  'a',
  'an',
  'is',
  'are',
  'was',
  'were',
  'what',
  'which',
  'who',
  'where',
  'when',
  'how',
  'tell',
  'me',
  'about',
  'give',
  'does',
  'do',
  'did',
  'has',
  'have',
  'in',
  'on',
  'of',
  'for',
  'to',
  'and',
  'or',
  'with',
]);

function tokenize(text: string): Set<string> {
  return new Set(text.toLowerCase().match(/[a-z0-9]+/g) ?? []);
}

export function lexicalRetrieveChunks(
  query: string,
  history: ValidatedChatTurn[] = [],
  topK = 4
): RetrievedRagChunk[] {
  const prepared = prepareRetrievalQuery(query, history);
  const queryTokens = tokenize(prepared.standaloneQuery);
  const lowerStandalone = prepared.standaloneQuery.toLowerCase();

  let candidates = KNOWLEDGE_CHUNKS;
  if (prepared.filter?.project_number) {
    const projectChunks = candidates.filter(
      (c) => c.project_number === prepared.filter?.project_number
    );
    if (projectChunks.length > 0) {
      candidates = projectChunks;
    }
  } else if (prepared.filter?.category) {
    const categoryChunks = candidates.filter((c) => c.category === prepared.filter?.category);
    if (categoryChunks.length > 0) {
      candidates = categoryChunks;
    }
  } else if (/\b(intern|internship|internships)\b/i.test(lowerStandalone)) {
    const expChunks = candidates.filter((c) => c.category === 'experience');
    if (expChunks.length > 0) {
      candidates = expChunks;
    }
  }

  const scored = candidates.map((chunk) => {
    const chunkTokens = tokenize(`${chunk.title} ${chunk.content}`);
    let keywordScore = 0;

    for (const kw of chunk.keywords) {
      const kwTokens = kw.toLowerCase().match(/[a-z0-9]+/g) ?? [];
      if (kwTokens.length === 0) continue;
      if (kwTokens.length === 1) {
        if (queryTokens.has(kwTokens[0])) keywordScore += 3;
      } else {
        const phraseRe = new RegExp(`\\b${kwTokens.join('\\s+')}\\b`, 'i');
        if (phraseRe.test(lowerStandalone)) keywordScore += 4;
      }
    }

    let overlapScore = 0;
    for (const token of queryTokens) {
      if (
        !STOP_WORDS.has(token) &&
        (token.length >= 3 || token === 'ai' || token === 'ml' || token === 'c') &&
        chunkTokens.has(token)
      ) {
        overlapScore += 1;
      }
    }

    const totalScore = keywordScore + overlapScore;
    return { chunk, totalScore };
  });

  scored.sort((a, b) => b.totalScore - a.totalScore);

  const maxPossible = Math.max(1, scored[0]?.totalScore ?? 1);
  return scored
    .filter((item) => item.totalScore >= 2)
    .slice(0, topK)
    .map(({ chunk, totalScore }) => ({
      document_id: chunk.document_id,
      title: chunk.title,
      category: chunk.category,
      project_number: chunk.project_number,
      source_file: chunk.source_file,
      status: chunk.status,
      last_updated: chunk.last_updated,
      chunk_index: chunk.chunk_index,
      total_chunks: chunk.total_chunks,
      content: chunk.content,
      score: Number((totalScore / (maxPossible + 2)).toFixed(3)),
    }));
}

function formatProjectReply(project: ProjectItem, focusQuery: string): string {
  const q = focusQuery.toLowerCase();
  const statusLine =
    project.number === '03'
      ? 'IN PROGRESS — M1–M5 completed; M6 database integration planned'
      : project.status;

  if (/\b(arch|pipeline|workflow|flow|steps?|how\s+does)\b/.test(q)) {
    return [
      `**Project ${project.number} — ${project.name} (Architecture)** *(${statusLine})*`,
      ...project.architecture.map(
        (step, idx) => `- **${idx + 1}. ${step.label}** *(${step.tag})*: ${step.detail}`
      ),
    ].join('\n');
  }

  if (/\b(tech|stack|tools?|libraries|framework|use|built\s+with)\b/.test(q)) {
    return [
      `**Project ${project.number} — ${project.name} (Tech Stack)** *(${statusLine})*`,
      `- **Technologies**: ${project.technologies.map((t) => `\`${t}\``).join(', ')}`,
      `- **Category**: ${project.category}`,
      ...(project.githubUrl ? [`- **GitHub**: ${project.githubUrl}`] : []),
      ...(project.liveDemoUrl ? [`- **Live Demo**: ${project.liveDemoUrl}`] : []),
    ].join('\n');
  }

  return [
    `**Project ${project.number} — ${project.name}** *(${statusLine})*`,
    `- **Overview**: ${project.description}`,
    `- **Technologies**: ${project.technologies.map((t) => `\`${t}\``).join(', ')}`,
    `- **Key Highlights**: ${project.highlights.slice(0, 4).join('; ')}`,
    ...(project.githubUrl ? [`- **GitHub**: ${project.githubUrl}`] : []),
    ...(project.liveDemoUrl ? [`- **Live Demo**: ${project.liveDemoUrl}`] : []),
  ].join('\n');
}

const UNLISTED_ATTRIBUTE_RE =
  /\b(cgpa|gpa|sgpa|marks|percentage|scorecard|salary|ctc|compensation|age|birth\w*|dob|address|home\s+address|hobby|hobbies|married|marital|parents?|family)\b/i;

function canChunksAnswerQuery(
  query: string,
  chunks: Pick<RetrievedRagChunk, 'title' | 'content'>[]
): boolean {
  if (chunks.length === 0 || UNLISTED_ATTRIBUTE_RE.test(query)) {
    return false;
  }

  const meaningfulTokens = Array.from(tokenize(query)).filter(
    (t) => t.length >= 3 && !STOP_WORDS.has(t)
  );
  if (meaningfulTokens.length === 0) {
    return true;
  }

  const combinedText = chunks
    .map((c) => `${c.title} ${c.content}`)
    .join(' ')
    .toLowerCase();
  const chunkTokenSet = tokenize(combinedText);

  return meaningfulTokens.some((token) => chunkTokenSet.has(token));
}

function formatAnswerFromChunks(
  chunks: Pick<RetrievedRagChunk, 'title' | 'content'>[]
): string {
  return [
    '**Verified Portfolio Context**',
    ...chunks.slice(0, 3).map((chunk) => {
      const summaryLines = chunk.content
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 4)
        .join(' · ');
      return `- **${chunk.title}**: ${summaryLines}`;
    }),
  ].join('\n');
}

export function buildDemoAnswer(
  query: string,
  chunks: Pick<RetrievedRagChunk, 'title' | 'content'>[] = [],
  history: ValidatedChatTurn[] = []
): string {
  const trimmed = query.trim();
  const q = trimmed.toLowerCase();

  // Greetings
  if (/^(hi|hello|hey|hii+|hola|namaste|good\s+(morning|afternoon|evening))[\s!.,?]*$/i.test(q)) {
    return [
      "Hi! I'm **ASK HARSHAL AI**.",
      "I can help you explore Harshal Mahajan's verified portfolio:",
      `- **Projects (${FEATURED_PROJECTS.length})**: Enterprise AI Code Assistant, Multimodal Agentic AI, MLPilot (In Progress), Power BI MCP AI Analyst, Azure Demand Forecasting, and Basket Lane`,
      '- **Internships**: CloudinnTech (AI & Cloud) and Infosys Springboard (AI)',
      '- **Skills & Credentials**: Technical stack, Education, Certifications, GitHub & LeetCode',
    ].join('\n');
  }

  if (UNLISTED_ATTRIBUTE_RE.test(trimmed)) {
    return [
      '**Verified Portfolio Scope**',
      `- That specific detail is not listed in Harshal Mahajan's verified portfolio data.`,
      `- **Available Topics**: 6 Featured AI/ML Projects (including MLPilot, Power BI MCP AI Analyst, Basket Lane, Azure Demand Forecasting, Multimodal Agent, Enterprise AI Code Assistant), CloudinnTech & Infosys Springboard internships, Technical Skills, Education, and Certifications.`,
    ].join('\n');
  }

  const prepared = prepareRetrievalQuery(trimmed, history);

  // Specific project match (including follow-ups resolved via history)
  if (prepared.resolvedProjectNumber) {
    const project = FEATURED_PROJECTS.find(
      (p) => p.number === prepared.resolvedProjectNumber
    );
    if (project) {
      return formatProjectReply(project, trimmed);
    }
  }

  // Projects overview (all 6 canonical projects)
  if (/\b(projects?|built|interesting|portfolio|work)\b/.test(q)) {
    return [
      `**Harshal's Featured Projects (${FEATURED_PROJECTS.length})**`,
      ...FEATURED_PROJECTS.map((p) => {
        const statusTag =
          p.number === '03'
            ? 'In Progress · M1–M5 done, M6 planned'
            : p.status === 'IN PROGRESS'
              ? 'In Progress'
              : 'Complete';
        return `- **${p.number} — ${p.name}** *(${statusTag})*: ${p.category} (${p.technologies.slice(0, 5).map((t) => `\`${t}\``).join(', ')})`;
      }),
    ].join('\n');
  }

  // Broad AI/ML experience (covers both internships & AI/ML projects) vs internship-specific
  if (
    /\bexperience\b/.test(q) &&
    /\b(ai|ml|machine\s+learning|generative|genai|rag|agentic|data)\b/.test(q) &&
    !/\b(intern|internship|internships|cloudinntech|infosys|springboard)\b/.test(q)
  ) {
    return [
      '**AI & ML Experience**',
      ...EXPERIENCES.map(
        (exp) =>
          `- **Internship — ${exp.company} (${exp.role})** *(${exp.period})*: ${exp.highlights.slice(0, 2).join(' ')}`
      ),
      `- **Applied AI/ML Projects (${FEATURED_PROJECTS.length})**: ${FEATURED_PROJECTS.map((p) =>
        p.number === '03'
          ? `${p.name} (In Progress · M1–M5 done, M6 planned)`
          : `${p.name} (${p.status === 'IN PROGRESS' ? 'In Progress' : 'Complete'})`
      ).join(', ')}`,
    ].join('\n');
  }

  if (/\b(intern|internship|internships|experience|cloudinntech|infosys|springboard)\b/.test(q)) {
    return [
      '**Internship Experience**',
      ...EXPERIENCES.map(
        (exp) =>
          `- **${exp.company} — ${exp.role}** *(${exp.period})*: ${exp.highlights.slice(0, 2).join(' ')}`
      ),
    ].join('\n');
  }

  if (/\b(tech|stack|skill|skills|tools|language|languages)\b/.test(q)) {
    return [
      '**Technical Skills**',
      ...SKILL_CATEGORIES.map(
        (cat) => `- **${cat.title}**: ${cat.skills.map((s) => `\`${s}\``).join(', ')}`
      ),
    ].join('\n');
  }

  if (/\b(education|educational|college|degree|study|university|pvgcoet)\b/.test(q)) {
    return [
      '**Education**',
      `- **Degree**: ${EDUCATION.degree} in ${EDUCATION.major} (\`${EDUCATION.period}\`)`,
      `- **Institution**: ${EDUCATION.institution}, ${PERSONAL_INFO.location}`,
    ].join('\n');
  }

  if (/\b(certif|certificate|certificates|certifications|credential|credentials)\b/.test(q)) {
    return [
      '**Certifications**',
      ...CERTIFICATIONS.map((c) => `- **${c.title}** *(${c.issuer})* — ${c.url}`),
    ].join('\n');
  }

  if (/\b(contact|email|phone|linkedin|github|hire|reach)\b/.test(q)) {
    return [
      '**Contact Harshal Mahajan**',
      `- **Email**: ${PERSONAL_INFO.email}`,
      `- **Phone**: ${PERSONAL_INFO.phone}`,
      `- **Location**: ${PERSONAL_INFO.location}`,
      `- **LinkedIn**: ${PERSONAL_INFO.linkedinUrl}`,
      `- **GitHub**: ${PERSONAL_INFO.githubUrl}`,
      `- **LeetCode**: ${PERSONAL_INFO.leetcodeUrl}`,
    ].join('\n');
  }

  if (/\b(leetcode|dsa|coding)\b/.test(q)) {
    return [
      '**Competitive Coding & DSA**',
      `- **LeetCode**: ${PERSONAL_INFO.leetcodeUrl}`,
      '- Live solved stats, difficulty breakdown, and 1-year submission calendar are displayed in **Chapter 05 — Code Activity**.',
    ].join('\n');
  }

  // Areas of expertise / focus domains
  if (/\b(expertise|focus|specializ\w*|areas?|domains?)\b/.test(q)) {
    return [
      '**Harshal Mahajan — Areas of Expertise**',
      `- **Role**: ${PERSONAL_INFO.role}`,
      `- **Core Focus Areas**: ${ABOUT_INTERESTS.join(', ')}`,
      ...SKILL_CATEGORIES.map(
        (cat) => `- **${cat.title}**: ${cat.skills.map((s) => `\`${s}\``).join(', ')}`
      ),
    ].join('\n');
  }

  // Profile / professional introduction / general "Tell me about Harshal"
  if (
    /\b(about|who\s+is|harshal|mahajan|intro|introduction|bio|background|summary|profile|overview|yourself|himself)\b/.test(
      q
    )
  ) {
    return [
      `**${PERSONAL_INFO.name} — ${PERSONAL_INFO.role}** *(${PERSONAL_INFO.location})*`,
      `- **Introduction**: ${PERSONAL_INFO.intro}`,
      `- **Education**: ${EDUCATION.degree} in ${EDUCATION.major} at ${EDUCATION.institution} (\`${EDUCATION.period}\`)`,
      `- **Core Focus Areas**: ${ABOUT_INTERESTS.join(', ')}`,
      `- **Experience & Projects**: ${EXPERIENCES.length} internships (${EXPERIENCES.map((e) => e.company).join(' & ')}) and ${FEATURED_PROJECTS.length} featured projects across RAG, Agentic AI, BI/MCP, and Cloud ML`,
      `- **Availability**: ${PERSONAL_INFO.availability}`,
    ].join('\n');
  }

  // Synthesize from retrieved chunks when available and relevant
  if (canChunksAnswerQuery(trimmed, chunks)) {
    return formatAnswerFromChunks(chunks);
  }

  return [
    '**Verified Portfolio Scope**',
    `- That specific detail is not listed in Harshal Mahajan's verified portfolio data.`,
    `- **Available Topics**: 6 Featured AI/ML Projects (including MLPilot, Power BI MCP AI Analyst, Basket Lane, Azure Demand Forecasting, Multimodal Agent, Enterprise AI Code Assistant), CloudinnTech & Infosys Springboard internships, Technical Skills, Education, and Certifications.`,
  ].join('\n');
}
