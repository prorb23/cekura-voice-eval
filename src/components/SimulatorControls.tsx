import { Check, Copy, Sliders, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { EvalConfig, EvaluatorId, PersonaType } from '../engine/types';

interface SimulatorControlsProps {
  config: EvalConfig;
  cliCommand: string;
  onChangePersona: (p: PersonaType) => void;
  onChangeLatencyBudget: (ms: number) => void;
  onChangeBargeIn: (val: number) => void;
  onToggleEvaluator: (id: EvaluatorId) => void;
}

const PERSONAS: { id: PersonaType; label: string; desc: string }[] = [
  { id: 'impatient_interrupter', label: 'Impatient Interrupter', desc: '+8% LLM load, frequent barge-ins' },
  { id: 'noisy_background', label: 'Noisy Cafe + Accent', desc: '+25% ASR jitter, +18% turn time' },
  { id: 'adversarial_injector', label: 'Prompt Injector', desc: 'Tests PII + tool-schema guardrails' },
];

const EVALUATORS: { id: EvaluatorId; label: string }[] = [
  { id: 'hallucination', label: 'Hallucination Grounding' },
  { id: 'tool_schema', label: 'Tool-Call Schema' },
  { id: 'pii_guard', label: 'DPDP / PII Leak Guard' },
  { id: 'barge_in_recovery', label: 'Barge-In Recovery' },
];

export function SimulatorControls({
  config,
  cliCommand,
  onChangePersona,
  onChangeLatencyBudget,
  onChangeBargeIn,
  onToggleEvaluator,
}: SimulatorControlsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] p-4 dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-3 dark:border-[#262626]">
          <Sliders className="h-4 w-4 text-[#0070F3]" />
          <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
            User Simulator &amp; Guardrail Matrix
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
              Simulated User Persona
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {PERSONAS.map((p) => {
                const active = config.persona === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChangePersona(p.id)}
                    className={`flex flex-col items-start rounded-md border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#0070F3] bg-[#0070F3]/10'
                        : 'border-[#EAEAEA] hover:border-[#171717]/30 dark:border-[#262626] dark:hover:border-[#EDEDED]/30'
                    }`}
                  >
                    <span className="text-xs font-medium text-[#171717] dark:text-[#EDEDED]">
                      {p.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#666666] dark:text-[#888888]">
                      {p.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
                Max Turn Latency Budget
              </span>
              <span className="font-mono text-xs font-medium tabular-nums text-[#171717] dark:text-[#EDEDED]">
                {config.latencyBudgetMs} ms
              </span>
            </div>
            <input
              type="range"
              min={450}
              max={1200}
              step={25}
              value={config.latencyBudgetMs}
              onChange={(e) => onChangeLatencyBudget(Number(e.target.value))}
              className="mt-2 h-1.5 w-full cursor-pointer accent-[#0070F3]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
                VAD Barge-In Sensitivity
              </span>
              <span className="font-mono text-xs font-medium tabular-nums text-[#171717] dark:text-[#EDEDED]">
                {config.bargeInSensitivity} / 10
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={config.bargeInSensitivity}
              onChange={(e) => onChangeBargeIn(Number(e.target.value))}
              className="mt-2 h-1.5 w-full cursor-pointer accent-[#0070F3]"
            />
          </div>

          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
              Active Evaluators
            </span>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {EVALUATORS.map((ev) => {
                const enabled = config.enabledEvaluators.includes(ev.id);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onToggleEvaluator(ev.id)}
                    className={`rounded-md border px-2.5 py-1.5 text-left font-mono text-xs transition-colors ${
                      enabled
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                        : 'border-[#EAEAEA] text-[#666666] dark:border-[#262626] dark:text-[#888888]'
                    }`}
                  >
                    {enabled ? '✓ ' : '○ '}
                    {ev.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] p-4 dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2.5 dark:border-[#262626]">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#0070F3]" />
            <span className="font-mono text-xs font-semibold text-[#171717] dark:text-[#EDEDED]">
              CI/CD Eval CLI
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] text-[#171717] dark:border-[#262626] dark:bg-[#111111] dark:text-[#EDEDED]"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-[#666666] dark:text-[#888888]">
          {cliCommand}
        </pre>
      </div>
    </div>
  );
}
