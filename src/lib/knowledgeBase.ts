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
import {
  PORTFOLIO_CHUNKS,
  STOP_WORDS,
  normalizeQueryForLexical,
  scoreChunksLexically,
  tokenizeToSet,
} from './rag/lexical';
import type { RetrievedRagChunk } from './rag/qdrant';
import {
  analyzeQueryDeterministically,
  type QueryIntent,
  type QueryPlan,
  type ValidatedChatTurn,
} from './rag/queryPrep';

export type KnowledgeChunk = RagDocumentChunk;

export const KNOWLEDGE_CHUNKS: KnowledgeChunk[] =
  PORTFOLIO_CHUNKS.length > 0 ? PORTFOLIO_CHUNKS : buildPortfolioRagChunks();

export type DemoChunkInput = Pick<RetrievedRagChunk, 'title' | 'content'> &
  Partial<
    Pick<
      RetrievedRagChunk,
      'document_id' | 'category' | 'project_number' | 'status' | 'score'
    >
  >;

export function lexicalRetrieveChunks(
  query: string,
  history: ValidatedChatTurn[] = [],
  topK = 4
): RetrievedRagChunk[] {
  const plan = analyzeQueryDeterministically(query, history);
  return scoreChunksLexically(plan, {
    topK,
    respectTargetFilters: true,
  }).map((item) => item.chunk);
}

const UNLISTED_ATTRIBUTE_RE =
  /\b(cgpa|gpa|sgpa|marks|percentage|scorecard|salary|ctc|compensation|age|birth\w*|dob|address|home\s+address|hobby|hobbies|married|marital|parents?|family)\b/i;

function getExactProjectStatusLine(project: ProjectItem): string {
  if (project.number === '03') {
    return 'IN PROGRESS — M1–M5 completed; M6 database integration planned';
  }
  return project.status;
}

function getShortProjectStatusTag(project: ProjectItem): string {
  if (project.number === '03') {
    return 'In Progress · M1–M5 done, M6 planned';
  }
  return project.status === 'IN PROGRESS' ? 'In Progress' : 'Complete';
}

function formatOutOfScopeReply(): string {
  return [
    '**Verified Portfolio Scope**',
    `- That specific information is not listed in Harshal Mahajan's verified portfolio data.`,
    `- **Available Topics**: 6 Featured AI/ML Projects (including MLPilot, Power BI MCP AI Analyst, Basket Lane, Azure Demand Forecasting, Multimodal Agent, and Enterprise AI Code Assistant), CloudinnTech & Infosys Springboard internships, Technical Skills, Education, Certifications, and Contact Links.`,
  ].join('\n');
}

