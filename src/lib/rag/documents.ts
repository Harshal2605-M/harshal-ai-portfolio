import {
  ABOUT_INTERESTS,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  FEATURED_PROJECTS,
  JOURNEY_TIMELINE,
  PERSONAL_INFO,
  SKILL_CATEGORIES,
} from '../../data/portfolioData';
import { RAG_CONFIG } from './config';

export type RagDocumentCategory =
  | 'profile'
  | 'skills'
  | 'project'
  | 'experience'
  | 'education'
  | 'certifications';

export interface RagDocumentMetadata {
  document_id: string;
  point_id: string;
  title: string;
  category: RagDocumentCategory;
  project_number: string | null;
  source_file: string;
  status: string;
  last_updated: string;
  chunk_index: number;
  total_chunks: number;
}

export interface RagDocumentChunk extends RagDocumentMetadata {
  content: string;
  keywords: string[];
}

interface RawKnowledgeDocument {
  baseId: string;
  title: string;
  category: RagDocumentCategory;
  projectNumber: string | null;
  status: string;
  keywords: string[];
  content: string;
}

function fnv1a32(input: string, seed: number): string {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/**
 * Derive a deterministic UUID string from a document chunk ID so Qdrant upserts
 * update existing vectors in place without duplicating points.
 */
export function toDeterministicUuid(id: string): string {
  const hex =
    fnv1a32(`${id}:a`, 0x811c9dc5) +
    fnv1a32(`${id}:b`, 0x9e3779b9) +
    fnv1a32(`${id}:c`, 0x85ebca6b) +
    fnv1a32(`${id}:d`, 0xc2b2ae35);
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `8${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join('-');
}

function splitWithOverlap(text: string, maxChars: number, overlapChars: number): string[] {
  const normalized = text.trim();
  if (normalized.length <= maxChars) {
    return [normalized];
  }

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = '';

  const pushCurrent = () => {
    if (current.trim()) {
      chunks.push(current.trim());
    }
  };

  for (const para of paragraphs) {
    const candidate = current ? `${current}\n\n${para}` : para;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) {
      pushCurrent();
      const tail = overlapChars > 0 ? current.slice(-overlapChars).trimStart() : '';
      current = tail ? `${tail}\n\n${para}` : para;
      if (current.length <= maxChars) {
        continue;
      }
    }

    // Paragraph itself exceeds maxChars: split on single newlines or sentences
    const lines = para.split('\n');
    current = '';
    for (const line of lines) {
      if ((current ? `${current}\n${line}` : line).length <= maxChars) {
        current = current ? `${current}\n${line}` : line;
      } else {
        if (current) {
          pushCurrent();
          const tail = overlapChars > 0 ? current.slice(-overlapChars).trimStart() : '';
          current = tail ? `${tail}\n${line}` : line;
        } else {
          // Hard split on word boundary for extremely long lines
          let remaining = line;
          while (remaining.length > maxChars) {
            let cut = remaining.lastIndexOf(' ', maxChars);
            if (cut < Math.floor(maxChars * 0.5)) cut = maxChars;
            chunks.push(remaining.slice(0, cut).trim());
            const stepBack = Math.max(0, cut - overlapChars);
            remaining = remaining.slice(stepBack).trim();
          }
          current = remaining;
        }
      }
    }
  }

  pushCurrent();
  return chunks.length > 0 ? chunks : [normalized];
}

function buildRawDocuments(): RawKnowledgeDocument[] {
  const docs: RawKnowledgeDocument[] = [];

  // 1. Professional Profile
  docs.push({
    baseId: 'profile-overview',
    title: 'Professional Profile',
    category: 'profile',
    projectNumber: null,
    status: 'ACTIVE',
    keywords: [
      'harshal',
      'mahajan',
      'profile',
      'about',
      'introduction',
      'intro',
      'bio',
      'background',
      'overview',
      'expertise',
      'focus',
      'areas',
      'domains',
      'specialize',
      'pune',
      'email',
      'phone',
      'contact',
      'linkedin',
      'github',
      'leetcode',
      'availability',
      'role',
      'hire',
      'reach',
    ],
    content: [
      `Name: ${PERSONAL_INFO.name}`,
      `Role: ${PERSONAL_INFO.role}`,
      `Location: ${PERSONAL_INFO.location}`,
      `Availability: ${PERSONAL_INFO.availability}`,
      `Introduction: ${PERSONAL_INFO.intro}`,
      `Education Summary: ${PERSONAL_INFO.educationShort} at ${EDUCATION.institution} (${EDUCATION.period}).`,
      `Core Focus Areas: ${ABOUT_INTERESTS.join(', ')}.`,
      `Contact Email: ${PERSONAL_INFO.email}`,
      `Contact Phone: ${PERSONAL_INFO.phone}`,
      `LinkedIn: ${PERSONAL_INFO.linkedinUrl}`,
      `GitHub: ${PERSONAL_INFO.githubUrl} (username: ${PERSONAL_INFO.githubUsername})`,
      `LeetCode: ${PERSONAL_INFO.leetcodeUrl} (username: ${PERSONAL_INFO.leetcodeUsername})`,
    ].join('\n'),
  });

  // 2. Education & Journey Timeline
  docs.push({
    baseId: 'education-journey',
    title: 'Education & Academic Journey',
    category: 'education',
    projectNumber: null,
    status: 'ACTIVE',
    keywords: [
      'education',
      'educational',
      'background',
      'academic',
      'degree',
      'college',
      'bachelor',
      'engineering',
      'pvgcoet',
      'vidhyarthi',
      'griha',
      'student',
      'study',
      'timeline',
      'journey',
    ],
    content: [
      `Degree: ${EDUCATION.degree} in ${EDUCATION.major}`,
      `Institution: ${EDUCATION.institution}, ${PERSONAL_INFO.location}`,
      `Period: ${EDUCATION.period}`,
      'Timeline Milestones:',
      ...JOURNEY_TIMELINE.map(
        (item) => `- ${item.period} | ${item.title} (${item.place}): ${item.summary}`
      ),
    ].join('\n'),
  });

  // 3. Technical Skills
  docs.push({
    baseId: 'technical-skills',
    title: 'Technical Skills',
    category: 'skills',
    projectNumber: null,
    status: 'ACTIVE',
    keywords: [
      'skills',
      'technologies',
      'stack',
      'tools',
      'languages',
      'expertise',
      'areas',
      'focus',
      'domains',
      'specialization',
      'capabilities',
      'python',
      'sql',
      'react',
      'fastapi',
      'flask',
      'langchain',
      'langgraph',
      'gemini',
      'azure',
      'pyspark',
      'docker',
      'n8n',
      'power bi',
    ],
    content: [
      'Technical Skills by Category:',
      ...SKILL_CATEGORIES.map(
        (cat) => `- ${cat.title} (${cat.code}): ${cat.skills.join(', ')}. Focus: ${cat.description}`
      ),
      'Additional technologies used across projects: ' +
        Array.from(
          new Set(FEATURED_PROJECTS.flatMap((p) => p.technologies))
        ).join(', '),
    ].join('\n'),
  });

  // 4. Portfolio Projects Overview (ensures overview queries see all 6 projects & statuses)
  docs.push({
    baseId: 'projects-overview',
    title: 'Featured Projects Overview (01–06)',
    category: 'project',
    projectNumber: null,
    status: 'ACTIVE',
    keywords: [
      'projects',
      'project',
      'built',
      'portfolio',
      'generative',
      'agentic',
      'interesting',
      'summary',
      'overview',
      'all',
    ],
    content: [
      `Harshal Mahajan has ${FEATURED_PROJECTS.length} featured projects:`,
      ...FEATURED_PROJECTS.map((project) => {
        const statusText =
          project.number === '03'
            ? 'IN PROGRESS (M1–M5 completed; M6 database integration planned)'
            : project.status;
        return `- Project ${project.number} — ${project.name} [${statusText}] (${project.category}): ${project.technologies.join(', ')}.`;
      }),
    ].join('\n'),
  });

  // 5. All Six Featured Projects (preserving project boundaries)
  for (const project of FEATURED_PROJECTS) {
    const githubText = project.githubUrl?.trim() || 'Not publicly linked';
    const demoText = project.liveDemoUrl?.trim() || 'Not publicly linked';
    const statusNote =
      project.number === '03'
        ? 'IN PROGRESS (Milestones M1–M5 completed; M6 database integration is planned — not yet completed)'
        : project.status;

    const projectContent = [
      `Project ${project.number}: ${project.name}`,
      `Category: ${project.category}`,
      `Status: ${statusNote}`,
      `Description: ${project.description}`,
      `Technologies: ${project.technologies.join(', ')}`,
      'Key Capabilities & Implementation Highlights:',
      ...project.highlights.map((h) => `- ${h}`),
      'System Architecture Pipeline:',
      ...project.architecture.map(
        (step, idx) => `${idx + 1}. [${step.tag}] ${step.label}: ${step.detail}`
      ),
      `GitHub Repository: ${githubText}`,
      `Live Demo: ${demoText}`,
    ].join('\n');

    const titleCaseName = project.name
      .toLowerCase()
      .replace(/(^|\s|–|-|\/)(\w)/g, (m, p1, p2) => `${p1}${p2.toUpperCase()}`)
      .replace(/\bAi\b/g, 'AI')
      .replace(/\bMl\b/g, 'ML')
      .replace(/\bMcp\b/g, 'MCP')
      .replace(/\bBi\b/g, 'BI')
      .replace(/\bMlpilot\b/g, 'MLPilot');

    docs.push({
      baseId: `project-${project.number}`,
      title: titleCaseName,
      category: 'project',
      projectNumber: project.number,
      status: project.status,
      keywords: [
        `project ${project.number}`,
        ...project.name.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),
        ...project.technologies.map((t) => t.toLowerCase()),
        ...project.category.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),
      ],
      content: projectContent,
    });
  }

  // 5. Internship Experiences
  for (const exp of EXPERIENCES) {
    docs.push({
      baseId: `experience-${exp.company.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: `Experience: ${exp.company === 'CLOUDINNTECH' ? 'CloudinnTech' : 'Infosys Springboard'}`,
      category: 'experience',
      projectNumber: null,
      status: 'COMPLETE',
      keywords: [
        'experience',
        'internship',
        'internships',
        'intern',
        'completed',
        exp.company.toLowerCase(),
        ...exp.role.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),
      ],
      content: [
        `Internship ${exp.number}: ${exp.company}`,
        `Role: ${exp.role}`,
        `Period: ${exp.period}`,
        'Key Responsibilities & Outcomes:',
        ...exp.highlights.map((h) => `- ${h}`),
      ].join('\n'),
    });
  }

  // 6. Certifications
  docs.push({
    baseId: 'certifications',
    title: 'Certifications',
    category: 'certifications',
    projectNumber: null,
    status: 'VERIFIED',
    keywords: [
      'certification',
      'certifications',
      'certificate',
      'certificates',
      'credential',
      'credentials',
      'python',
      'ai',
    ],
    content: [
      'Certifications:',
      ...CERTIFICATIONS.map(
        (c) => `- ${c.title} (Issuer: ${c.issuer}, Category: ${c.category}, Link: ${c.url})`
      ),
    ].join('\n'),
  });

  return docs;
}

export function buildPortfolioRagChunks(
  maxChars: number = RAG_CONFIG.chunkMaxChars,
  overlapChars: number = RAG_CONFIG.chunkOverlapChars
): RagDocumentChunk[] {
  const rawDocs = buildRawDocuments();
  const chunks: RagDocumentChunk[] = [];

  for (const doc of rawDocs) {
    const parts = splitWithOverlap(doc.content, maxChars, overlapChars);
    parts.forEach((part, idx) => {
      const documentId =
        parts.length === 1 ? doc.baseId : `${doc.baseId}-chunk-${idx}`;
      chunks.push({
        document_id: documentId,
        point_id: toDeterministicUuid(documentId),
        title: doc.title,
        category: doc.category,
        project_number: doc.projectNumber,
        source_file: 'src/data/portfolioData.ts',
        status: doc.status,
        last_updated: RAG_CONFIG.lastUpdated,
        chunk_index: idx,
        total_chunks: parts.length,
        keywords: doc.keywords,
        content: part,
      });
    });
  }

  return chunks;
}
