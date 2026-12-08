import { FEATURED_PROJECTS } from '../../data/portfolioData';
import type { RagDocumentCategory } from './documents';
import type { QdrantSearchFilter } from './qdrant';

export interface ValidatedChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface PreparedRetrievalQuery {
  originalQuery: string;
  standaloneQuery: string;
  filter?: QdrantSearchFilter;
  resolvedProjectNumber: string | null;
  resolvedProjectName: string | null;
  resolvedFromHistory: boolean;
}

interface EntityRule {
  projectNumber: string;
  patterns: RegExp[];
}

const PROJECT_MATCHERS: EntityRule[] = [
  {
    projectNumber: '01',
    patterns: [
      /\bproject\s*0?1\b/i,
      /\benterprise\s+ai\b/i,
      /\bcode\s+assistant\b/i,
      /\bknowledge\s+assistant\b/i,
      /\bbge[-\s]?base\b/i,
      /\bcross[-\s]?encoder\b/i,
      /\bqdrant\b/i,
      /\brag\s+(pipeline|architecture|project)\b/i,
    ],
  },
  {
    projectNumber: '02',
    patterns: [
      /\bproject\s*0?2\b/i,
      /\bmultimodal\b/i,
      /\bfaster[-\s]?whisper\b/i,
      /\btesseract\b/i,
      /\bpymupdf\b/i,
      /\byoutube\s+(url|transcript)\b/i,
      /\bsix\s+allowlisted\b/i,
    ],
  },
  {
    projectNumber: '03',
    patterns: [
      /\bproject\s*0?3\b/i,
      /\bml\s*pilot\b/i,
      /\bexperimentation\s+platform\b/i,
      /\bpostgressaver\b/i,
      /\balembic\b/i,
      /\bsqlalchemy\b/i,
      /\bm1[–-]m5\b/i,
      /\bm6\b/i,
    ],
  },
  {
    projectNumber: '04',
    patterns: [
      /\bproject\s*0?4\b/i,
      /\bpower\s*bi\s*mcp\b/i,
      /\bmcp\s+ai\s+analyst\b/i,
      /\bmcp\b/i,
      /\bdax\b/i,
      /\bpbix\b/i,
      /\bpbit\b/i,
      /\bxmla\b/i,
      /\bmicrosoft\s+fabric\b/i,
    ],
  },
  {
    projectNumber: '05',
    patterns: [
      /\bproject\s*0?5\b/i,
      /\bdemand\s+forecast/i,
      /\bcapacity\s+optimization\b/i,
      /\bmedallion\b/i,
      /\bbronze[\s,-]+silver[\s,-]+gold\b/i,
      /\bholt[-\s]?winters\b/i,
      /\bprophet\b/i,
      /\bsnowflake\b/i,
    ],
  },
  {
    projectNumber: '06',
    patterns: [
      /\bproject\s*0?6\b/i,
      /\bbasket\s*lane\b/i,
      /\bcustomer\s+support\s+agent\b/i,
      /\bhinglish\b/i,
      /\bstaff\s+approval\b/i,
      /\bmutation\s+testing\b/i,
      /\b1,?548\b/i,
    ],
  },
];

