import { AlertCircle, CheckCircle2, Wrench } from 'lucide-react';
import type { EvalSuite, EvalSuiteReport } from '../engine/types';

interface TurnTracePanelProps {
  suite: EvalSuite;
  report: EvalSuiteReport;
  latencyBudgetMs: number;
}

export function TurnTracePanel({ suite, report, latencyBudgetMs }: TurnTracePanelProps) {
  return (
    <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] dark:border-[#262626] dark:bg-[#0A0A0A]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] px-4 py-3 dark:border-[#262626]">
        <div>
          <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
            Turn-by-Turn Conversation &amp; Latency Waterfall
          </h2>
          <p className="text-xs text-[#666666] dark:text-[#888888]">
            {suite.name} • {suite.domain}
          </p>
        </div>
        <span className="font-mono text-xs text-[#666666] dark:text-[#888888]">
          {suite.turns.length} TURNS
        </span>
      </div>

      <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
        {report.turnResults.map(({ turn, totalLatencyMs, withinBudget, failedEvaluators, passed }) => {
          const barPct = Math.min(100, Math.round((totalLatencyMs / Math.max(latencyBudgetMs, 1)) * 100));

          return (
            <div key={turn.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#666666] dark:text-[#888888]">
                    #{turn.turnNumber}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                      turn.speaker === 'AGENT'
                        ? 'bg-[#0070F3]/15 text-[#0070F3]'
                        : 'bg-[#EAEAEA] text-[#171717] dark:bg-[#222222] dark:text-[#EDEDED]'
                    }`}
                  >
                    {turn.speaker}
                  </span>
                  {turn.bargeInDetected && (
                    <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-500">
                      BARGE-IN
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      withinBudget ? 'text-[#666666] dark:text-[#888888]' : 'text-amber-500'
                    }`}
                  >
                    {totalLatencyMs} ms
                  </span>
                  {passed ? (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-500">
                      <CheckCircle2 className="h-3 w-3" />
                      PASS
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] text-rose-500">
                      <AlertCircle className="h-3 w-3" />
                      {failedEvaluators.length > 0
                        ? failedEvaluators.join(', ')
                        : 'LATENCY_EXCEEDED'}
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-2 text-sm text-[#171717] dark:text-[#EDEDED]">{turn.utterance}</p>

              {turn.toolCall && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-1 font-mono text-[11px] text-[#666666] dark:border-[#262626] dark:bg-[#111111] dark:text-[#888888]">
                  <Wrench className="h-3 w-3 text-[#0070F3]" />
                  {turn.toolCall}
                </div>
              )}

              {turn.speaker === 'AGENT' && (
                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAEAEA] dark:bg-[#1F1F1F]">
                    <div
                      className={`h-full transition-all ${
                        withinBudget ? 'bg-[#0070F3]' : 'bg-amber-500'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-[#666666] dark:text-[#888888]">
                    <span>
                      ASR {turn.asrMs}ms • LLM TTFT {turn.llmTtftMs}ms • TTS {turn.ttsMs}ms
                    </span>
                    <span>{barPct}% of budget</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
