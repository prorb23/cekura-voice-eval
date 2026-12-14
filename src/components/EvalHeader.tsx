import { AudioWaveform, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { EvalSuite, EvalSuiteReport } from '../engine/types';

interface EvalHeaderProps {
  suites: EvalSuite[];
  selectedId: string;
  onSelectSuite: (id: string) => void;
  verdict: EvalSuiteReport['verdict'];
  isDark: boolean;
  onToggleTheme: () => void;
}

export function EvalHeader({
  suites,
  selectedId,
  onSelectSuite,
  verdict,
  isDark,
  onToggleTheme,
}: EvalHeaderProps) {
  const verdictStyles =
    verdict === 'PASS_CI_GATE'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
      : verdict === 'WARN_LATENCY_SPIKE'
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
      : 'border-rose-500/30 bg-rose-500/10 text-rose-500';

  const verdictLabel =
    verdict === 'PASS_CI_GATE'
      ? 'PASS CI GATE'
      : verdict === 'WARN_LATENCY_SPIKE'
      ? 'LATENCY SPIKE'
      : 'FAIL POLICY GUARDRAIL';

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAEAEA] bg-[#FFFFFF]/90 backdrop-blur-md dark:border-[#262626] dark:bg-[#000000]/90">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#FAFAFA] dark:border-[#262626] dark:bg-[#0A0A0A]">
            <AudioWaveform className="h-4 w-4 text-[#0070F3]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-[#171717] dark:text-[#EDEDED]">
                Cekura EvalLab
              </span>
              <span className="rounded border border-[#EAEAEA] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#666666] dark:border-[#262626] dark:bg-[#111111] dark:text-[#888888]">
                VOICE &amp; CHAT QA
              </span>
            </div>
            <p className="text-xs text-[#666666] dark:text-[#888888]">
              Simulated User Personas, Turn-Latency Budgets &amp; Agent Guardrails
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-0.5 dark:border-[#262626] dark:bg-[#0A0A0A]">
            {suites.map((suite) => {
              const active = suite.id === selectedId;
              return (
                <button
                  key={suite.id}
                  type="button"
                  onClick={() => onSelectSuite(suite.id)}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                    active
                      ? 'bg-[#171717] text-[#FFFFFF] dark:bg-[#EDEDED] dark:text-[#000000]'
                      : 'text-[#666666] hover:text-[#171717] dark:text-[#888888] dark:hover:text-[#EDEDED]'
                  }`}
                >
                  {suite.id}
                </button>
              );
            })}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium ${verdictStyles}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {verdictLabel}
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark or light theme"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#FFFFFF] text-[#666666] transition-colors hover:border-[#171717] hover:text-[#171717] dark:border-[#262626] dark:bg-[#0A0A0A] dark:text-[#888888] dark:hover:border-[#EDEDED] dark:hover:text-[#EDEDED]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
