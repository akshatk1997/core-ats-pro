import { StructuredResume, JobDescription } from '@/types';
import { PERSONAL_PRONOUNS, FILLER_WORDS, BUZZWORDS, WEAK_OPENING_VERBS } from './reziScoreEngine';

export interface ReziBulletAudit {
  hasPronouns: string[];
  hasFillers: string[];
  hasBuzzwords: string[];
  hasWeakVerb: boolean;
  hasMetric: boolean;
  wordCount: number;
  autoCleaned: string;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function auditSingleBullet(text: string): ReziBulletAudit {
  const safe = (text || '').trim();
  const lower = safe.toLowerCase();

  const hasPronouns = PERSONAL_PRONOUNS.filter((p) =>
    new RegExp(`\\b${escapeRegExp(p)}\\b`, 'i').test(lower)
  );
  const hasFillers = FILLER_WORDS.filter((f) =>
    new RegExp(`\\b${escapeRegExp(f)}\\b`, 'i').test(lower)
  );
  const hasBuzzwords = BUZZWORDS.filter((b) =>
    new RegExp(`\\b${escapeRegExp(b)}\\b`, 'i').test(lower)
  );

  const firstWord = (safe.split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z]/g, '');
  const hasWeakVerb =
    WEAK_OPENING_VERBS.includes(firstWord) ||
    /^(worked on|helped with|responsible for|was responsible|assisted with|tasked with)/i.test(safe);

  const hasMetric = /(\d+(\.\d+)?%|\$\s?\d+[\d,.]*[kKmMbB]?|\b\d+[\d,.]*\s?(k|M|B|x|\+|hours?|days?|weeks?|months?|years?|engineers?|users?|clients?|customers?|projects?|teams?|members?|sprints?)\b)/i.test(
    safe
  );

  // Auto-clean sentence deterministically
  let cleaned = safe
    .replace(/^(i\s+|we\s+|my\s+)/i, '')
    .replace(/^(was responsible for|responsible for|worked on|helped with|assisted with|tasked with|participated in)\s+/i, 'Spearheaded ')
    .replace(/^(helped|worked|assisted|handled|supported|made|did)\s+/i, 'Delivered ')
    .replace(/\bin order to\b/gi, 'to')
    .replace(/\ba lot of\b/gi, 'multiple')
    .replace(/\bdue to the fact that\b/gi, 'because')
    .replace(/\b(very|really|just|actually|basically|literally|simply|quite|somewhat)\s+/gi, '')
    .replace(/\b(my|our)\s+/gi, 'the ')
    .replace(/\b(synergy|go-getter|hard worker|rockstar|ninja|guru)\b/gi, 'measurable execution')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    if (!/[.!?]$/.test(cleaned)) cleaned += '.';
  }

  return {
    hasPronouns,
    hasFillers,
    hasBuzzwords,
    hasWeakVerb,
    hasMetric,
    wordCount: safe ? safe.split(/\s+/).length : 0,
    autoCleaned: cleaned,
  };
}

