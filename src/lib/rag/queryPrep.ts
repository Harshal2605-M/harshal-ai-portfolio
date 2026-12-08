import { FEATURED_PROJECTS } from '../../data/portfolioData';
import { RAG_CONFIG } from './config';
import type { RagDocumentCategory } from './documents';
import type { QdrantSearchFilter } from './qdrant';

export interface ValidatedChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export type QueryIntent =
  | 'profile_intro'
  | 'skills_expertise'
  | 'project_overview'
  | 'project_detail'
  | 'project_comparison'
  | 'architecture_detail'
  | 'internship_experience'
  | 'education_certifications'
  | 'contact_links'
  | 'out_of_scope'
  | 'ambiguous';

export type QueryScope = 'specific' | 'broad' | 'comparison' | 'multi_part';

export type ResponseStyle = 'summary' | 'detailed' | 'comparison' | 'direct';

export type ClassifierUsed = 'deterministic' | 'gemini_json';

export interface QueryPlan {
  originalQuery: string;
  standaloneQuery: string;
  intent: QueryIntent;
  secondaryIntents: QueryIntent[];
  targetProjects: string[];
  targetProjectNames: string[];
  targetCategories: RagDocumentCategory[];
  scope: QueryScope;
  responseStyle: ResponseStyle;
  needsHistory: boolean;
  resolvedFromHistory: boolean;
  confidence: number;
  classifierUsed: ClassifierUsed;
  latencyMs: number;
  geminiCallsUsed: number;
  classifierError?: string;
}

export interface PreparedRetrievalQuery {
  originalQuery: string;
  standaloneQuery: string;
  filter?: QdrantSearchFilter;
  resolvedProjectNumber: string | null;
  resolvedProjectName: string | null;
  resolvedFromHistory: boolean;
  plan?: QueryPlan;
}

export interface UnderstandQueryInput {
  message: string;
  history: ValidatedChatTurn[];
  apiKey?: string;
}

interface ProjectMatcher {
  number: string;
  patterns: RegExp[];
}

const VALID_INTENTS: ReadonlySet<QueryIntent> = new Set([
  'profile_intro',
  'skills_expertise',
  'project_overview',
  'project_detail',
  'project_comparison',
  'architecture_detail',
  'internship_experience',
  'education_certifications',
  'contact_links',
  'out_of_scope',
  'ambiguous',
]);

const VALID_CATEGORIES: ReadonlySet<RagDocumentCategory> = new Set([
  'profile',
  'skills',
  'project',
  'experience',
  'education',
  'certifications',
]);

const VALID_SCOPES: ReadonlySet<QueryScope> = new Set([
  'specific',
  'broad',
  'comparison',
  'multi_part',
]);

const VALID_STYLES: ReadonlySet<ResponseStyle> = new Set([
  'summary',
  'detailed',
  'comparison',
  'direct',
]);

const PROJECT_NAME_BY_NUMBER = new Map(
  FEATURED_PROJECTS.map((project) => [project.number, project.name])
);

const PROJECT_MATCHERS: ProjectMatcher[] = [
  {
    number: '01',
    patterns: [
      /\benterprise\s+ai\s+code\s+assistant\b/i,
      /\bcode\s+assistant\b/i,
      /\brag\s+code\s+assistant\b/i,
      /\bproject\s*0?1\b/i,
      /\bfirst\s+project\b/i,
      /\b01\b/,
    ],
  },
  {
    number: '02',
    patterns: [
      /\bmultimodal\s+agentic\s+ai\b/i,
      /\bmultimodal\s+ai\s+application\b/i,
      /\bmultimodal\s+agentic\b/i,
      /\bmultimodal\b/i,
      /\bproject\s*0?2\b/i,
      /\bsecond\s+project\b/i,
      /\b02\b/,
    ],
  },
  {
    number: '03',
    patterns: [
      /\bmlpilot\b/i,
      /\bml\s+pilot\b/i,
      /\bagentic\s+ml\s+experimentation\b/i,
      /\bexperimentation\s+platform\b/i,
      /\bproject\s*0?3\b/i,
      /\bthird\s+project\b/i,
      /\b03\b/,
    ],
  },
  {
    number: '04',
    patterns: [
      /\bpower\s*bi\s*mcp\b/i,
      /\bmcp\s+ai\s+analyst\b/i,
      /\bpower\s*bi\b/i,
      /\bproject\s*0?4\b/i,
      /\bfourth\s+project\b/i,
      /\b04\b/,
    ],
  },
  {
    number: '05',
    patterns: [
      /\bazure\s+demand\s+forecasting\b/i,
      /\bdemand\s+forecasting\b/i,
      /\bcapacity\s+optimization\b/i,
      /\bdatabricks\b/i,
      /\bsnowflake\b/i,
      /\bproject\s*0?5\b/i,
      /\bfifth\s+project\b/i,
      /\b05\b/,
    ],
  },
  {
    number: '06',
    patterns: [
      /\bbasket\s*lane\b/i,
      /\bcustomer\s+support\s+agent\b/i,
      /\bproject\s*0?6\b/i,
      /\bsixth\s+project\b/i,
      /\b06\b/,
    ],
  },
];