function formatSingleProjectReply(
  project: ProjectItem,
  focusQuery: string,
  intent: QueryIntent,
  responseStyle: QueryPlan['responseStyle']
): string {
  const q = normalizeQueryForLexical(focusQuery);
  const statusLine = getExactProjectStatusLine(project);

  if (
    /\b(is\s+it\s+completed?|is\s+that\s+completed?|finished|status|in\s+progress|milestone|done)\b/.test(
      q
    )
  ) {
    return [
      `**Project ${project.number} — ${project.name} (Status)**`,
      `- **Current Status**: ${statusLine}`,
      `- **Scope**: ${project.category} — ${project.description}`,
      ...(project.number === '03'
        ? [
            '- **Completed Milestones**: M1–M5 completed; M6 database integration is planned (not yet completed).',
          ]
        : []),
    ].join('\n');
  }

  if (
    intent === 'architecture_detail' ||
    /\b(arch|architecture|pipeline|workflow|flow|steps?|how\s+does|under\s+the\s+hood)\b/.test(
      q
    )
  ) {
    return [
      `**Project ${project.number} — ${project.name} (Architecture)** *(${statusLine})*`,
      `- **Overview**: ${project.description}`,
      `- **Technologies**: ${project.technologies.map((t) => `\`${t}\``).join(', ')}`,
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
      `- **Core Highlights**: ${project.highlights.slice(0, 3).join('; ')}`,
      ...(project.githubUrl ? [`- **GitHub**: ${project.githubUrl}`] : []),
      ...(project.liveDemoUrl ? [`- **Live Demo**: ${project.liveDemoUrl}`] : []),
    ].join('\n');
  }

  const highlightCount = responseStyle === 'detailed' ? project.highlights.length : 4;
  return [
    `**Project ${project.number} — ${project.name}** *(${statusLine})*`,
    `- **Overview**: ${project.description}`,
    `- **Technologies**: ${project.technologies.map((t) => `\`${t}\``).join(', ')}`,
    `- **Key Highlights**: ${project.highlights.slice(0, highlightCount).join('; ')}`,
    ...(responseStyle === 'detailed'
      ? [
          `- **Architecture Flow**: ${project.architecture
            .map((s) => `${s.label} (${s.tag})`)
            .join(' -> ')}`,
        ]
      : []),
    ...(project.githubUrl ? [`- **GitHub**: ${project.githubUrl}`] : []),
    ...(project.liveDemoUrl ? [`- **Live Demo**: ${project.liveDemoUrl}`] : []),
  ].join('\n');
}

function getRetrievedProjectNumbers(chunks: DemoChunkInput[]): string[] {
  const nums: string[] = [];
  for (const chunk of chunks) {
    if (chunk.project_number && !nums.includes(chunk.project_number)) {
      nums.push(chunk.project_number);
    }
  }
  return nums;
}

function resolveProjectsForOverviewOrComparison(
  plan: QueryPlan,
  chunks: DemoChunkInput[]
): ProjectItem[] {
  const normalizedQuery = normalizeQueryForLexical(
    `${plan.standaloneQuery} ${plan.originalQuery}`
  );

  // 1. Explicit target projects in QueryPlan take top priority.
  if (plan.targetProjects.length > 0) {
    const matched = plan.targetProjects
      .map((num) => FEATURED_PROJECTS.find((p) => p.number === num))
      .filter((p): p is ProjectItem => Boolean(p));
    if (matched.length > 0) return matched;
  }

  // 2. For domain-filtered discovery queries (e.g., "Which project demonstrates his Agentic AI skills?"),
  // return matching subset if narrow domain filter clearly applies, or all retrieved project chunks.
  if (/\bagentic\b/.test(normalizedQuery) && /\bwhich\s+project\b/.test(normalizedQuery)) {
    const agenticProjects = FEATURED_PROJECTS.filter((p) =>
      /agentic/i.test(`${p.category} ${p.description} ${p.highlights.join(' ')}`)
    );
    if (agenticProjects.length > 0) return agenticProjects;
  }

  // 3. Preserve retrieved project coverage when retrieved project chunks exist.
  const retrievedNums = getRetrievedProjectNumbers(chunks);
  if (retrievedNums.length >= 2) {
    const ordered = retrievedNums
      .map((num) => FEATURED_PROJECTS.find((p) => p.number === num))
      .filter((p): p is ProjectItem => Boolean(p));
    if (ordered.length > 0) return ordered;
  }

  return FEATURED_PROJECTS;
}

function formatComparisonSection(
  plan: QueryPlan,
  chunks: DemoChunkInput[]
): string {
  const normalizedQuery = normalizeQueryForLexical(
    `${plan.standaloneQuery} ${plan.originalQuery}`
  );

  // Nuanced single-project differentiator follow-up (e.g., "What makes it different?" on MLPilot)
  if (plan.targetProjects.length === 1) {
    const primary = FEATURED_PROJECTS.find((p) => p.number === plan.targetProjects[0]);
    if (primary) {
      const peers = FEATURED_PROJECTS.filter((p) => p.number !== primary.number).slice(0, 3);
      return [
        `**How Project ${primary.number} — ${primary.name} Differs** *(${getExactProjectStatusLine(primary)})*`,
        `- **Distinctive Focus**: ${primary.description}`,
        `- **Key Differentiators**: ${primary.highlights.slice(0, 3).join('; ')}`,
        `- **Architecture Stages**: ${primary.architecture.map((s) => `${s.label} (${s.tag})`).join(' -> ')}`,
        `- **Contrast with Other Portfolio Projects**: While ${peers
          .map((p) => `${p.name} focuses on ${p.category}`)
          .join('; ')}, Project ${primary.number} uniquely targets ${primary.category}.`,
      ].join('\n');
    }
  }

  const projectsToCompare = resolveProjectsForOverviewOrComparison(plan, chunks);

  if (projectsToCompare.length <= 3) {
    const lines = [
      `**Project Comparison: ${projectsToCompare.map((p) => p.name).join(' vs. ')}**`,
    ];
    for (const p of projectsToCompare) {
      lines.push(
        `- **${p.number} — ${p.name}** *(${getExactProjectStatusLine(p)})*: **Domain**: ${p.category} | **Stack**: ${p.technologies.map((t) => `\`${t}\``).join(', ')} | **Focus**: ${p.description} | **Highlights**: ${p.highlights.slice(0, 2).join('; ')}`
      );
    }
    return lines.join('\n');
  }

  // Broad comparison across all featured projects
  const isInterestingQuery = /\binteresting|stand\s*out\b/.test(normalizedQuery);
  return [
    `**Comparison Across Harshal's Featured Projects (${projectsToCompare.length})**`,
    ...(isInterestingQuery
      ? [
          '- **Breadth**: Spans grounded RAG code intelligence, LangGraph multi-agent orchestration, MCP-powered BI analytics, and cloud data engineering.',
        ]
      : []),
    ...projectsToCompare.map((p) => {
      const firstArch = p.architecture[0]?.label ?? p.category;
      return `- **${p.number} — ${p.name}** *(${getShortProjectStatusTag(p)})*: **${p.category}** · Stack: ${p.technologies.slice(0, 4).map((t) => `\`${t}\``).join(', ')} · Focus: ${firstArch} (${p.highlights[0]})`;
    }),
  ].join('\n');
}

function formatProjectOverviewSection(
  plan: QueryPlan,
  chunks: DemoChunkInput[]
): string {
  const projects = resolveProjectsForOverviewOrComparison(plan, chunks);
  const normalizedQuery = normalizeQueryForLexical(
    `${plan.standaloneQuery} ${plan.originalQuery}`
  );
  const isAgenticDiscovery =
    /\bagentic\b/.test(normalizedQuery) && projects.length < FEATURED_PROJECTS.length;

  const heading = isAgenticDiscovery
    ? `**Agentic AI Projects (${projects.length})**`
    : `**Harshal's Featured Projects (${projects.length})**`;

  return [
    heading,
    ...projects.map(
      (p) =>
        `- **${p.number} — ${p.name}** *(${getShortProjectStatusTag(p)})*: ${p.category} — ${p.highlights[0]} (${p.technologies.slice(0, 5).map((t) => `\`${t}\``).join(', ')})`
    ),
  ].join('\n');
}

function formatProfileSection(): string {
  return [
    `**${PERSONAL_INFO.name} — ${PERSONAL_INFO.role}** *(${PERSONAL_INFO.location})*`,
    `- **Introduction**: ${PERSONAL_INFO.intro}`,
    `- **Education**: ${EDUCATION.degree} in ${EDUCATION.major} at ${EDUCATION.institution} (\`${EDUCATION.period}\`)`,
    `- **Core Focus Areas**: ${ABOUT_INTERESTS.join(', ')}`,
    `- **Experience & Projects**: ${EXPERIENCES.length} internships (${EXPERIENCES.map((e) => e.company).join(' & ')}) and ${FEATURED_PROJECTS.length} featured projects across RAG, Agentic AI, BI/MCP, and Cloud ML`,
    `- **Availability**: ${PERSONAL_INFO.availability}`,
  ].join('\n');
}