const FOLLOW_UP_REFERENCE_RE =
  /\b(it|its|it's|that|this|they|their|them|the\s+project|that\s+project|this\s+project|same\s+project|the\s+app|the\s+platform|the\s+system|the\s+agent|above)\b/i;

const EXPLICIT_TOPIC_SWITCH_RE =
  /\b(intern|internship|cloudinntech|infosys|springboard|education|college|degree|certif|contact|email|phone|linkedin|github|leetcode|all\s+projects|all\s+6|six\s+projects|tech\s+stack|technical\s+skills|skills|arsenal)\b/i;

function findProjectInText(text: string): { number: string; name: string } | null {
  for (const rule of PROJECT_MATCHERS) {
    if (rule.patterns.some((re) => re.test(text))) {
      const project = FEATURED_PROJECTS.find((p) => p.number === rule.projectNumber);
      if (project) {
        return { number: project.number, name: project.name };
      }
    }
  }
  return null;
}

function inferCategoryFromQuery(text: string): RagDocumentCategory | undefined {
  const q = text.toLowerCase();
  if (/\b(intern|internship|cloudinntech|infosys|work\s+experience)\b/.test(q)) {
    return 'experience';
  }
  if (/\b(certif|certificate|credential)\b/.test(q)) {
    return 'certifications';
  }
  if (/\b(education|college|degree|b\.?e\.?|university|study|studying)\b/.test(q)) {
    return 'education';
  }
  if (/\b(tech\s*stack|skills|technical\s+arsenal|programming\s+languages)\b/.test(q)) {
    return 'skills';
  }
  return undefined;
}

function findRecentTopicFromHistory(
  history: ValidatedChatTurn[]
): { kind: 'project'; number: string; name: string } | { kind: 'category'; category: RagDocumentCategory } | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    const proj = findProjectInText(turn.content);
    if (proj) {
      return { kind: 'project', number: proj.number, name: proj.name };
    }
    if (turn.role === 'user') {
      const cat = inferCategoryFromQuery(turn.content);
      if (cat) {
        return { kind: 'category', category: cat };
      }
    }
  }
  return null;
}

export function prepareRetrievalQuery(
  message: string,
  history: ValidatedChatTurn[]
): PreparedRetrievalQuery {
  const trimmed = message.trim();
  const explicitProject = findProjectInText(trimmed);

  if (explicitProject) {
    return {
      originalQuery: trimmed,
      standaloneQuery: trimmed,
      filter: {
        category: 'project',
        project_number: explicitProject.number,
      },
      resolvedProjectNumber: explicitProject.number,
      resolvedProjectName: explicitProject.name,
      resolvedFromHistory: false,
    };
  }

  const explicitCategory = inferCategoryFromQuery(trimmed);
  const hasPronounReference = FOLLOW_UP_REFERENCE_RE.test(trimmed);
  const isTopicSwitch = EXPLICIT_TOPIC_SWITCH_RE.test(trimmed);

  if (hasPronounReference && !isTopicSwitch && history.length > 0) {
    const recentTopic = findRecentTopicFromHistory(history);
    if (recentTopic?.kind === 'project') {
      return {
        originalQuery: trimmed,
        standaloneQuery: `${trimmed} (Referring to Project ${recentTopic.number}: ${recentTopic.name})`,
        filter: {
          category: 'project',
          project_number: recentTopic.number,
        },
        resolvedProjectNumber: recentTopic.number,
        resolvedProjectName: recentTopic.name,
        resolvedFromHistory: true,
      };
    }

    if (recentTopic?.kind === 'category') {
      return {
        originalQuery: trimmed,
        standaloneQuery: `${trimmed} (Referring to Harshal Mahajan's ${recentTopic.category})`,
        filter: { category: recentTopic.category },
        resolvedProjectNumber: null,
        resolvedProjectName: null,
        resolvedFromHistory: true,
      };
    }
  }

  // Handle concise follow-up fragments (e.g., "architecture?", "github link?", "tech stack?")
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (wordCount <= 5 && !isTopicSwitch && history.length > 0) {
    const recentTopic = findRecentTopicFromHistory(history);
    if (recentTopic?.kind === 'project') {
      return {
        originalQuery: trimmed,
        standaloneQuery: `${recentTopic.name} (Project ${recentTopic.number}): ${trimmed}`,
        filter: {
          category: 'project',
          project_number: recentTopic.number,
        },
        resolvedProjectNumber: recentTopic.number,
        resolvedProjectName: recentTopic.name,
        resolvedFromHistory: true,
      };
    }
  }

  return {
    originalQuery: trimmed,
    standaloneQuery: trimmed,
    filter: explicitCategory ? { category: explicitCategory } : undefined,
    resolvedProjectNumber: null,
    resolvedProjectName: null,
    resolvedFromHistory: false,
  };
}