export function generateReziBullets(params: {
  role: string;
  company: string;
  focusArea: string;
  skills: string[];
  targetJob?: JobDescription;
}): string[] {
  const role = params.role?.trim() || 'Professional';
  const company = params.company?.trim() || 'the organization';
  const focus = params.focusArea?.trim() || 'operational delivery and cross-functional execution';
  const skillPool = [
    ...(params.skills || []),
    ...(params.targetJob?.requiredSkills || []),
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  const s1 = skillPool[0] || 'modern tooling';
  const s2 = skillPool[1] || 'cross-functional workflows';
  const s3 = skillPool[2] || 'data-driven reporting';

  return [
    `Spearheaded ${focus} as ${role} at ${company}, leveraging ${s1} to streamline delivery [add metric, e.g., by 20%].`,
    `Engineered standardized workflows integrating ${s1} and ${s2}, improving execution consistency across [N] stakeholders.`,
    `Analyzed operational bottlenecks using ${s3} to prioritize high-impact initiatives and reduce turnaround time by [X%].`,
    `Directed cross-functional alignment for key ${role.toLowerCase()} deliverables, maintaining [X%] on-time milestone completion.`,
    `Optimized recurring reporting and documentation practices using ${s2}, cutting manual overhead by [X] hours per week.`,
  ];
}

export function generateReziSummary(
  resume: StructuredResume,
  targetJob?: JobDescription,
  tone: 'executive' | 'technical' | 'concise' = 'executive'
): string {
  const topRole =
    targetJob?.title ||
    resume?.workExperience?.[0]?.role ||
    'Experienced Professional';
  const topCompany = resume?.workExperience?.[0]?.company;
  const expCount = resume?.workExperience?.length || 0;
  const topSkills = (resume?.skills || [])
    .flatMap((g) => g.skills || [])
    .filter(Boolean)
    .slice(0, 4);
  const jdSkills = (targetJob?.requiredSkills || []).slice(0, 3);
  const mergedSkills = Array.from(new Set([...topSkills, ...jdSkills])).slice(0, 4);
  const skillsText = mergedSkills.length > 0 ? mergedSkills.join(', ') : 'process optimization and strategic execution';
  const targetCompany = targetJob?.company ? ` at ${targetJob.company}` : '';

  if (tone === 'technical') {
    return `${topRole} specializing in ${skillsText}. ${topCompany ? `Delivered measurable engineering and operational outcomes at ${topCompany}` : `Track record of delivering reliable technical solutions`} across ${expCount > 1 ? `${expCount} roles` : 'end-to-end project lifecycles'}. Focused on scalable architecture, clean execution, and high-reliability delivery${targetCompany}.`;
  }

  if (tone === 'concise') {
    return `${topRole} with hands-on expertise in ${skillsText}. ${topCompany ? `Experienced driving measurable outcomes at ${topCompany}.` : 'Proven record of executing complex initiatives on schedule.'} Ready to contribute immediate impact${targetCompany}.`;
  }

  return `Accomplished ${topRole} with proven experience across ${skillsText}${topCompany ? `, including key contributions at ${topCompany}` : ''}. Recognized for translating complex requirements into measurable business outcomes, aligning cross-functional stakeholders, and elevating execution standards. Targeting ${topRole} opportunities${targetCompany}.`;
}

export interface ResignationLetterInput {
  candidateName: string;
  currentRole: string;
  companyName: string;
  managerName: string;
  lastWorkingDay: string;
  reason: 'career_growth' | 'new_opportunity' | 'relocation' | 'personal' | 'education';
  tone: 'grateful' | 'formal' | 'brief';
}

export function generateResignationLetter(input: ResignationLetterInput): string {
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const manager = input.managerName?.trim() || 'Hiring Manager';
  const company = input.companyName?.trim() || 'the company';
  const role = input.currentRole?.trim() || 'my current position';
  const lastDay = input.lastWorkingDay?.trim() || '[Last Working Day]';
  const name = input.candidateName?.trim() || 'Candidate';

  const reasonMap: Record<ResignationLetterInput['reason'], string> = {
    career_growth: 'as I take the next step in my career growth',
    new_opportunity: 'having accepted a new professional opportunity',
    relocation: 'due to an upcoming relocation',
    personal: 'for personal reasons',
    education: 'to pursue further education and specialization',
  };

  if (input.tone === 'brief') {
    return `${dateStr}

Dear ${manager},

Please accept this letter as formal notice of my resignation from my position as ${role} at ${company}, effective ${lastDay}.

During my remaining time here, I am committed to ensuring a smooth transition by completing pending deliverables and documenting key processes.

Thank you for the opportunity to contribute to the team.

Sincerely,
${name}`;
  }

  if (input.tone === 'formal') {
    return `${dateStr}

Dear ${manager},

I am writing to formally notify you of my resignation from my role as ${role} at ${company}, ${reasonMap[input.reason]}. My final day of employment will be ${lastDay}.

Over the next transition period, I will prioritize handing over active responsibilities, updating project documentation, and supporting the onboarding of my successor to ensure uninterrupted operations.

I appreciate the professional experiences and opportunities gained during my tenure at ${company}. Please let me know how I can best assist during the transition.

Sincerely,
${name}`;
  }

  return `${dateStr}

Dear ${manager},

Please accept this letter as formal notice of my resignation from my position as ${role} at ${company}, effective ${lastDay}. This decision comes ${reasonMap[input.reason]}.

Working with you and the team at ${company} has been a rewarding chapter of my career. I am genuinely grateful for the guidance, collaboration, and growth opportunities I experienced throughout my time here.

I am fully committed to making this transition seamless. Over my remaining time, I will complete active priorities, organize documentation, and assist with training or knowledge transfer for the team.

Thank you again for your support. I look forward to staying in touch and wish you and ${company} continued success.

Warm regards,
${name}`;
}