function formatSkillsSection(includeExpertiseFocus: boolean): string {
  return [
    includeExpertiseFocus
      ? '**Harshal Mahajan — Skills & Areas of Expertise**'
      : '**Technical Skills**',
    ...(includeExpertiseFocus
      ? [
          `- **Role & Core Focus**: ${PERSONAL_INFO.role} — ${ABOUT_INTERESTS.join(', ')}`,
        ]
      : []),
    ...SKILL_CATEGORIES.map(
      (cat) => `- **${cat.title}**: ${cat.skills.map((s) => `\`${s}\``).join(', ')}`
    ),
  ].join('\n');
}

function formatExperienceSection(includeAppliedProjects: boolean): string {
  const lines = [
    includeAppliedProjects ? '**AI & ML Experience**' : '**Internship Experience**',
    ...EXPERIENCES.map(
      (exp) =>
        `- **${includeAppliedProjects ? 'Internship — ' : ''}${exp.company} (${exp.role})** *(${exp.period})*: ${exp.highlights.slice(0, 2).join(' ')}`
    ),
  ];

  if (includeAppliedProjects) {
    lines.push(
      `- **Applied AI/ML Projects (${FEATURED_PROJECTS.length})**: ${FEATURED_PROJECTS.map(
        (p) => `${p.name} (${getShortProjectStatusTag(p)})`
      ).join(', ')}`
    );
  }

  return lines.join('\n');
}

function formatEducationSection(): string {
  return [
    '**Education**',
    `- **Degree**: ${EDUCATION.degree} in ${EDUCATION.major} (\`${EDUCATION.period}\`)`,
    `- **Institution**: ${EDUCATION.institution}, ${PERSONAL_INFO.location}`,
  ].join('\n');
}