// Pronouns / anaphora referring to a previously discussed project or entity (excluding person pronouns "he/his").
const ENTITY_FOLLOW_UP_RE =
  /\b(it|its|it's|that|this|those|these|they|their|them|both|the\s+project|that\s+project|this\s+project|same\s+project|those\s+projects|the\s+app|the\s+platform|the\s+system|the\s+agent|the\s+assistant|above|in\s+more\s+detail|more\s+details?)\b/i;

const SHORT_PROJECT_FOLLOW_UP_RE =
  /\b(is\s+it|was\s+it|is\s+that|completed?|finished|in\s+progress|status|tech\s*stack|technologies|stack|what\s+makes\s+it|different|unique|architecture|how\s+does\s+it|features|metrics|results)\b/i;

// Topic switches that explicitly leave a specific project conversation behind.
const EXPLICIT_NON_PROJECT_TOPIC_RE =
  /\b(intern|internship|internships|cloudinntech|infosys|springboard|work\s+experience|industry\s+experience|education|college|university|degree|b\.?tech|academic|certif|certification|certifications|badges|ai-900|oracle|contact|email|phone|linkedin|github|leetcode|reach\s+out|hire|all\s+projects|all\s+6|six\s+projects|compare\s+his\s+projects)\b/i;

const PROFILE_RE =
  /\b(about\s+harshal|who\s+is\s+harshal|introduce\s+harshal|introduction|professional\s+intro(?:duction)?|profile|summary|background|bio|overview\s+of\s+harshal|about\s+him|tell\s+me\s+about\s+him)\b/i;

const SKILLS_RE =
  /\b(skills?|technical\s+skills?|expertise|areas?\s+of\s+expertise|speciali[sz]e|speciali[sz]ation|competenc(?:y|ies)|tech\s*stack|stack|tools?|frameworks?|languages?|capabilities|arsenal|proficient)\b/i;

const PROJECT_OVERVIEW_RE =
  /\b(all\s+(?:of\s+)?(?:harshal(?:'s)?|his)\s+projects|all\s+projects|featured\s+projects|all\s+6|six\s+projects|what\s+are\s+(?:all\s+(?:of\s+)?)?(?:harshal(?:'s)?|his)\s+projects|what\s+(?:has|did)\s+(?:he|harshal)\s+built|what\s+projects\s+(?:has|did)\s+(?:he|harshal)\s+built|what\s+projects|list\s+(?:his\s+)?projects|project\s+overview|his\s+projects|harshal(?:'s)?\s+projects|his\s+work|what\s+does\s+he\s+work\s+on|what\s+makes\s+his\s+(?:work|projects)\s+interesting|which\s+projects?)\b/i;

const COMPARISON_RE =
  /\b(compare|comparison|versus|vs\.?|difference\s+between|differences\s+between|how\s+do\s+.*\s+compare|which\s+(?:one\s+)?is\s+better|similarities|different\s+from|what\s+makes\s+(?:it|them|this|that)\s+different)\b/i;

const ARCHITECTURE_RE =
  /\b(architecture|architectural|how\s+does\s+.*\s+work|workflow|pipeline|system\s+design|under\s+the\s+hood|technical\s+details?|deep\s+dive|rag\s+architecture|orchestration)\b/i;

const INTERNSHIP_RE =
  /\b(intern|internship|internships|cloudinntech|infosys|springboard|work\s+experience|industry\s+experience|experience\s+in\s+industry|where\s+has\s+he\s+worked|previous\s+roles?)\b/i;

const EDUCATION_RE =
  /\b(education|educational|college|university|degree|b\.?tech|bachelor|academic|studying|studied|graduation)\b/i;

const CERTIFICATIONS_RE =
  /\b(certif|certification|certifications|certificate|certificates|badges|azure\s+fundamentals|ai-900|oracle\s+cloud)\b/i;

const CONTACT_RE =
  /\b(contact|email|e-mail|phone|mobile|linkedin|github|leetcode|reach\s+out|connect\s+with|hire|location|based\s+in)\b/i;

const OUT_OF_SCOPE_PERSONAL_RE =
  /\b(cgpa|gpa|percentage|marks|10th|12th|hsc|ssc|salary|ctc|compensation|expected\s+pay|age|dob|date\s+of\s+birth|birthday|marital|girlfriend|boyfriend|married|religion|caste|passport|aadhaar|pan\s+card|home\s+address|street\s+address|father|mother)\b/i;

const OUT_OF_SCOPE_GENERAL_RE =
  /\b(capital\s+of|weather\s+in|recipe\s+for|cricket\s+score|bitcoin\s+price|stock\s+price|president\s+of|prime\s+minister\s+of|who\s+won\s+the)\b/i;

const PORTFOLIO_ANCHOR_RE =
  /\b(harshal|mahajan|portfolio|project|projects|mlpilot|basket\s*lane|power\s*bi|cloudinntech|infosys|azure|rag|agentic|llm|ai|ml)\b/i;

const CONVERSATIONAL_BROAD_RE =
  /\b(what\s+does\s+he\s+work\s+on|what\s+makes\s+his|interesting|stand\s*out|which\s+project|what\s+has\s+he\s+built|ai\/ml\s+experience|his\s+ai\s+experience|tell\s+me\s+more)\b/i;

const GREETING_RE = /^\s*(hi|hello|hey|yo|good\s+(morning|afternoon|evening)|namaste)[!.\s]*$/i;

export function findAllProjectsInText(text: string): string[] {
  const found: string[] = [];
  for (const matcher of PROJECT_MATCHERS) {
    if (matcher.patterns.some((pattern) => pattern.test(text))) {
      if (!found.includes(matcher.number)) {
        found.push(matcher.number);
      }
    }
  }
  return found;
}

export function extractRecentProjectsFromHistory(
  history: ValidatedChatTurn[],
  maxProjects = 2
): string[] {
  const collected: string[] = [];

  for (let i = history.length - 1; i >= 0; i -= 1) {
    const matches = findAllProjectsInText(history[i].content);
    for (const projectNumber of matches) {
      if (!collected.includes(projectNumber)) {
        collected.push(projectNumber);
        if (collected.length >= maxProjects) {
          return collected;
        }
      }
    }
    if (collected.length > 0 && maxProjects === 1) {
      return collected;
    }
  }

  return collected;
}

function toProjectNames(projectNumbers: string[]): string[] {
  return projectNumbers
    .map((num) => PROJECT_NAME_BY_NUMBER.get(num))
    .filter((name): name is string => Boolean(name));
}

function dedupe<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}

function buildSingleProjectTitle(projectNumber: string): string {
  return PROJECT_NAME_BY_NUMBER.get(projectNumber) ?? `Project ${projectNumber}`;
}

function rewriteStandaloneQuery(
  trimmed: string,
  targetProjects: string[],
  resolvedFromHistory: boolean,
  isComparison: boolean
): string {
  if (targetProjects.length === 0) {
    return trimmed;
  }

  const labels = targetProjects.map(
    (num) => `${num} (${buildSingleProjectTitle(num)})`
  );

  if (!resolvedFromHistory) {
    return trimmed;
  }

  if (isComparison && targetProjects.length >= 2) {
    return `Compare Harshal's projects ${labels.join(' and ')}: ${trimmed}`;
  }

  if (targetProjects.length === 1) {
    return `Regarding Harshal Mahajan's project ${labels[0]}: ${trimmed}`;
  }

  return `Regarding Harshal Mahajan's projects ${labels.join(', ')}: ${trimmed}`;
}

export function analyzeQueryDeterministically(
  message: string,
  history: ValidatedChatTurn[] = []
): QueryPlan {
  const startedAt = Date.now();
  const trimmed = message.trim();

  if (!trimmed) {
    return {
      originalQuery: message,
      standaloneQuery: '',
      intent: 'ambiguous',
      secondaryIntents: [],
      targetProjects: [],
      targetProjectNames: [],
      targetCategories: ['profile'],
      scope: 'broad',
      responseStyle: 'summary',
      needsHistory: false,
      resolvedFromHistory: false,
      confidence: 0.9,
      classifierUsed: 'deterministic',
      latencyMs: Date.now() - startedAt,
      geminiCallsUsed: 0,
    };
  }

  // Greeting fast-path
  if (GREETING_RE.test(trimmed)) {
    return {
      originalQuery: message,
      standaloneQuery: trimmed,
      intent: 'profile_intro',
      secondaryIntents: [],
      targetProjects: [],
      targetProjectNames: [],
      targetCategories: ['profile'],
      scope: 'broad',
      responseStyle: 'direct',
      needsHistory: false,
      resolvedFromHistory: false,
      confidence: 0.95,
      classifierUsed: 'deterministic',
      latencyMs: Date.now() - startedAt,
      geminiCallsUsed: 0,
    };
  }

  // Clear out-of-scope checks
  if (
    OUT_OF_SCOPE_PERSONAL_RE.test(trimmed) ||
    (OUT_OF_SCOPE_GENERAL_RE.test(trimmed) && !PORTFOLIO_ANCHOR_RE.test(trimmed))
  ) {
    return {
      originalQuery: message,
      standaloneQuery: trimmed,
      intent: 'out_of_scope',
      secondaryIntents: [],
      targetProjects: [],
      targetProjectNames: [],
      targetCategories: [],
      scope: 'specific',
      responseStyle: 'direct',
      needsHistory: false,
      resolvedFromHistory: false,
      confidence: OUT_OF_SCOPE_PERSONAL_RE.test(trimmed) ? 0.93 : 0.9,
      classifierUsed: 'deterministic',
      latencyMs: Date.now() - startedAt,
      geminiCallsUsed: 0,
    };
  }

  const explicitProjects = findAllProjectsInText(trimmed);
  const explicitTopicSwitch = EXPLICIT_NON_PROJECT_TOPIC_RE.test(trimmed);
  const hasEntityFollowUp = ENTITY_FOLLOW_UP_RE.test(trimmed);
  const hasShortProjectFollowUp =
    trimmed.split(/\s+/).length <= 10 && SHORT_PROJECT_FOLLOW_UP_RE.test(trimmed);

  const isComparison = COMPARISON_RE.test(trimmed);
  const isArchitecture = ARCHITECTURE_RE.test(trimmed);

  let targetProjects = [...explicitProjects];
  let needsHistory = false;
  let resolvedFromHistory = false;

  // Resolve project references from recent history without mis-triggering on "he/his" topic switches
  if (
    targetProjects.length === 0 &&
    !explicitTopicSwitch &&
    history.length > 0 &&
    (hasEntityFollowUp || hasShortProjectFollowUp)
  ) {
    const wantMulti =
      isComparison || /\b(those|these|both|them|they)\b/i.test(trimmed);
    const historyProjects = extractRecentProjectsFromHistory(
      history,
      wantMulti ? 2 : 1
    );
    if (historyProjects.length > 0) {
      targetProjects = historyProjects;
      needsHistory = true;
      resolvedFromHistory = true;
    }
  }

  // Collect signal flags across portfolio topics
  const hasEducation = EDUCATION_RE.test(trimmed);
  const rawHasProfile = PROFILE_RE.test(trimmed);
  const onlyEducationBackgroundProfileHit =
    hasEducation &&
    /\b(?:educational|academic)\s+background\b/i.test(trimmed) &&
    !PROFILE_RE.test(trimmed.replace(/\b(?:educational|academic)\s+background\b/gi, ''));
  const hasProfile = rawHasProfile && !onlyEducationBackgroundProfileHit;
  const hasSkills = SKILLS_RE.test(trimmed);
  const hasProjectOverview = PROJECT_OVERVIEW_RE.test(trimmed);
  const hasInternship = INTERNSHIP_RE.test(trimmed);
  const hasCertifications = CERTIFICATIONS_RE.test(trimmed);
  const hasContact = CONTACT_RE.test(trimmed);
  const isConversationalBroad = CONVERSATIONAL_BROAD_RE.test(trimmed);

  const detectedCategories: RagDocumentCategory[] = [];
  const candidateIntents: QueryIntent[] = [];

  if (isComparison) {
    candidateIntents.push('project_comparison');
    if (!detectedCategories.includes('project')) {
      detectedCategories.push('project');
    }
  }

  if (targetProjects.length > 0) {
    candidateIntents.push(isArchitecture ? 'architecture_detail' : 'project_detail');
    if (!detectedCategories.includes('project')) {
      detectedCategories.push('project');
    }
  } else if (hasProjectOverview) {
    candidateIntents.push('project_overview');
    if (!detectedCategories.includes('project')) {
      detectedCategories.push('project');
    }
  }

  if (hasProfile) {
    candidateIntents.push('profile_intro');
    detectedCategories.push('profile');
  }

  // Distinguish "Agentic AI skills" inside a project question vs standalone skills questions
  const isProjectFilteredSkillsQuestion =
    hasSkills &&
    /\b(which\s+project|what\s+project|projects?\s+use|demonstrate|shows?\s+his)\b/i.test(
      trimmed
    );

  if (hasSkills && !resolvedFromHistory && targetProjects.length === 0) {
    if (isProjectFilteredSkillsQuestion) {
      if (!candidateIntents.includes('project_overview')) {
        candidateIntents.push('project_overview');
      }
      if (!detectedCategories.includes('project')) {
        detectedCategories.push('project');
      }
      candidateIntents.push('skills_expertise');
      detectedCategories.push('skills');
    } else {
      candidateIntents.push('skills_expertise');
      detectedCategories.push('skills');
    }
  }

  if (hasInternship) {
    candidateIntents.push('internship_experience');
    detectedCategories.push('experience');
  }

  // "AI/ML experience" or "experience" without explicit internship often spans projects + skills + internships
  if (
    !hasInternship &&
    /\b(ai\/ml\s+experience|ai\s+experience|ml\s+experience|engineering\s+experience)\b/i.test(
      trimmed
    )
  ) {
    candidateIntents.push('internship_experience', 'project_overview', 'skills_expertise');
    detectedCategories.push('experience', 'project', 'skills');
  }

  if (hasEducation) {
    candidateIntents.push('education_certifications');
    detectedCategories.push('education');
  }

  if (hasCertifications) {
    if (!candidateIntents.includes('education_certifications')) {
      candidateIntents.push('education_certifications');
    }
    detectedCategories.push('certifications');
  }

  if (hasContact) {
    candidateIntents.push('contact_links');
    detectedCategories.push('profile');
  }

  if (isArchitecture && candidateIntents.length === 0) {
    candidateIntents.push('architecture_detail');
    detectedCategories.push('project');
  }

  const uniqueIntents = dedupe(candidateIntents);
  const uniqueCategories = dedupe(detectedCategories);

  const intent: QueryIntent = uniqueIntents[0] ?? 'ambiguous';
  const secondaryIntents = uniqueIntents.slice(1);

  let scope: QueryScope = 'specific';
  if (isComparison || intent === 'project_comparison') {
    scope = 'comparison';
  } else if (uniqueIntents.length > 1 || targetProjects.length > 1) {
    scope = 'multi_part';
  } else if (
    intent === 'profile_intro' ||
    intent === 'project_overview' ||
    intent === 'skills_expertise' ||
    intent === 'internship_experience' ||
    intent === 'education_certifications' ||
    intent === 'ambiguous'
  ) {
    scope = 'broad';
  }

  let responseStyle: ResponseStyle = 'direct';
  if (scope === 'comparison') {
    responseStyle = 'comparison';
  } else if (
    isArchitecture ||
    intent === 'project_detail' ||
    intent === 'architecture_detail' ||
    /\b(detail|details|deep|explain|how\s+does|walk\s+through)\b/i.test(trimmed)
  ) {
    responseStyle = 'detailed';
  } else if (scope === 'broad' || scope === 'multi_part') {
    responseStyle = 'summary';
  }

  // Confidence calibration: keep straightforward queries >= 0.85 (0 Gemini calls),
  // and route open-ended, comparative, multi-part, typo-prone, or ambiguous follow-ups < 0.85 to Gemini JSON classifier.
  let confidence = 0.72;

  if (intent === 'ambiguous') {
    confidence = 0.45;
  } else if (isComparison || isConversationalBroad || isProjectFilteredSkillsQuestion) {
    confidence = 0.68;
  } else if (resolvedFromHistory) {
    // Unambiguous single-project status or tech stack follow-up can still resolve deterministically in fallback,
    // while Gemini gets a chance to enrich nuanced follow-ups like "What makes it different?".
    confidence =
      /\b(is\s+it\s+completed|is\s+it\s+complete|status|in\s+progress)\b/i.test(trimmed) &&
      targetProjects.length === 1
        ? 0.88
        : 0.74;
  } else if (targetProjects.length === 1 && uniqueIntents.length === 1) {
    confidence = 0.94;
  } else if (
    uniqueIntents.length === 1 &&
    (intent === 'profile_intro' ||
      intent === 'internship_experience' ||
      intent === 'education_certifications' ||
      intent === 'contact_links' ||
      intent === 'skills_expertise' ||
      intent === 'project_overview')
  ) {
    confidence = trimmed.split(/\s+/).length <= 12 ? 0.91 : 0.82;
  } else if (uniqueIntents.length > 1) {
    confidence = 0.75;
  }

  const standaloneQuery = rewriteStandaloneQuery(
    trimmed,
    targetProjects,
    resolvedFromHistory,
    isComparison
  );

  return {
    originalQuery: message,
    standaloneQuery,
    intent,
    secondaryIntents,
    targetProjects,
    targetProjectNames: toProjectNames(targetProjects),
    targetCategories:
      uniqueCategories.length > 0
        ? uniqueCategories
        : intent === 'out_of_scope'
        ? []
        : ['profile', 'project'],
    scope,
    responseStyle,
    needsHistory,
    resolvedFromHistory,
    confidence,
    classifierUsed: 'deterministic',
    latencyMs: Date.now() - startedAt,
    geminiCallsUsed: 0,
  };
}

function buildClassifierSystemInstruction(): string {
  const projectList = FEATURED_PROJECTS.map(
    (p) => `- "${p.number}": ${p.name} (${p.category}; status: ${p.status})`
  ).join('\n');

  return [
    'You are the query understanding engine for Harshal Mahajan\'s AI/ML portfolio assistant (ASK HARSHAL AI).',
    'Classify the user\'s latest question using recent conversation history when needed, and return ONLY valid JSON.',
    '',
    'Canonical portfolio categories (targetCategories):',
    '- "profile": bio, introduction, interests, contact/location/links',
    '- "skills": technical skills, expertise, frameworks, languages, tools',
    '- "project": Harshal\'s 6 featured projects and architectures',
    '- "experience": internships (CloudinnTech, Infosys Springboard)',
    '- "education": Bachelor of Engineering in Artificial Intelligence & Data Science (Pune Vidhyarthi Griha\'s College of Engineering and Technology)',
    '- "certifications": CloudinnTech & Infosys Springboard Internship Certificates, Artificial Intelligence Certification, Basic Python Certification',
    '',
    'Canonical featured projects (targetProjects use 2-digit strings):',
    projectList,
    '',
    'Allowed intents:',
    '"profile_intro", "skills_expertise", "project_overview", "project_detail", "project_comparison", "architecture_detail", "internship_experience", "education_certifications", "contact_links", "out_of_scope", "ambiguous"',
    '',
    'Allowed scope: "specific" | "broad" | "comparison" | "multi_part"',
    'Allowed responseStyle: "summary" | "detailed" | "comparison" | "direct"',
    '',
    'Rules:',
    '1. Understand informal phrasing, typos (e.g. "ml plot" -> "03", "baskt lane" -> "06"), and intent.',
    '2. Resolve pronouns ("it", "that", "those", "he", "his") accurately. If user switches to internships/education/contact/skills, set targetProjects to [] and resolvedFromHistory to false.',
    '3. Questions like "What does he work on?", "What makes his projects interesting?", "What has he built so far?" usually need targetCategories including "project" (and optionally "profile" / "skills") with targetProjects: [].',
    '4. Questions like "Which project demonstrates his Agentic AI skills?" should set intent to "project_overview" or "project_detail", targetProjects to matching projects if clearly named, or [] to retrieve across projects, and targetCategories: ["project", "skills"].',
    '5. Questions asking to compare projects (or "What makes it different?" following a project turn) should include "project_comparison" (primary or secondary), responseStyle: "comparison", and include relevant targetProjects (or [] for all projects).',
    '6. Questions about unverified personal details (CGPA, marks, salary, age, address) or unrelated world trivia -> intent: "out_of_scope", targetCategories: [], targetProjects: [].',
    '7. Output JSON schema:',
    '{"intent":"...","secondaryIntents":["..."],"standaloneQuery":"resolved standalone English query","targetProjects":["03"],"targetCategories":["project"],"scope":"specific","responseStyle":"detailed","needsHistory":false,"resolvedFromHistory":false,"confidence":0.92}',
  ].join('\n');
}

function formatClassifierPrompt(
  message: string,
  history: ValidatedChatTurn[],
  fallbackPlan: QueryPlan
): string {
  const recentHistory = history
    .slice(-RAG_CONFIG.maxHistoryTurns)
    .map((turn, idx) => `${idx + 1}. ${turn.role.toUpperCase()}: ${turn.content.slice(0, 350)}`)
    .join('\n');

  return [
    recentHistory ? `Recent conversation:\n${recentHistory}` : 'Recent conversation: (none)',
    `Current user message: ${message}`,
    `Deterministic heuristic hint: intent=${fallbackPlan.intent}, targetProjects=${JSON.stringify(fallbackPlan.targetProjects)}, targetCategories=${JSON.stringify(fallbackPlan.targetCategories)}`,
    'Return strict JSON only.',
  ].join('\n\n');
}

function sanitizeClassifierOutput(
  rawText: string,
  message: string,
  fallbackPlan: QueryPlan,
  latencyMs: number,
  geminiCallsUsed: number
): QueryPlan {
  const parsed = JSON.parse(rawText) as Record<string, unknown>;

  const intent: QueryIntent = VALID_INTENTS.has(parsed.intent as QueryIntent)
    ? (parsed.intent as QueryIntent)
    : fallbackPlan.intent;

  const secondaryIntents = Array.isArray(parsed.secondaryIntents)
    ? dedupe(
        parsed.secondaryIntents.filter(
          (item): item is QueryIntent =>
            VALID_INTENTS.has(item as QueryIntent) && item !== intent
        )
      )
    : fallbackPlan.secondaryIntents;

  const targetProjects = Array.isArray(parsed.targetProjects)
    ? dedupe(
        parsed.targetProjects.filter(
          (item): item is string =>
            typeof item === 'string' && PROJECT_NAME_BY_NUMBER.has(item)
        )
      )
    : fallbackPlan.targetProjects;

  const rawCategories = Array.isArray(parsed.targetCategories)
    ? dedupe(
        parsed.targetCategories.filter((item): item is RagDocumentCategory =>
          VALID_CATEGORIES.has(item as RagDocumentCategory)
        )
      )
    : fallbackPlan.targetCategories;

  const targetCategories: RagDocumentCategory[] =
    intent === 'out_of_scope'
      ? []
      : rawCategories.length > 0
      ? rawCategories
      : targetProjects.length > 0
      ? ['project']
      : fallbackPlan.targetCategories;

  const scope: QueryScope = VALID_SCOPES.has(parsed.scope as QueryScope)
    ? (parsed.scope as QueryScope)
    : fallbackPlan.scope;

  const responseStyle: ResponseStyle = VALID_STYLES.has(
    parsed.responseStyle as ResponseStyle
  )
    ? (parsed.responseStyle as ResponseStyle)
    : fallbackPlan.responseStyle;

  const standaloneQuery =
    typeof parsed.standaloneQuery === 'string' && parsed.standaloneQuery.trim().length > 0
      ? parsed.standaloneQuery.trim()
      : fallbackPlan.standaloneQuery;

  const needsHistory =
    typeof parsed.needsHistory === 'boolean'
      ? parsed.needsHistory
      : fallbackPlan.needsHistory;

  const resolvedFromHistory =
    typeof parsed.resolvedFromHistory === 'boolean'
      ? parsed.resolvedFromHistory
      : fallbackPlan.resolvedFromHistory;

  const confidence =
    typeof parsed.confidence === 'number' &&
    Number.isFinite(parsed.confidence) &&
    parsed.confidence >= 0 &&
    parsed.confidence <= 1
      ? Number(parsed.confidence.toFixed(2))
      : 0.9;

  return {
    originalQuery: message,
    standaloneQuery,
    intent,
    secondaryIntents,
    targetProjects,
    targetProjectNames: toProjectNames(targetProjects),
    targetCategories,
    scope,
    responseStyle,
    needsHistory,
    resolvedFromHistory,
    confidence,
    classifierUsed: 'gemini_json',
    latencyMs,
    geminiCallsUsed,
  };
}

export async function understandQuery({
  message,
  history,
  apiKey,
}: UnderstandQueryInput): Promise<QueryPlan> {
  const startedAt = Date.now();
  const deterministicPlan = analyzeQueryDeterministically(message, history);

  if (
    deterministicPlan.confidence >= RAG_CONFIG.classifierConfidenceThreshold ||
    !apiKey?.trim()
  ) {
    return deterministicPlan;
  }

  let callsMade = 0;
  let lastError = 'Unknown classifier error';

  try {
    // Dynamic import prevents client components (AIAssistantSection -> knowledgeBase) from bundling @google/genai.
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    const systemInstruction = buildClassifierSystemInstruction();
    const prompt = formatClassifierPrompt(message, history, deterministicPlan);

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      const remainingBudgetMs =
        RAG_CONFIG.classifierTimeoutMs - (Date.now() - startedAt);
      if (remainingBudgetMs < 1500) {
        break;
      }

      callsMade = attempt;
      try {
        const response = await ai.models.generateContent({
          model: RAG_CONFIG.generationModel,
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0,
            maxOutputTokens: RAG_CONFIG.classifierMaxOutputTokens,
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingBudget: 0 },
            abortSignal: AbortSignal.timeout(remainingBudgetMs),
          },
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          throw new Error('Empty JSON response from query classifier.');
        }

        return sanitizeClassifierOutput(
          rawText,
          message,
          deterministicPlan,
          Date.now() - startedAt,
          callsMade
        );
      } catch (attemptError) {
        lastError =
          attemptError instanceof Error
            ? attemptError.message
            : 'Unknown classifier error';
        const isTransientOverload = /\b503\b|UNAVAILABLE/i.test(lastError);
        const remainingAfterFailure =
          RAG_CONFIG.classifierTimeoutMs - (Date.now() - startedAt);

        if (isTransientOverload && attempt === 1 && remainingAfterFailure >= 2500) {
          await new Promise((resolve) => setTimeout(resolve, 250));
          continue;
        }
        break;
      }
    }

    return {
      ...deterministicPlan,
      latencyMs: Date.now() - startedAt,
      geminiCallsUsed: callsMade,
      classifierError: lastError,
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unknown classifier error';
    return {
      ...deterministicPlan,
      latencyMs: Date.now() - startedAt,
      geminiCallsUsed: callsMade,
      classifierError: errMsg,
    };
  }
}

export function planToPreparedRetrievalQuery(plan: QueryPlan): PreparedRetrievalQuery {
  let filter: QdrantSearchFilter | undefined;

  if (plan.targetProjects.length === 1) {
    filter = { project_number: plan.targetProjects[0] };
  } else if (plan.targetCategories.length === 1 && plan.scope !== 'multi_part') {
    filter = { category: plan.targetCategories[0] };
  }

  const singleProject = plan.targetProjects.length === 1 ? plan.targetProjects[0] : null;
  const singleProjectName =
    singleProject !== null
      ? PROJECT_NAME_BY_NUMBER.get(singleProject) ?? null
      : null;

  return {
    originalQuery: plan.originalQuery,
    standaloneQuery: plan.standaloneQuery,
    filter,
    resolvedProjectNumber: singleProject,
    resolvedProjectName: singleProjectName,
    resolvedFromHistory: plan.resolvedFromHistory,
    plan,
  };
}

export function prepareRetrievalQuery(
  message: string,
  history: ValidatedChatTurn[]
): PreparedRetrievalQuery {
  const plan = analyzeQueryDeterministically(message, history);
  return planToPreparedRetrievalQuery(plan);
}
