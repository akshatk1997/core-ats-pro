import { StructuredResume, JobDescription } from '@/types';

export type ReziCheckStatus = 'pass' | 'warning' | 'fail';

export type ReziCheckCategory =
  | 'Content Analysis'
  | 'Format Optimization'
  | 'Job Optimization'
  | 'Best Practices';

export interface ReziCheckItem {
  id: string;
  number: number;
  category: ReziCheckCategory;
  title: string;
  status: ReziCheckStatus;
  earned: number;
  max: number;
  detail: string;
  evidence: string[];
  fixTip: string;
  targetTab?: 'analyzer' | 'builder' | 'improver' | 'job-matcher';
}

export interface ReziScoreResult {
  totalScore: number; // 0-100
  gradeLabel: 'Application Ready' | 'Strong' | 'Needs Optimization' | 'Critical Fixes Needed';
  passedCount: number;
  warningCount: number;
  failedCount: number;
  checks: ReziCheckItem[];
  categoryScores: Record<ReziCheckCategory, { earned: number; max: number; percent: number }>;
  flaggedTokens: {
    personalPronouns: string[];
    fillerWords: string[];
    buzzwords: string[];
    weakVerbs: string[];
    passivePhrases: string[];
    repeatedOpeningVerbs: string[];
  };
  stats: {
    totalWords: number;
    totalBullets: number;
    quantifiedBullets: number;
    quantifiedPercent: number;
    strongVerbBullets: number;
    strongVerbPercent: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    summaryWordCount: number;
  };
}

export const PERSONAL_PRONOUNS = ['i', 'me', 'my', 'mine', 'we', 'us', 'our', 'ours', 'myself', 'ourselves'];

export const FILLER_WORDS = [
  'very',
  'really',
  'just',
  'basically',
  'actually',
  'literally',
  'simply',
  'quite',
  'somewhat',
  'in order to',
  'a lot of',
  'kind of',
  'sort of',
  'due to the fact that',
  'at the end of the day',
  'various',
  'numerous',
];

export const BUZZWORDS = [
  'synergy',
  'go-getter',
  'hard worker',
  'hard-working',
  'hardworking',
  'dynamic',
  'team player',
  'think outside the box',
  'thinking outside the box',
  'results-driven',
  'results driven',
  'self-starter',
  'detail-oriented',
  'detail oriented',
  'rockstar',
  'ninja',
  'guru',
  'passionate',
  'motivated',
  'proactive',
  'value-add',
  'wheelhouse',
  'best-in-class',
  'game changer',
];

export const WEAK_OPENING_VERBS = [
  'helped',
  'worked',
  'assisted',
  'made',
  'did',
  'got',
  'handled',
  'tried',
  'participated',
  'responsible',
  'tasked',
  'supported',
  'involved',
  'used',
  'oversaw',
  'dealt',
];

export const STRONG_ACTION_VERBS = [
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'championed',
  'consolidated', 'created', 'cut', 'decreased', 'delivered', 'deployed',
  'designed', 'developed', 'directed', 'drove', 'eliminated', 'engineered',
  'enhanced', 'established', 'exceeded', 'executed', 'expanded', 'formulated',
  'generated', 'grew', 'implemented', 'improved', 'increased', 'initiated',
  'launched', 'led', 'managed', 'migrated', 'modernized', 'negotiated',
  'optimized', 'orchestrated', 'outperformed', 'pioneered', 'produced',
  'reduced', 'reengineered', 'resolved', 'scaled', 'shipped', 'spearheaded',
  'streamlined', 'strengthened', 'surpassed', 'transformed', 'unified',
];

const METRIC_REGEX = /(\d+(\.\d+)?%|\$\s?\d+[\d,.]*[kKmMbB]?|\b\d+[\d,.]*\s?(k|M|B|x|\+|hours?|hrs?|days?|weeks?|months?|years?|yrs?|engineers?|users?|clients?|customers?|projects?|teams?|members?|sprints?|campaigns?|dollars?|usd|inr|₹)\b|\b\d{2,}\b)/i;

