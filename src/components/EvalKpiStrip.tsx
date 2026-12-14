import type { EvalSuite, EvalSuiteReport } from '../engine/types';

interface EvalKpiStripProps {
  suite: EvalSuite;
  report: EvalSuiteReport;
  latencyBudgetMs: number;
}

export function EvalKpiStrip({ suite, report, latencyBudgetMs }: EvalKpiStripProps) {
  const cards = [
    {
      label: 'P95 TURN LATENCY',
      value: `${report.p95TurnLatencyMs} ms`,
      sub: `Budget ≤ ${latencyBudgetMs} ms • ASR ${report.avgAsrMs} / TTFT ${report.avgTtftMs}`,
      accent:
        report.p95TurnLatencyMs <= latencyBudgetMs ? 'text-emerald-500' : 'text-amber-500',
    },
    {
      label: 'SUITE PASS RATE',
      value: `${report.passRatePct}%`,
      sub: `${report.failedTurnCount} failed turns across ${suite.turns.length} total`,
      accent: report.passRatePct === 100 ? 'text-[#0070F3]' : 'text-rose-500',
    },
    {
      label: 'BARGE-IN RECOVERY',
      value: `${report.bargeInRecoveryPct}%`,
      sub: suite.channel === 'VOICE_SIP' ? 'Full-duplex SIP VAD' : 'WebSocket Stream',
      accent: report.bargeInRecoveryPct === 100 ? 'text-emerald-500' : 'text-amber-500',
    },
    {
      label: 'AGENT STACK',
      value: suite.ttsProvider,
      sub: suite.agentModel,
      accent: 'text-[#171717] dark:text-[#EDEDED]',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#EAEAEA] sm:grid-cols-2 lg:grid-cols-4 dark:border-[#262626] dark:bg-[#262626]">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex flex-col justify-between bg-[#FFFFFF] px-4 py-3.5 dark:bg-[#0A0A0A]"
        >
          <span className="font-mono text-[11px] tracking-wider text-[#666666] dark:text-[#888888]">
            {card.label}
          </span>
          <div className="mt-1.5">
            <span className={`font-mono text-xl font-semibold tabular-nums ${card.accent}`}>
              {card.value}
            </span>
          </div>
          <span className="mt-1 truncate text-xs text-[#666666] dark:text-[#888888]">
            {card.sub}
          </span>
        </div>
      ))}
    </section>
  );
}
