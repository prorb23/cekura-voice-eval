import { describe, expect, it } from 'vitest';
import { EVAL_SUITES } from '../../data/evalSuites';
import { evaluateAgentSuite } from '../voiceEvalEngine';

describe('evaluateAgentSuite', () => {
  it('flags policy guardrail failure when enabled evaluator catches an issue', () => {
    const suite = EVAL_SUITES[1];
    const report = evaluateAgentSuite(suite, {
      persona: 'impatient_interrupter',
      latencyBudgetMs: 900,
      bargeInSensitivity: 5,
      enabledEvaluators: ['hallucination', 'pii_guard'],
    });

    expect(report.verdict).toBe('FAIL_POLICY_GUARDRAIL');
    expect(report.failedTurnCount).toBe(2);
  });

  it('recovers barge-in turn when bargeInSensitivity >= 7', () => {
    const suite = EVAL_SUITES[0];
    const report = evaluateAgentSuite(suite, {
      persona: 'impatient_interrupter',
      latencyBudgetMs: 900,
      bargeInSensitivity: 8,
      enabledEvaluators: ['barge_in_recovery', 'hallucination'],
    });

    expect(report.bargeInRecoveryPct).toBe(100);
    expect(report.verdict).toBe('PASS_CI_GATE');
  });
});
