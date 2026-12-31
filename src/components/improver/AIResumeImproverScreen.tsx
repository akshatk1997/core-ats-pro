import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  MessageSquare,
  Plus,
  Wand2,
  FileText,
  Copy,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { ResumeVersion, JobDescription } from '@/types';
import { analyzeBulletPoint } from '@/lib/aiImprover';
import {
  auditSingleBullet,
  generateReziBullets,
  generateReziSummary,
} from '@/lib/reziAIWriter';
import { Badge } from '../ui/Badge';

interface AIResumeImproverScreenProps {
  activeResume: ResumeVersion;
  targetJob?: JobDescription;
  onUpdateBullet: (expId: string, bulletIndex: number, newText: string) => void;
  onAddBullet?: (expId: string, newBullet: string) => void;
  onUpdateSummary?: (newSummary: string) => void;
}

export const AIResumeImproverScreen: React.FC<AIResumeImproverScreenProps> = ({
  activeResume,
  targetJob,
  onUpdateBullet,
  onAddBullet,
  onUpdateSummary,
}) => {
  const workExperience = activeResume?.content?.workExperience || [];
  const [writerTab, setWriterTab] = useState<'editor' | 'generator' | 'summary'>('editor');
  const [selectedExpId, setSelectedExpId] = useState<string>(workExperience[0]?.id || '');
  const [selectedBulletIndex, setSelectedBulletIndex] = useState<number>(0);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGeneratingCustom, setIsGeneratingCustom] = useState(false);
  const [customSuggestion, setCustomSuggestion] = useState<string | null>(null);
  const [appliedSuccess, setAppliedSuccess] = useState<string | null>(null);

  // Bullet Generator state
  const [focusArea, setFocusArea] = useState('');
  const [genSkills, setGenSkills] = useState(
    (activeResume?.content?.skills || [])
      .flatMap((g) => g.skills || [])
      .slice(0, 4)
      .join(', ')
  );
  const [generatedBullets, setGeneratedBullets] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Summary Generator state
  const [summaryTone, setSummaryTone] = useState<'executive' | 'technical' | 'concise'>('executive');
  const [draftSummary, setDraftSummary] = useState<string>(
    activeResume?.content?.summary || ''
  );

  const activeExp = workExperience.find((e) => e.id === selectedExpId) || workExperience[0];
  const currentBulletText = activeExp?.bullets?.[selectedBulletIndex] || '';

  const analysis = analyzeBulletPoint(currentBulletText);
  const reziBullet = auditSingleBullet(currentBulletText);

  const showToast = (msg: string) => {
    setAppliedSuccess(msg);
    setTimeout(() => setAppliedSuccess(null), 3000);
  };

  const handleApplySuggestion = (revisedText: string) => {
    if (activeExp) {
      onUpdateBullet(activeExp.id, selectedBulletIndex, revisedText);
    }
    showToast('Bullet updated! Live ATS & Rezi 23-Point scores recalculated.');
  };

  const handleCustomRewrite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;

    setIsGeneratingCustom(true);
    setTimeout(() => {
      const cleanedBase = reziBullet.autoCleaned.replace(/\.$/, '');
      let customText = cleanedBase;
      const lowerPrompt = customPrompt.toLowerCase();

      if (lowerPrompt.includes('short') || lowerPrompt.includes('concise')) {
        const words = cleanedBase.split(/\s+/).slice(0, 14).join(' ');
        customText = `${words}.`;
      } else if (lowerPrompt.includes('jira') || lowerPrompt.includes('agile')) {
        customText = `${cleanedBase} within an Agile/Jira delivery workflow.`;
      } else if (lowerPrompt.includes('metric') || lowerPrompt.includes('impact')) {
        customText = `${cleanedBase}, achieving [add real metric, e.g., X% efficiency gain].`;
      } else {
        customText = `${cleanedBase} — tailored for ${customPrompt.trim()}.`;
      }

      setCustomSuggestion(customText);
      setIsGeneratingCustom(false);
    }, 450);
  };

  const handleGenerateBullets = (e: React.FormEvent) => {
    e.preventDefault();
    const skillArr = genSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const list = generateReziBullets({
      role: activeExp?.role || targetJob?.title || 'Professional',
      company: activeExp?.company || 'the organization',
      focusArea,
      skills: skillArr,
      targetJob,
    });
    setGeneratedBullets(list);
  };

  const handleInsertGeneratedBullet = (bullet: string) => {
    if (activeExp && onAddBullet) {
      onAddBullet(activeExp.id, bullet);
      showToast(`Added bullet to ${activeExp.role} @ ${activeExp.company}!`);
    } else {
      navigator.clipboard.writeText(bullet);
      showToast('Copied bullet to clipboard (add it inside Resume Builder).');
    }
  };

  const handleGenerateSummary = (tone: 'executive' | 'technical' | 'concise') => {
    setSummaryTone(tone);
    const generated = generateReziSummary(activeResume.content, targetJob, tone);
    setDraftSummary(generated);
  };

  const handleSaveSummary = () => {
    if (onUpdateSummary && draftSummary.trim()) {
      onUpdateSummary(draftSummary.trim());
      showToast('Professional summary updated & Rezi score recalculated!');
    } else if (draftSummary.trim()) {
      navigator.clipboard.writeText(draftSummary.trim());
      showToast('Summary copied to clipboard!');
    }
  };

  const summaryWordCount = draftSummary.trim() ? draftSummary.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <Sparkles className="w-5 h-5 text-brand-600" />
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              Rezi-Style AI Writer Suite & Bullet Intelligence
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Audit bullets for pronouns, filler words, buzzwords & weak verbs — or generate tailored bullets & summaries in 1 click.
          </p>
        </div>

        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Zero Fake Metrics Guarantee</span>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap gap-1.5 w-fit">
        <button
          onClick={() => setWriterTab('editor')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-2 transition-all ${
            writerTab === 'editor'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Bullet Point Editor</span>
        </button>
        <button
          onClick={() => setWriterTab('generator')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-2 transition-all ${
            writerTab === 'generator'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>AI Bullet Point Generator</span>
        </button>
        <button
          onClick={() => setWriterTab('summary')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-2 transition-all ${
            writerTab === 'summary'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>AI Summary Generator</span>
        </button>
      </div>

      {appliedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center space-x-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{appliedSuccess}</span>
        </div>
      )}

      {/* TAB 1: AI BULLET POINT EDITOR */}
      {writerTab === 'editor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Panel: Select Work Experience & Bullet (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Select Experience Bullet to Analyze
              </h3>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Work Position
                </label>
                <select
                  value={selectedExpId}
                  onChange={(e) => {
                    setSelectedExpId(e.target.value);
                    setSelectedBulletIndex(0);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none"
                >
                  {workExperience.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.role} @ {exp.company}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 pt-2">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Bullet Points ({(activeExp?.bullets || []).length})
                </label>
                {(activeExp?.bullets || []).map((bullet, idx) => {
                  const bAudit = auditSingleBullet(bullet);
                  const hasFlag =
                    bAudit.hasPronouns.length > 0 ||
                    bAudit.hasFillers.length > 0 ||
                    bAudit.hasBuzzwords.length > 0 ||
                    bAudit.hasWeakVerb;
                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedBulletIndex(idx)}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition-all space-y-1 ${
                        selectedBulletIndex === idx
                          ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/40 font-medium text-slate-900 dark:text-slate-100'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <p className="line-clamp-2">{bullet}</p>
                      <div className="flex items-center space-x-2 text-[10px]">
                        <span className="text-slate-400">{bAudit.wordCount}w</span>
                        {hasFlag && (
                          <span className="text-rose-600 dark:text-rose-400 font-bold">● Needs Polish</span>
                        )}
                        {!bAudit.hasMetric && (
                          <span className="text-amber-600 dark:text-amber-400 font-bold">● No Metric</span>
                        )}
                        {!hasFlag && bAudit.hasMetric && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓ Rezi Clean</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Custom Prompt Form */}
            <form onSubmit={handleCustomRewrite} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-1.5">
                <MessageSquare className="w-4 h-4 text-brand-600" />
                <span>Custom AI Bullet Rewrite Request</span>
              </h3>
              <input
                type="text"
                placeholder="e.g. Make concise, emphasize Jira & Agile, add metric placeholder..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={isGeneratingCustom || !customPrompt.trim()}
                className="w-full py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold transition-all flex items-center justify-center space-x-1"
              >
                {isGeneratingCustom ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <span>Generate Custom Rewrite</span>}
              </button>
            </form>
          </div>

          {/* Right Panel: Live Rezi Rule Checks & Revisions (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Impact Score + Rezi Writing Checks */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Bullet Impact Rating
                  </span>
                  <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
                    {analysis.impactRating} <span className="text-sm font-normal text-slate-400">/ 100</span>
                  </h2>
                </div>
                <div className="flex items-center flex-wrap gap-2">
                  <Badge variant={analysis.actionVerbStrength === 'strong' ? 'success' : 'warning'}>
                    Verb: {analysis.actionVerbStrength.toUpperCase()}
                  </Badge>
                  <Badge variant={analysis.hasMetrics ? 'success' : 'danger'}>
                    {analysis.hasMetrics ? 'Metrics Included' : 'No Metrics'}
                  </Badge>
                </div>
              </div>

              {/* Rezi Micro-Rule Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                {[
                  { label: 'No Pronouns', ok: reziBullet.hasPronouns.length === 0, detail: reziBullet.hasPronouns.join(', ') },
                  { label: 'No Filler Words', ok: reziBullet.hasFillers.length === 0, detail: reziBullet.hasFillers.join(', ') },
                  { label: 'No Buzzwords', ok: reziBullet.hasBuzzwords.length === 0, detail: reziBullet.hasBuzzwords.join(', ') },
                  { label: 'Strong Verb', ok: !reziBullet.hasWeakVerb, detail: reziBullet.hasWeakVerb ? 'Weak opener' : '' },
                  { label: 'Quantified', ok: reziBullet.hasMetric, detail: reziBullet.hasMetric ? '' : 'Missing number' },
                  { label: 'Length (8-30w)', ok: reziBullet.wordCount >= 8 && reziBullet.wordCount <= 30, detail: `${reziBullet.wordCount} words` },
                ].map((rule, i) => (
                  <div
                    key={i}
                    className={`px-3 py-2 rounded-xl border text-[11px] flex items-center space-x-2 ${
                      rule.ok
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    {rule.ok ? <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> : <XCircle className="w-3.5 h-3.5 flex-shrink-0" />}
                    <div className="min-w-0">
                      <span className="font-bold block truncate">{rule.label}</span>
                      {rule.detail && <span className="text-[10px] opacity-80 block truncate">{rule.detail}</span>}
                    </div>
                  </div>
                ))}
              </div>

              {/* 1-Click Rezi Auto-Clean */}
              {reziBullet.autoCleaned && reziBullet.autoCleaned !== currentBulletText && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                      1-Click Rezi Auto-Clean (Strips Pronouns, Fillers & Weak Verbs)
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    "{reziBullet.autoCleaned}"
                  </p>
                  <button
                    onClick={() => handleApplySuggestion(reziBullet.autoCleaned)}
                    className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors flex items-center space-x-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Apply Auto-Cleaned Bullet</span>
                  </button>
                </div>
              )}

              {analysis.issues.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-amber-800 dark:text-amber-300 text-xs space-y-1">
                  <span className="font-bold flex items-center space-x-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Improvement Opportunities:</span>
                  </span>
                  <ul className="list-disc pl-5 text-[11px] space-y-0.5">
                    {analysis.issues.map((iss, i) => (
                      <li key={i}>{iss}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Custom Suggestion if available */}
            {customSuggestion && (
              <div className="p-5 rounded-2xl bg-brand-50 dark:bg-brand-950/50 border border-brand-300 dark:border-brand-800 shadow-sm space-y-3 animate-fade-in">
                <Badge variant="brand">Custom AI Rewrite Result</Badge>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  "{customSuggestion}"
                </p>
                <button
                  onClick={() => handleApplySuggestion(customSuggestion)}
                  className="py-2 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors shadow-sm flex items-center space-x-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply Custom Version to Resume</span>
                </button>
              </div>
            )}

            {/* AI Generated Suggestions Cards */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                One-Click AI Bullet Alternatives
              </h3>

              {analysis.suggestions.map((sug, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 hover:border-brand-500/40 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="brand">{sug.label}</Badge>
                    <span className="text-[10px] text-slate-400 font-mono">100% Truthful Guarantee</span>
                  </div>

                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    "{sug.revisedText}"
                  </p>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {sug.explanation}
                  </p>

                  <button
                    onClick={() => handleApplySuggestion(sug.revisedText)}
                    className="py-2 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors shadow-sm flex items-center space-x-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Apply This Version to Resume</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AI BULLET POINT GENERATOR */}
      {writerTab === 'generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleGenerateBullets} className="lg:col-span-5 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs h-fit">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Wand2 className="w-4 h-4 text-brand-600" />
              <span>Generate Tailored Achievement Bullets</span>
            </h3>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Target Role Entry
              </label>
              <select
                value={selectedExpId}
                onChange={(e) => setSelectedExpId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {workExperience.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.role} @ {exp.company}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                What did you accomplish or focus on?
              </label>
              <input
                type="text"
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                placeholder="e.g. sprint delivery, API optimization, stakeholder reporting..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Skills / Tools to Include (comma-separated)
              </label>
              <input
                type="text"
                value={genSkills}
                onChange={(e) => setGenSkills(e.target.value)}
                placeholder="e.g. Jira, SQL, React, Power BI"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold shadow-sm flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate 5 Rezi-Grade Bullets</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {generatedBullets.length === 0 ? (
              <div className="p-10 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2 text-xs text-slate-500">
                <Wand2 className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-700 dark:text-slate-300">Ready to draft achievement bullets</p>
                <p>Enter a focus area and click Generate to get 5 strong, action-verb-led bullet options with placeholders for your real metrics.</p>
              </div>
            ) : (
              generatedBullets.map((b, i) => (
                <div
                  key={i}
                  className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                >
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                    {b}
                  </p>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleInsertGeneratedBullet(b)}
                      className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-bold flex items-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to {activeExp?.role || 'Role'}</span>
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(b);
                        setCopiedIdx(i);
                        setTimeout(() => setCopiedIdx(null), 1500);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center space-x-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedIdx === i ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: AI SUMMARY GENERATOR */}
      {writerTab === 'summary' && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 max-w-4xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                AI Professional Summary Generator
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Synthesizes your actual parsed role, top skills, and target JD into a Rezi-optimal 20–65 word summary.
              </p>
            </div>
            <Badge variant={summaryWordCount >= 20 && summaryWordCount <= 65 ? 'success' : 'warning'}>
              {summaryWordCount} words {summaryWordCount >= 20 && summaryWordCount <= 65 ? '(Optimal)' : '(Target 20–65)'}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['executive', 'technical', 'concise'] as const).map((tone) => (
              <button
                key={tone}
                onClick={() => handleGenerateSummary(tone)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all capitalize ${
                  summaryTone === tone
                    ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                Generate {tone} Summary
              </button>
            ))}
          </div>

          <textarea
            rows={5}
            value={draftSummary}
            onChange={(e) => setDraftSummary(e.target.value)}
            placeholder="Your tailored professional summary will appear here..."
            className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-500"
          />

          <div className="flex items-center space-x-3">
            <button
              onClick={handleSaveSummary}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center space-x-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save Summary to Resume</span>
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(draftSummary);
                showToast('Summary copied to clipboard!');
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center space-x-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