function formatCertificationsSection(): string {
  return [
    '**Certifications**',
    ...CERTIFICATIONS.map((c) => `- **${c.title}** *(${c.issuer})* — ${c.url}`),
  ].join('\n');
}

function formatContactSection(isLeetCodeFocus: boolean): string {
  if (isLeetCodeFocus) {
    return [
      '**Competitive Coding & DSA**',
      `- **LeetCode**: ${PERSONAL_INFO.leetcodeUrl}`,
      '- Live solved stats, difficulty breakdown, and 1-year submission calendar are displayed in **Chapter 05 — Code Activity**.',
    ].join('\n');
  }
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

function canChunksAnswerQuery(
  query: string,
  chunks: DemoChunkInput[]
): boolean {
  if (chunks.length === 0 || UNLISTED_ATTRIBUTE_RE.test(query)) {
    return false;
  }

  const normalized = normalizeQueryForLexical(query);
  const meaningfulTokens = Array.from(tokenizeToSet(normalized)).filter(
    (t) => t.length >= 3 && !STOP_WORDS.has(t)
  );
  if (meaningfulTokens.length === 0) {
    return true;
  }

  const combinedText = chunks
    .map((c) => `${c.title} ${c.content}`)
    .join(' ')
    .toLowerCase();
  const chunkTokenSet = tokenizeToSet(combinedText);

  return meaningfulTokens.some((token) => chunkTokenSet.has(token));
}

function formatAnswerFromChunks(chunks: DemoChunkInput[]): string {
  return [
    '**Verified Portfolio Context**',
    ...chunks.slice(0, 7).map((chunk) => {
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
  chunks: DemoChunkInput[] = [],
  history: ValidatedChatTurn[] = [],
  plan?: QueryPlan
): string {
  const trimmed = query.trim();
  const normalizedQ = normalizeQueryForLexical(trimmed);

  // Greetings
  if (
    /^(hi|hello|hey|hii+|hola|namaste|good\s+(morning|afternoon|evening))[\s!.,?]*$/i.test(
      normalizedQ
    )
  ) {
    return [
      "Hi! I'm **ASK HARSHAL AI**.",
      "I can help you explore Harshal Mahajan's verified portfolio:",
      `- **Projects (${FEATURED_PROJECTS.length})**: Enterprise AI Code Assistant, Multimodal Agentic AI, MLPilot (In Progress), Power BI MCP AI Analyst, Azure Demand Forecasting, and Basket Lane`,
      '- **Internships**: CloudinnTech (AI & Cloud) and Infosys Springboard (AI)',
      '- **Skills & Credentials**: Technical stack, Education, Certifications, GitHub & LeetCode',
    ].join('\n');
  }

  const resolvedPlan = plan ?? analyzeQueryDeterministically(trimmed, history);

  if (resolvedPlan.intent === 'out_of_scope' || UNLISTED_ATTRIBUTE_RE.test(trimmed)) {
    return formatOutOfScopeReply();
  }

  // Handle pure LeetCode queries directly when contact category was inferred
  if (
    resolvedPlan.intent === 'contact_links' &&
    /\b(leetcode|dsa|coding)\b/.test(normalizedQ) &&
    !/\b(email|phone|linkedin|github|contact)\b/.test(normalizedQ)
  ) {
    return formatContactSection(true);
  }

  // Build ordered, deduplicated section keys driven by QueryPlan intents + categories
  const orderedIntents: QueryIntent[] = Array.from(
    new Set([resolvedPlan.intent, ...resolvedPlan.secondaryIntents])
  ).filter((item) => item !== 'ambiguous' && item !== 'out_of_scope');

  const renderedSections: string[] = [];
  const emittedKeys = new Set<string>();

  const pushUnique = (key: string, builder: () => string) => {
    if (emittedKeys.has(key)) return;
    emittedKeys.add(key);
    renderedSections.push(builder());
  };

  for (const activeIntent of orderedIntents) {
    switch (activeIntent) {
      case 'project_comparison': {
        pushUnique('project_comparison', () =>
          formatComparisonSection(resolvedPlan, chunks)
        );
        break;
      }
      case 'project_detail':
      case 'architecture_detail': {
        if (resolvedPlan.targetProjects.length === 1) {
          const proj = FEATURED_PROJECTS.find(
            (p) => p.number === resolvedPlan.targetProjects[0]
          );
          if (proj) {
            pushUnique(`project_${proj.number}`, () =>
              formatSingleProjectReply(
                proj,
                resolvedPlan.standaloneQuery || trimmed,
                activeIntent,
                resolvedPlan.responseStyle
              )
            );
          }
        } else if (resolvedPlan.targetProjects.length > 1) {
          pushUnique('project_multi_detail', () =>
            formatComparisonSection(resolvedPlan, chunks)
          );
        } else {
          pushUnique('project_overview', () =>
            formatProjectOverviewSection(resolvedPlan, chunks)
          );
        }
        break;
      }
      case 'project_overview': {
        if (!emittedKeys.has('project_comparison')) {
          pushUnique('project_overview', () =>
            formatProjectOverviewSection(resolvedPlan, chunks)
          );
        }
        break;
      }
      case 'profile_intro': {
        pushUnique('profile_intro', () => formatProfileSection());
        break;
      }
      case 'skills_expertise': {
        // Skip standalone skills dump on filtered project discovery queries unless skills wasn't just secondary context
        const isPureProjectDiscovery =
          resolvedPlan.intent === 'project_overview' &&
          resolvedPlan.secondaryIntents.includes('skills_expertise') &&
          !/\b(what\s+are\s+his\s+skills|tech\s*stack|tools\s+and\s+frameworks)\b/.test(
            normalizedQ
          );
        if (!isPureProjectDiscovery) {
          const includeExpertiseFocus = /\b(expertise|focus|specializ|areas?|domains?)\b/.test(
            normalizedQ
          );
          pushUnique('skills_expertise', () =>
            formatSkillsSection(includeExpertiseFocus)
          );
        }
        break;
      }
      case 'internship_experience': {
        const isBroadAiExperience =
          /\bexperience\b/.test(normalizedQ) &&
          /\b(ai|ml|machine\s+learning|generative|genai|rag|agentic|data)\b/.test(
            normalizedQ
          ) &&
          !/\b(intern|internship|internships|cloudinntech|infosys|springboard)\b/.test(
            normalizedQ
          );

        pushUnique('internship_experience', () =>
          formatExperienceSection(
            isBroadAiExperience &&
              !emittedKeys.has('project_overview') &&
              !resolvedPlan.secondaryIntents.includes('project_overview')
          )
        );
        break;
      }
      case 'education_certifications': {
        const wantsEducation =
          resolvedPlan.targetCategories.includes('education') ||
          /\b(education|educational|college|degree|study|university|pvgcoet|b\.?tech)\b/.test(
            normalizedQ
          );
        const wantsCerts =
          resolvedPlan.targetCategories.includes('certifications') ||
          /\b(certif|certificate|certificates|certifications|credential|credentials|badge)\b/.test(
            normalizedQ
          );

        if (wantsEducation || !wantsCerts) {
          pushUnique('education', () => formatEducationSection());
        }
        if (wantsCerts) {
          pushUnique('certifications', () => formatCertificationsSection());
        }
        break;
      }
      case 'contact_links': {
        pushUnique('contact_links', () => formatContactSection(false));
        break;
      }
      default:
        break;
    }
  }

  // Ensure any requested category in QueryPlan wasn't dropped (for multi-category queries)
  for (const cat of resolvedPlan.targetCategories) {
    if (cat === 'education' && !emittedKeys.has('education')) {
      pushUnique('education', () => formatEducationSection());
    } else if (cat === 'certifications' && !emittedKeys.has('certifications')) {
      pushUnique('certifications', () => formatCertificationsSection());
    } else if (cat === 'experience' && !emittedKeys.has('internship_experience')) {
      pushUnique('internship_experience', () => formatExperienceSection(false));
    }
  }

  if (renderedSections.length > 0) {
    return renderedSections.join('\n\n');
  }

  // Fallback synthesis from typo-tolerant retrieved chunks when intent was ambiguous
  if (chunks.length > 0 && canChunksAnswerQuery(resolvedPlan.standaloneQuery || trimmed, chunks)) {
    return formatAnswerFromChunks(chunks);
  }

  // If retrieval already surfaced high-confidence chunks via hybrid RRF / typo matching
  if (
    chunks.length > 0 &&
    typeof chunks[0].score === 'number' &&
    chunks[0].score >= 0.45 &&
    !UNLISTED_ATTRIBUTE_RE.test(trimmed)
  ) {
    return formatAnswerFromChunks(chunks);
  }

  return formatOutOfScopeReply();
}