const PASSIVE_REGEX = /\b(was|were|been|being|is|are)\s+(responsible|managed|created|developed|handled|assigned|tasked|built|led|used|done|made|completed|improved)\b/gi;

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findWholeMatches(text: string, terms: string[]): string[] {
  const found = new Set<string>();
  const lower = text.toLowerCase();
  for (const term of terms) {
    const pattern = new RegExp(`\\b${escapeRegex(term.toLowerCase())}\\b`, 'i');
    if (pattern.test(lower)) {
      found.add(term);
    }
  }
  return Array.from(found);
}

function wordCount(text: string): number {
  const trimmed = (text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function calculateReziScore(
  resume: StructuredResume,
  jobDescription?: JobDescription
): ReziScoreResult {
  const safeResume: StructuredResume = resume || {
    contactInfo: { fullName: '', email: '', phone: '', location: '' },
    summary: '',
    workExperience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    languages: [],
    leadership: [],
  };

  const contact = safeResume.contactInfo || { fullName: '', email: '', phone: '', location: '' };
  const summary = (safeResume.summary || '').trim();
  const workExp = Array.isArray(safeResume.workExperience) ? safeResume.workExperience : [];
  const eduList = Array.isArray(safeResume.education) ? safeResume.education : [];
  const skillGroups = Array.isArray(safeResume.skills) ? safeResume.skills : [];
  const projects = Array.isArray(safeResume.projects) ? safeResume.projects : [];
  const certs = Array.isArray(safeResume.certifications) ? safeResume.certifications : [];

  const allBullets = workExp.flatMap((exp) =>
    (exp?.bullets || []).map((b) => (b || '').trim()).filter(Boolean)
  );
  const projectBullets = projects.flatMap((p) =>
    (p?.bullets || []).map((b) => (b || '').trim()).filter(Boolean)
  );
  const combinedBullets = [...allBullets, ...projectBullets];

  const allSkillsFlat = skillGroups.flatMap((g) => g?.skills || []).filter(Boolean);
  const fullTextParts = [
    contact.fullName,
    summary,
    ...workExp.map((e) => `${e.role} ${e.company} ${(e.bullets || []).join(' ')}`),
    ...eduList.map((e) => `${e.degree} ${e.fieldOfStudy} ${e.institution}`),
    ...allSkillsFlat,
    ...projects.map((p) => `${p.title} ${p.description} ${(p.bullets || []).join(' ')}`),
    ...certs.map((c) => `${c.name} ${c.issuer}`),
  ];
  const fullText = fullTextParts.join(' ');
  const fullTextLower = fullText.toLowerCase();
  const totalWords = wordCount(fullText);
  const summaryWords = wordCount(summary);

  // Scan writing rules across summary + bullets
  const proseText = [summary, ...combinedBullets].join(' ');
  const pronounHits = findWholeMatches(proseText, PERSONAL_PRONOUNS);
  const fillerHits = findWholeMatches(proseText, FILLER_WORDS);
  const buzzwordHits = findWholeMatches(proseText, BUZZWORDS);

  const weakVerbBullets: string[] = [];
  const strongVerbBullets: string[] = [];
  const quantifiedBullets: string[] = [];
  const lengthIssueBullets: string[] = [];
  const openingVerbCounts: Record<string, number> = {};

  for (const bullet of combinedBullets) {
    const cleaned = bullet.replace(/^[-•*\s]+/, '').trim();
    const firstWord = (cleaned.split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z]/g, '');

    if (firstWord) {
      openingVerbCounts[firstWord] = (openingVerbCounts[firstWord] || 0) + 1;
    }

    if (
      WEAK_OPENING_VERBS.includes(firstWord) ||
      /^(worked on|helped with|responsible for|was responsible|assisted with|tasked with)/i.test(cleaned)
    ) {
      weakVerbBullets.push(cleaned);
    }

    if (STRONG_ACTION_VERBS.includes(firstWord)) {
      strongVerbBullets.push(cleaned);
    }

    if (METRIC_REGEX.test(cleaned)) {
      quantifiedBullets.push(cleaned);
    }

    const wc = wordCount(cleaned);
    if (wc < 8 || wc > 30) {
      lengthIssueBullets.push(cleaned);
    }
  }

  const repeatedOpeningVerbs = Object.entries(openingVerbCounts)
    .filter(([, count]) => count >= 3)
    .map(([verb]) => verb);

  const passiveMatches = proseText.match(PASSIVE_REGEX) || [];
  const uniquePassive = Array.from(new Set(passiveMatches.map((m) => m.toLowerCase())));

  const quantifiedPercent =
    combinedBullets.length > 0
      ? Math.round((quantifiedBullets.length / combinedBullets.length) * 100)
      : 0;
  const strongVerbPercent =
    combinedBullets.length > 0
      ? Math.round((strongVerbBullets.length / combinedBullets.length) * 100)
      : 0;

  // Job keyword analysis
  const reqSkills = (jobDescription?.requiredSkills || []).filter(Boolean);
  const toolsList = (jobDescription?.toolsAndTech || []).filter(Boolean);
  const softList = (jobDescription?.softSkills || []).filter(Boolean);

  const matchedKeywords = reqSkills.filter((k) => fullTextLower.includes(k.toLowerCase()));
  const missingKeywords = reqSkills.filter((k) => !fullTextLower.includes(k.toLowerCase()));
  const matchedTools = toolsList.filter((k) => fullTextLower.includes(k.toLowerCase()));
  const missingTools = toolsList.filter((k) => !fullTextLower.includes(k.toLowerCase()));
  const matchedSoft = softList.filter((k) => fullTextLower.includes(k.toLowerCase()));

  const checks: ReziCheckItem[] = [];

  // ============ CATEGORY 1: CONTENT ANALYSIS (10 Checks, 42 pts) ============
  // Check 1: Quantified Impact (8 pts)
  checks.push({
    id: 'rezi_01_quantified',
    number: 1,
    category: 'Content Analysis',
    title: 'Quantified Impact & Metrics',
    status: quantifiedPercent >= 50 ? 'pass' : quantifiedPercent >= 25 ? 'warning' : 'fail',
    earned:
      quantifiedPercent >= 50 ? 8 : quantifiedPercent >= 25 ? 5 : quantifiedPercent > 0 ? 2 : 0,
    max: 8,
    detail:
      combinedBullets.length === 0
        ? 'No experience bullet points found to evaluate metrics.'
        : `${quantifiedBullets.length} of ${combinedBullets.length} bullets (${quantifiedPercent}%) contain measurable numbers or metrics.`,
    evidence: combinedBullets
      .filter((b) => !METRIC_REGEX.test(b))
      .slice(0, 3),
    fixTip: 'Add real metrics (%, $, team size, time saved, volume) to at least 50% of your bullet points.',
    targetTab: 'improver',
  });

  // Check 2: No Personal Pronouns (4 pts)
  checks.push({
    id: 'rezi_02_pronouns',
    number: 2,
    category: 'Content Analysis',
    title: 'No Personal Pronouns (I, me, my, we, our)',
    status: pronounHits.length === 0 ? 'pass' : pronounHits.length <= 2 ? 'warning' : 'fail',
    earned: pronounHits.length === 0 ? 4 : pronounHits.length <= 2 ? 2 : 0,
    max: 4,
    detail:
      pronounHits.length === 0
        ? 'Clean implied first-person style with zero personal pronouns.'
        : `Found ${pronounHits.length} personal pronoun(s): ${pronounHits.join(', ')}.`,
    evidence: pronounHits,
    fixTip: 'Remove pronouns like "I", "my", "we", "our" and start bullets directly with action verbs.',
    targetTab: 'improver',
  });

  // Check 3: Filler Words (4 pts)
  checks.push({
    id: 'rezi_03_filler',
    number: 3,
    category: 'Content Analysis',
    title: 'No Unnecessary Filler Words',
    status: fillerHits.length === 0 ? 'pass' : fillerHits.length <= 2 ? 'warning' : 'fail',
    earned: fillerHits.length === 0 ? 4 : fillerHits.length <= 2 ? 2 : 0,
    max: 4,
    detail:
      fillerHits.length === 0
        ? 'Writing is concise with zero fluff or filler phrases.'
        : `Detected filler words/phrases: ${fillerHits.join(', ')}.`,
    evidence: fillerHits,
    fixTip: 'Cut modifiers like "very", "really", "just", "in order to", and "various" for punchier prose.',
    targetTab: 'improver',
  });

  // Check 4: Buzzwords & Clichés (4 pts)
  checks.push({
    id: 'rezi_04_buzzwords',
    number: 4,
    category: 'Content Analysis',
    title: 'Free of Generic Buzzwords & Clichés',
    status: buzzwordHits.length === 0 ? 'pass' : buzzwordHits.length <= 2 ? 'warning' : 'fail',
    earned: buzzwordHits.length === 0 ? 4 : buzzwordHits.length <= 2 ? 2 : 0,
    max: 4,
    detail:
      buzzwordHits.length === 0
        ? 'Zero overused corporate buzzwords or empty clichés detected.'
        : `Found buzzword(s): ${buzzwordHits.join(', ')}.`,
    evidence: buzzwordHits,
    fixTip: 'Replace vague buzzwords ("results-driven", "team player", "dynamic") with concrete skills and outcomes.',
    targetTab: 'improver',
  });

  // Check 5: Weak Action Verbs (5 pts)
  checks.push({
    id: 'rezi_05_weak_verbs',
    number: 5,
    category: 'Content Analysis',
    title: 'Avoid Weak Opening Verbs',
    status: weakVerbBullets.length === 0 ? 'pass' : weakVerbBullets.length <= 1 ? 'warning' : 'fail',
    earned: weakVerbBullets.length === 0 ? 5 : weakVerbBullets.length <= 1 ? 3 : 0,
    max: 5,
    detail:
      weakVerbBullets.length === 0
        ? 'No weak verbs ("helped", "worked on", "assisted", "responsible for") detected.'
        : `${weakVerbBullets.length} bullet(s) open with a weak or vague verb.`,
    evidence: weakVerbBullets.slice(0, 3),
    fixTip: 'Replace weak starters with high-ownership verbs like Spearheaded, Engineered, Optimized, Delivered.',
    targetTab: 'improver',
  });

  // Check 6: Strong Action Verb Density (4 pts)
  checks.push({
    id: 'rezi_06_strong_verbs',
    number: 6,
    category: 'Content Analysis',
    title: 'Strong Action Verb Density',
    status: strongVerbPercent >= 70 ? 'pass' : strongVerbPercent >= 40 ? 'warning' : 'fail',
    earned: strongVerbPercent >= 70 ? 4 : strongVerbPercent >= 40 ? 2 : 1,
    max: 4,
    detail: `${strongVerbBullets.length} of ${combinedBullets.length} bullets (${strongVerbPercent}%) start with high-impact action verbs.`,
    evidence: [],
    fixTip: 'Target ≥70% of bullets starting with strong past/present action verbs.',
    targetTab: 'improver',
  });

  // Check 7: Passive Voice Check (3 pts)
  checks.push({
    id: 'rezi_07_passive_voice',
    number: 7,
    category: 'Content Analysis',
    title: 'Active Voice (No Passive Constructions)',
    status: uniquePassive.length === 0 ? 'pass' : uniquePassive.length === 1 ? 'warning' : 'fail',
    earned: uniquePassive.length === 0 ? 3 : uniquePassive.length === 1 ? 1 : 0,
    max: 3,
    detail:
      uniquePassive.length === 0
        ? 'Active voice maintained across summary and experience bullets.'
        : `Detected passive phrasing: ${uniquePassive.join(', ')}.`,
    evidence: uniquePassive,
    fixTip: 'Rewrite passive phrases ("was managed", "were created") into direct active statements.',
    targetTab: 'improver',
  });

  // Check 8: Bullet Length (4 pts)
  checks.push({
    id: 'rezi_08_bullet_length',
    number: 8,
    category: 'Content Analysis',
    title: 'Optimal Bullet Point Length (8–30 words)',
    status:
      combinedBullets.length > 0 && lengthIssueBullets.length === 0
        ? 'pass'
        : lengthIssueBullets.length <= 2
        ? 'warning'
        : 'fail',
    earned:
      combinedBullets.length > 0 && lengthIssueBullets.length === 0
        ? 4
        : lengthIssueBullets.length <= 2
        ? 2
        : 0,
    max: 4,
    detail:
      lengthIssueBullets.length === 0
        ? 'Every bullet point falls inside the optimal 8–30 word scannability range.'
        : `${lengthIssueBullets.length} bullet(s) are too short (<8 words) or too long (>30 words).`,
    evidence: lengthIssueBullets.slice(0, 3),
    fixTip: 'Aim for 12–25 words (1–2 lines) per bullet for recruiter skimming.',
    targetTab: 'improver',
  });

  // Check 9: Bullet Count per Role (3 pts)
  const rolesWithOptimalBullets = workExp.filter(
    (e) => (e.bullets || []).length >= 3 && (e.bullets || []).length <= 6
  ).length;
  checks.push({
    id: 'rezi_09_bullet_consistency',
    number: 9,
    category: 'Content Analysis',
    title: 'Bullet Consistency (3–6 per Role)',
    status:
      workExp.length > 0 && rolesWithOptimalBullets === workExp.length
        ? 'pass'
        : rolesWithOptimalBullets > 0
        ? 'warning'
        : 'fail',
    earned:
      workExp.length > 0 && rolesWithOptimalBullets === workExp.length
        ? 3
        : rolesWithOptimalBullets > 0
        ? 1
        : 0,
    max: 3,
    detail:
      workExp.length === 0
        ? 'No work experience roles found.'
        : `${rolesWithOptimalBullets} of ${workExp.length} role(s) have 3–6 bullet points.`,
    evidence: workExp
      .filter((e) => (e.bullets || []).length < 3 || (e.bullets || []).length > 6)
      .map((e) => `${e.role} @ ${e.company} (${(e.bullets || []).length} bullets)`),
    fixTip: 'Use the AI Bullet Generator to give every role 3–5 focused achievement bullets.',
    targetTab: 'improver',
  });

  // Check 10: No Repeated Opening Verbs (3 pts)
  checks.push({
    id: 'rezi_10_verb_variety',
    number: 10,
    category: 'Content Analysis',
    title: 'Action Verb Variety (No 3× Repeats)',
    status: repeatedOpeningVerbs.length === 0 ? 'pass' : 'warning',
    earned: repeatedOpeningVerbs.length === 0 ? 3 : 1,
    max: 3,
    detail:
      repeatedOpeningVerbs.length === 0
        ? 'Great variety — no opening verb is overused 3+ times.'
        : `Overused opening verb(s) (3+ times): ${repeatedOpeningVerbs.join(', ')}.`,
    evidence: repeatedOpeningVerbs,
    fixTip: 'Vary opening verbs across bullets to showcase broader leadership and execution skills.',
    targetTab: 'improver',
  });

  // ============ CATEGORY 2: FORMAT OPTIMIZATION (6 Checks, 22 pts) ============
  // Check 11: Contact Info Completeness (5 pts)
  const missingContact: string[] = [];
  if (!contact.fullName?.trim()) missingContact.push('Full Name');
  if (!contact.email?.trim()) missingContact.push('Email');
  if (!contact.phone?.trim()) missingContact.push('Phone');
  if (!contact.location?.trim()) missingContact.push('Location');
  checks.push({
    id: 'rezi_11_contact',
    number: 11,
    category: 'Format Optimization',
    title: 'Complete Contact Header',
    status: missingContact.length === 0 ? 'pass' : missingContact.length === 1 ? 'warning' : 'fail',
    earned: Math.max(0, 5 - missingContact.length * 1.5),
    max: 5,
    detail:
      missingContact.length === 0
        ? 'Full name, email, phone, and location are all present and ATS-parseable.'
        : `Missing contact field(s): ${missingContact.join(', ')}.`,
    evidence: missingContact,
    fixTip: 'Complete all contact details in the Resume Builder Contact tab.',
    targetTab: 'builder',
  });

  // Check 12: Professional Profile Links (3 pts)
  const hasLinks = Boolean(contact.linkedin?.trim() || contact.github?.trim() || contact.portfolio?.trim());
  checks.push({
    id: 'rezi_12_links',
    number: 12,
    category: 'Format Optimization',
    title: 'LinkedIn / Portfolio / GitHub Link',
    status: hasLinks ? 'pass' : 'warning',
    earned: hasLinks ? 3 : 1,
    max: 3,
    detail: hasLinks
      ? 'At least one professional profile link is included in the header.'
      : 'No LinkedIn, GitHub, or portfolio link detected.',
    evidence: [],
    fixTip: 'Add your LinkedIn URL or portfolio link to increase recruiter trust and callbacks.',
    targetTab: 'builder',
  });

  // Check 13: Standard ATS Section Headers (4 pts)
  const coreSectionsPresent = [
    summary.length > 0 ? 'Summary' : '',
    workExp.length > 0 ? 'Work Experience' : '',
    eduList.length > 0 ? 'Education' : '',
    allSkillsFlat.length > 0 ? 'Skills' : '',
  ].filter(Boolean);
  checks.push({
    id: 'rezi_13_headers',
    number: 13,
    category: 'Format Optimization',
    title: 'Standard ATS Section Headers',
    status:
      coreSectionsPresent.length === 4
        ? 'pass'
        : coreSectionsPresent.length === 3
        ? 'warning'
        : 'fail',
    earned: coreSectionsPresent.length,
    max: 4,
    detail: `${coreSectionsPresent.length} of 4 standard ATS sections detected (${coreSectionsPresent.join(', ') || 'None'}).`,
    evidence: [],
    fixTip: 'Ensure Summary, Work Experience, Education, and Skills sections are all populated.',
    targetTab: 'builder',
  });

  // Check 14: Resume Word Count / Page Length (4 pts)
  const lengthOk = totalWords >= 220 && totalWords <= 950;
  checks.push({
    id: 'rezi_14_length',
    number: 14,
    category: 'Format Optimization',
    title: 'Optimal Resume Length (220–950 words)',
    status: lengthOk ? 'pass' : totalWords >= 120 ? 'warning' : 'fail',
    earned: lengthOk ? 4 : totalWords >= 120 ? 2 : 0,
    max: 4,
    detail: `Total resume word count is ${totalWords} words (${totalWords <= 550 ? '1-page ideal' : totalWords <= 950 ? '2-page range' : 'needs trimming'}).`,
    evidence: [],
    fixTip: 'Target 350–600 words for a crisp 1-page resume, or 600–900 words for senior 2-page resumes.',
    targetTab: 'builder',
  });

  // Check 15: Skills Section Structure (3 pts)
  checks.push({
    id: 'rezi_15_skills_count',
    number: 15,
    category: 'Format Optimization',
    title: 'Structured Skills Inventory (≥ 6 Skills)',
    status: allSkillsFlat.length >= 6 ? 'pass' : allSkillsFlat.length >= 3 ? 'warning' : 'fail',
    earned: allSkillsFlat.length >= 6 ? 3 : allSkillsFlat.length >= 3 ? 1 : 0,
    max: 3,
    detail: `${allSkillsFlat.length} distinct skill(s) organized across ${skillGroups.length} group(s).`,
    evidence: [],
    fixTip: 'List 8–18 relevant hard skills, tools, and domain competencies grouped by category.',
    targetTab: 'builder',
  });

  // Check 16: Date Formatting Consistency (3 pts)
  const entriesWithDates =
    workExp.filter((e) => e.startDate && e.endDate).length +
    eduList.filter((e) => e.startDate && e.endDate).length;
  const totalEntries = workExp.length + eduList.length;
  checks.push({
    id: 'rezi_16_dates',
    number: 16,
    category: 'Format Optimization',
    title: 'Consistent Start & End Dates',
    status: totalEntries > 0 && entriesWithDates === totalEntries ? 'pass' : entriesWithDates > 0 ? 'warning' : 'fail',
    earned: totalEntries > 0 && entriesWithDates === totalEntries ? 3 : entriesWithDates > 0 ? 1 : 0,
    max: 3,
    detail:
      totalEntries === 0
        ? 'No dated entries found.'
        : `${entriesWithDates} of ${totalEntries} experience/education entries have complete date ranges.`,
    evidence: [],
    fixTip: 'Provide start and end dates on every role and degree so ATS timelines parse accurately.',
    targetTab: 'builder',
  });

  // ============ CATEGORY 3: JOB OPTIMIZATION (4 Checks, 22 pts) ============
  // Check 17: Required Hard Skills Match (10 pts)
  const kwRatio = reqSkills.length > 0 ? matchedKeywords.length / reqSkills.length : allSkillsFlat.length >= 6 ? 0.8 : 0.5;
  checks.push({
    id: 'rezi_17_keyword_match',
    number: 17,
    category: 'Job Optimization',
    title: 'Target JD Hard Skills Match Rate',
    status: kwRatio >= 0.7 ? 'pass' : kwRatio >= 0.45 ? 'warning' : 'fail',
    earned: Math.round(kwRatio * 10),
    max: 10,
    detail:
      reqSkills.length > 0
        ? `Matched ${matchedKeywords.length} of ${reqSkills.length} required keywords (${Math.round(kwRatio * 100)}%).`
        : 'No target job description attached — scoring based on skills density.',
    evidence: missingKeywords.slice(0, 5),
    fixTip:
      missingKeywords.length > 0
        ? `Add missing required terms naturally: ${missingKeywords.slice(0, 4).join(', ')}.`
        : 'Strong keyword alignment with the target role.',
    targetTab: 'job-matcher',
  });

  // Check 18: Missing Critical Keywords Count (4 pts)
  checks.push({
    id: 'rezi_18_missing_kw',
    number: 18,
    category: 'Job Optimization',
    title: 'Low Missing Keyword Gap (≤ 2 Missing)',
    status: missingKeywords.length === 0 ? 'pass' : missingKeywords.length <= 2 ? 'warning' : 'fail',
    earned: missingKeywords.length === 0 ? 4 : missingKeywords.length <= 2 ? 2 : 0,
    max: 4,
    detail:
      missingKeywords.length === 0
        ? 'Zero required job description keywords are missing.'
        : `${missingKeywords.length} required keyword(s) missing from resume.`,
    evidence: missingKeywords.slice(0, 5),
    fixTip: 'Use the AI Keyword Targeting / Job Matcher to weave missing phrases into Skills & Experience.',
    targetTab: 'job-matcher',
  });

  // Check 19: Tools & Technology Coverage (4 pts)
  const toolRatio = toolsList.length > 0 ? matchedTools.length / toolsList.length : allSkillsFlat.length >= 4 ? 0.8 : 0.5;
  checks.push({
    id: 'rezi_19_tools',
    number: 19,
    category: 'Job Optimization',
    title: 'Tools & Technical Stack Alignment',
    status: toolRatio >= 0.7 ? 'pass' : toolRatio >= 0.4 ? 'warning' : 'fail',
    earned: Math.round(toolRatio * 4),
    max: 4,
    detail:
      toolsList.length > 0
        ? `Matched ${matchedTools.length} of ${toolsList.length} tools/technologies listed in target JD.`
        : 'Based on resume skills inventory.',
    evidence: missingTools.slice(0, 4),
    fixTip: 'Explicitly mention relevant platforms, frameworks, and tools in both Skills and Experience.',
    targetTab: 'job-matcher',
  });

  // Check 20: Soft Skills Alignment (4 pts)
  const softRatio = softList.length > 0 ? matchedSoft.length / softList.length : 0.75;
  checks.push({
    id: 'rezi_20_soft_skills',
    number: 20,
    category: 'Job Optimization',
    title: 'Soft Skills & Leadership Alignment',
    status: softRatio >= 0.6 ? 'pass' : softRatio >= 0.3 ? 'warning' : 'fail',
    earned: Math.round(softRatio * 4),
    max: 4,
    detail:
      softList.length > 0
        ? `Matched ${matchedSoft.length} of ${softList.length} soft skills from target JD.`
        : 'Demonstrate leadership, communication, and collaboration through action bullets.',
    evidence: softList.filter((s) => !fullTextLower.includes(s.toLowerCase())).slice(0, 3),
    fixTip: 'Show soft skills through outcomes rather than listing buzzwords alone.',
    targetTab: 'improver',
  });

  // ============ CATEGORY 4: BEST PRACTICES (3 Checks, 14 pts) ============
  // Check 21: Professional Summary Length (5 pts)
  checks.push({
    id: 'rezi_21_summary',
    number: 21,
    category: 'Best Practices',
    title: 'Focused Executive Summary (20–65 words)',
    status: summaryWords >= 20 && summaryWords <= 65 ? 'pass' : summaryWords >= 10 ? 'warning' : 'fail',
    earned: summaryWords >= 20 && summaryWords <= 65 ? 5 : summaryWords >= 10 ? 3 : 0,
    max: 5,
    detail: `Summary length is ${summaryWords} words (Rezi best practice: 20–65 words).`,
    evidence: [],
    fixTip: 'Use the AI Summary Generator to craft a concise 2–3 sentence summary matching your target role.',
    targetTab: 'improver',
  });

  // Check 22: Experience History & Depth (5 pts)
  checks.push({
    id: 'rezi_22_experience_depth',
    number: 22,
    category: 'Best Practices',
    title: 'Substantial Work Experience History',
    status: workExp.length >= 2 ? 'pass' : workExp.length === 1 ? 'warning' : 'fail',
    earned: workExp.length >= 2 ? 5 : workExp.length === 1 ? 3 : 0,
    max: 5,
    detail: `${workExp.length} work experience position(s) parsed in chronological layout.`,
    evidence: [],
    fixTip: 'Include relevant roles, internships, or projects in reverse-chronological order.',
    targetTab: 'builder',
  });

  // Check 23: Education & Credentials (4 pts)
  const hasEduOrCert = eduList.length > 0 || certs.length > 0;
  checks.push({
    id: 'rezi_23_education',
    number: 23,
    category: 'Best Practices',
    title: 'Education & Certifications Included',
    status: eduList.length > 0 && certs.length > 0 ? 'pass' : hasEduOrCert ? 'warning' : 'fail',
    earned: eduList.length > 0 && certs.length > 0 ? 4 : eduList.length > 0 ? 3 : certs.length > 0 ? 2 : 0,
    max: 4,
    detail: `${eduList.length} education entry(ies) and ${certs.length} certification(s) detected.`,
    evidence: [],
    fixTip: 'Add your highest degree and relevant industry certifications to pass baseline screening.',
    targetTab: 'builder',
  });

  // Aggregate totals
  const rawTotal = checks.reduce((acc, c) => acc + c.earned, 0);
  const rawMax = checks.reduce((acc, c) => acc + c.max, 0);
  const totalScore = Math.min(100, Math.max(0, Math.round((rawTotal / rawMax) * 100)));

  const categories: ReziCheckCategory[] = [
    'Content Analysis',
    'Format Optimization',
    'Job Optimization',
    'Best Practices',
  ];

  const categoryScores = categories.reduce((acc, cat) => {
    const items = checks.filter((c) => c.category === cat);
    const earned = Math.round(items.reduce((s, i) => s + i.earned, 0));
    const max = Math.round(items.reduce((s, i) => s + i.max, 0));
    acc[cat] = { earned, max, percent: max > 0 ? Math.round((earned / max) * 100) : 0 };
    return acc;
  }, {} as Record<ReziCheckCategory, { earned: number; max: number; percent: number }>);

  const passedCount = checks.filter((c) => c.status === 'pass').length;
  const warningCount = checks.filter((c) => c.status === 'warning').length;
  const failedCount = checks.filter((c) => c.status === 'fail').length;

  let gradeLabel: ReziScoreResult['gradeLabel'] = 'Critical Fixes Needed';
  if (totalScore >= 89) gradeLabel = 'Application Ready';
  else if (totalScore >= 75) gradeLabel = 'Strong';
  else if (totalScore >= 55) gradeLabel = 'Needs Optimization';

  return {
    totalScore,
    gradeLabel,
    passedCount,
    warningCount,
    failedCount,
    checks,
    categoryScores,
    flaggedTokens: {
      personalPronouns: pronounHits,
      fillerWords: fillerHits,
      buzzwords: buzzwordHits,
      weakVerbs: weakVerbBullets,
      passivePhrases: uniquePassive,
      repeatedOpeningVerbs,
    },
    stats: {
      totalWords,
      totalBullets: combinedBullets.length,
      quantifiedBullets: quantifiedBullets.length,
      quantifiedPercent,
      strongVerbBullets: strongVerbBullets.length,
      strongVerbPercent,
      matchedKeywords,
      missingKeywords,
      summaryWordCount: summaryWords,
    },
  };
}
