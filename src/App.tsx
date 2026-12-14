import { useEffect, useMemo, useState } from 'react';
import { EvalHeader } from './components/EvalHeader';
import { EvalKpiStrip } from './components/EvalKpiStrip';
import { SimulatorControls } from './components/SimulatorControls';
import { TurnTracePanel } from './components/TurnTracePanel';
import { EVAL_SUITES } from './data/evalSuites';
import type { EvalConfig, EvaluatorId } from './engine/types';
import { evaluateAgentSuite } from './engine/voiceEvalEngine';

export function App() {
  const [isDark, setIsDark] = useState(true);
  const [selectedId, setSelectedId] = useState(EVAL_SUITES[0].id);

  const [config, setConfig] = useState<EvalConfig>({
    persona: 'impatient_interrupter',
    latencyBudgetMs: 850,
    bargeInSensitivity: 6,
    enabledEvaluators: ['hallucination', 'tool_schema', 'pii_guard', 'barge_in_recovery'],
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  const selectedSuite = useMemo(
    () => EVAL_SUITES.find((s) => s.id === selectedId) ?? EVAL_SUITES[0],
    [selectedId]
  );

  const report = useMemo(() => evaluateAgentSuite(selectedSuite, config), [selectedSuite, config]);

  const handleToggleEvaluator = (id: EvaluatorId) => {
    setConfig((prev) => ({
      ...prev,
      enabledEvaluators: prev.enabledEvaluators.includes(id)
        ? prev.enabledEvaluators.filter((e) => e !== id)
        : [...prev.enabledEvaluators, id],
    }));
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] transition-colors dark:bg-[#000000] dark:text-[#EDEDED]">
      <EvalHeader
        suites={EVAL_SUITES}
        selectedId={selectedSuite.id}
        onSelectSuite={setSelectedId}
        verdict={report.verdict}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      <main className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-6 sm:px-6">
        <EvalKpiStrip
          suite={selectedSuite}
          report={report}
          latencyBudgetMs={config.latencyBudgetMs}
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SimulatorControls
              config={config}
              cliCommand={report.cliCommand}
              onChangePersona={(persona) => setConfig((prev) => ({ ...prev, persona }))}
              onChangeLatencyBudget={(latencyBudgetMs) =>
                setConfig((prev) => ({ ...prev, latencyBudgetMs }))
              }
              onChangeBargeIn={(bargeInSensitivity) =>
                setConfig((prev) => ({ ...prev, bargeInSensitivity }))
              }
              onToggleEvaluator={handleToggleEvaluator}
            />
          </div>

          <div className="lg:col-span-7">
            <TurnTracePanel
              suite={selectedSuite}
              report={report}
              latencyBudgetMs={config.latencyBudgetMs}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
