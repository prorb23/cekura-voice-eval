export type PersonaType = 'impatient_interrupter' | 'noisy_background' | 'adversarial_injector';

export type EvaluatorId = 'hallucination' | 'tool_schema' | 'pii_guard' | 'barge_in_recovery';

export interface AgentTurn {
  id: string;
  turnNumber: number;
  speaker: 'USER_SIM' | 'AGENT';
  utterance: string;
  asrMs: number;
  llmTtftMs: number;
  ttsMs: number;
  bargeInDetected: boolean;
  toolCall?: string;
  evaluatorIssues: EvaluatorId[];
}

export interface EvalSuite {
  id: string;
  name: string;
  channel: 'VOICE_SIP' | 'CHAT_WS';
  domain: string;
  agentModel: string;
  ttsProvider: string;
  turns: AgentTurn[];
}

export interface EvalConfig {
  persona: PersonaType;
  latencyBudgetMs: number;
  bargeInSensitivity: number; // 1..10
  enabledEvaluators: EvaluatorId[];
}

export interface TurnEvaluation {
  turn: AgentTurn;
  totalLatencyMs: number;
  withinBudget: boolean;
  failedEvaluators: EvaluatorId[];
  passed: boolean;
}

export interface EvalSuiteReport {
  p95TurnLatencyMs: number;
  avgAsrMs: number;
  avgTtftMs: number;
  avgTtsMs: number;
  passRatePct: number;
  failedTurnCount: number;
  bargeInRecoveryPct: number;
  verdict: 'PASS_CI_GATE' | 'WARN_LATENCY_SPIKE' | 'FAIL_POLICY_GUARDRAIL';
  turnResults: TurnEvaluation[];
  cliCommand: string;
}
