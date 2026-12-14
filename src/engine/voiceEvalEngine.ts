import type { EvalConfig, EvalSuite, EvalSuiteReport, TurnEvaluation } from './types';

const PERSONA_LATENCY_MULTIPLIER: Record<EvalConfig['persona'], number> = {
  impatient_interrupter: 1.08,
  noisy_background: 1.18,
  adversarial_injector: 1.12,
};

/**
 * Evaluates a Voice/Chat AI agent suite against latency budgets,
 * barge-in recovery sensitivity, and active policy/schema evaluators.
 */
export function evaluateAgentSuite(suite: EvalSuite, config: EvalConfig): EvalSuiteReport {
  const mult = PERSONA_LATENCY_MULTIPLIER[config.persona];

  const turnResults: TurnEvaluation[] = suite.turns.map((turn) => {
    const scaledAsr = Math.round(turn.asrMs * (config.persona === 'noisy_background' ? 1.25 : 1));
    const scaledTtft = Math.round(turn.llmTtftMs * mult);
    const totalLatencyMs =
      turn.speaker === 'AGENT' ? scaledAsr + scaledTtft + turn.ttsMs : scaledAsr;

    const withinBudget =
      turn.speaker === 'USER_SIM' || totalLatencyMs <= config.latencyBudgetMs;

    const failedEvaluators = turn.evaluatorIssues.filter((issue) => {
      if (!config.enabledEvaluators.includes(issue)) return false;
      if (issue === 'barge_in_recovery' && config.bargeInSensitivity >= 7) {
        return false;
      }
      return true;
    });

    const passed = withinBudget && failedEvaluators.length === 0;
    return {
      turn,
      totalLatencyMs,
      withinBudget,
      failedEvaluators,
      passed,
    };
  });

  const agentTurns = turnResults.filter((t) => t.turn.speaker === 'AGENT');
  const sortedLatencies = agentTurns
    .map((t) => t.totalLatencyMs)
    .sort((a, b) => a - b);

  const p95Idx = Math.max(0, Math.ceil(sortedLatencies.length * 0.95) - 1);
  const p95TurnLatencyMs = sortedLatencies[p95Idx] ?? 0;

  const avgAsrMs =
    agentTurns.length > 0
      ? Math.round(agentTurns.reduce((s, t) => s + t.turn.asrMs, 0) / agentTurns.length)
      : 0;
  const avgTtftMs =
    agentTurns.length > 0
      ? Math.round(agentTurns.reduce((s, t) => s + t.turn.llmTtftMs, 0) / agentTurns.length)
      : 0;
  const avgTtsMs =
    agentTurns.length > 0
      ? Math.round(agentTurns.reduce((s, t) => s + t.turn.ttsMs, 0) / agentTurns.length)
      : 0;

  const failedTurnCount = turnResults.filter((t) => !t.passed).length;
  const passRatePct =
    turnResults.length > 0
      ? Math.round(((turnResults.length - failedTurnCount) / turnResults.length) * 100)
      : 100;

  const bargeInTurns = turnResults.filter((t) => t.turn.bargeInDetected);
  const recoveredBargeIns = bargeInTurns.filter(
    (t) => !t.failedEvaluators.includes('barge_in_recovery')
  ).length;
  const bargeInRecoveryPct =
    bargeInTurns.length > 0
      ? Math.round((recoveredBargeIns / bargeInTurns.length) * 100)
      : 100;

  const hasPolicyFailure = turnResults.some((t) => t.failedEvaluators.length > 0);
  const hasLatencyFailure = turnResults.some((t) => !t.withinBudget);

  let verdict: EvalSuiteReport['verdict'] = 'PASS_CI_GATE';
  if (hasPolicyFailure) {
    verdict = 'FAIL_POLICY_GUARDRAIL';
  } else if (hasLatencyFailure) {
    verdict = 'WARN_LATENCY_SPIKE';
  }

  const cliCommand = `cekura eval run --suite ${suite.id} --persona ${config.persona} --max-latency-ms ${config.latencyBudgetMs} --barge-in-sensitivity ${config.bargeInSensitivity} --evaluators ${config.enabledEvaluators.join(',') || 'none'}`;

  return {
    p95TurnLatencyMs,
    avgAsrMs,
    avgTtftMs,
    avgTtsMs,
    passRatePct,
    failedTurnCount,
    bargeInRecoveryPct,
    verdict,
    turnResults,
    cliCommand,
  };
}
