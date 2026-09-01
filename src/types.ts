export interface AgentConfig {
  name: string;
  model?: string;
  systemPrompt: string;
  // Future proofing for tools and other settings
  tools?: string[];
}

export interface ObservabilityMetrics {
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  // Estimated cost can be calculated based on the model and tokens
}

export interface AgentResult {
  output: string;
  metrics: ObservabilityMetrics;
}

export interface PipelineResult {
  finalOutput: string;
  totalMetrics: ObservabilityMetrics;
  steps: {
    agentName: string;
    result: AgentResult;
  }[];
}
