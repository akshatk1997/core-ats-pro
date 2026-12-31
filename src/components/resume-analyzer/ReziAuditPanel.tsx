import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Filter,
} from 'lucide-react';
import { ReziScoreResult, ReziCheckCategory } from '@/lib/reziScoreEngine';
import { Badge } from '../ui/Badge';

interface ReziAuditPanelProps {
  result: ReziScoreResult;
  onJumpToFix?: (targetTab: 'analyzer' | 'builder' | 'improver' | 'job-matcher') => void;
}

export const ReziAuditPanel: React.FC<ReziAuditPanelProps> = ({ result, onJumpToFix }) => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ReziCheckCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'issues'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(
    result.checks.find((c) => c.status === 'fail')?.id ||
      result.checks.find((c) => c.status === 'warning')?.id ||
      null
  );

  const categories: ('ALL' | ReziCheckCategory)[] = [
    'ALL',
    'Content Analysis',
    'Format Optimization',
    'Job Optimization',
    'Best Practices',
  ];

  const filteredChecks = result.checks.filter((check) => {
    const matchesCat = selectedCategory === 'ALL' || check.category === selectedCategory;
    const matchesStatus = statusFilter === 'all' || check.status !== 'pass';
    return matchesCat && matchesStatus;
  });

  const scoreColor =
    result.totalScore >= 89
      ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
      : result.totalScore >= 75
      ? 'text-brand-600 dark:text-brand-400 border-brand-500 bg-brand-50 dark:bg-brand-950/40'
      : result.totalScore >= 55
      ? 'text-amber-600 dark:text-amber-400 border-amber-500 bg-amber-50 dark:bg-amber-950/40'
      : 'text-rose-600 dark:text-rose-400 border-rose-500 bg-rose-50 dark:bg-rose-950/40';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Top Score Header */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-brand-950 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Rezi-Style 23-Point Audit</span>
              </span>
              <Badge
                variant={
                  result.totalScore >= 89
                    ? 'success'
                    : result.totalScore >= 75
                    ? 'brand'
                    : result.totalScore >= 55
                    ? 'warning'
                    : 'danger'
                }
                size="sm"
              >
                {result.gradeLabel}
              </Badge>
            </div>
            <h3 className="text-base font-black text-white">
              Real-Time 23-Point Resume Quality Diagnostic
            </h3>
            <p className="text-[11px] text-slate-300 max-w-xl">
              Evaluates content strength, pronouns, filler words, buzzwords, weak verbs, quantified impact, formatting, and JD keyword targeting. Score ≥89 is <strong>Application Ready</strong>.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <div className={`w-16 h-16 rounded-full border-4 flex flex-col items-center justify-center font-black shadow-lg ${scoreColor}`}>
              <span className="text-xl leading-none num-tabular">{result.totalScore}</span>
              <span className="text-[9px] font-bold uppercase opacity-80">/100</span>
            </div>
            <div className="text-[11px] space-y-1">
              <div className="flex items-center space-x-1.5 text-emerald-300 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{result.passedCount} Passed</span>
              </div>
              <div className="flex items-center space-x-1.5 text-amber-300 font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{result.warningCount} Warnings</span>
              </div>
              <div className="flex items-center space-x-1.5 text-rose-300 font-bold">
                <XCircle className="w-3.5 h-3.5" />
                <span>{result.failedCount} Critical</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Score Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-white/10">
          {(['Content Analysis', 'Format Optimization', 'Job Optimization', 'Best Practices'] as ReziCheckCategory[]).map((cat) => {
            const sc = result.categoryScores[cat];
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(selectedCategory === cat ? 'ALL' : cat)}
                className={`p-2.5 rounded-xl text-left border transition-all ${
                  selectedCategory === cat
                    ? 'bg-white/15 border-white/40'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-300 truncate">{cat}</span>
                  <span className="text-xs font-black text-white num-tabular">{sc.percent}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 mt-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      sc.percent >= 80
                        ? 'bg-emerald-400'
                        : sc.percent >= 55
                        ? 'bg-amber-400'
                        : 'bg-rose-400'
                    }`}
                    style={{ width: `${sc.percent}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block num-tabular">
                  {sc.earned}/{sc.max} pts
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center flex-wrap gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
              statusFilter === 'all'
                ? 'bg-brand-600 text-white'
                : 'text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All ({result.checks.length})
          </button>
          <button
            onClick={() => setStatusFilter('issues')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
              statusFilter === 'issues'
                ? 'bg-rose-600 text-white'
                : 'text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            Issues Only ({result.warningCount + result.failedCount})
          </button>
        </div>
      </div>

      {/* Checklist Rows */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
        {filteredChecks.length === 0 ? (
          <div className="p-8 text-center text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
            All checks in this filter passed! Great work.
          </div>
        ) : (
          filteredChecks.map((check) => {
            const isExpanded = expandedId === check.id;
            const StatusIcon =
              check.status === 'pass'
                ? CheckCircle2
                : check.status === 'warning'
                ? AlertTriangle
                : XCircle;
            const iconClass =
              check.status === 'pass'
                ? 'text-emerald-500'
                : check.status === 'warning'
                ? 'text-amber-500'
                : 'text-rose-500';
            const rowBg =
              check.status === 'fail'
                ? 'bg-rose-50/40 dark:bg-rose-950/10'
                : check.status === 'warning'
                ? 'bg-amber-50/30 dark:bg-amber-950/10'
                : '';

            return (
              <div key={check.id} className={`${rowBg} transition-colors`}>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : check.id)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <StatusIcon className={`w-4 h-4 flex-shrink-0 ${iconClass}`} />
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-bold text-slate-400 num-tabular">
                          #{String(check.number).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {check.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {check.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 flex-shrink-0">
                    <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 num-tabular">
                      {check.earned}/{check.max}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-12 pb-4 space-y-2.5 text-xs">
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>Diagnostic:</strong> {check.detail}
                    </p>

                    {check.evidence.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Detected Evidence
                        </span>
                        <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                          {check.evidence.map((ev, i) => (
                            <li key={i} className="break-words">{ev}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200/70 dark:border-brand-800 text-brand-900 dark:text-brand-200 text-[11px] flex items-start justify-between gap-3">
                      <span>
                        <strong>How to Fix:</strong> {check.fixTip}
                      </span>
                      {check.status !== 'pass' && check.targetTab && onJumpToFix && (
                        <button
                          onClick={() => onJumpToFix(check.targetTab!)}
                          className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-[10px] flex items-center space-x-1 transition-colors"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Fix Now</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
