import { GoogleGenAI } from '@google/genai';
import { AgentConfig, AgentResult, PipelineResult } from './types.js';

// Initialize the Gemini client
// It will automatically pick up process.env.GEMINI_API_KEY
const ai = new GoogleGenAI();

export async function runAgent(agent: AgentConfig, inputContext: string): Promise<AgentResult> {
  const startTime = Date.now();
  const modelName = agent.model || 'gemini-3.6-flash';

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: inputContext,
      config: {
        systemInstruction: agent.systemPrompt,
      },
    });

    const latencyMs = Date.now() - startTime;
    
    // Extract token usage
    const inputTokens = response.usageMetadata?.promptTokenCount || 0;
    const outputTokens = response.usageMetadata?.candidatesTokenCount || 0;

    return {
      output: response.text || '',
      metrics: {
        inputTokens,
        outputTokens,
        latencyMs,
      },
    };
  } catch (error: any) {
    throw new Error(`Agent ${agent.name} failed: ${error.message}`);
  }
}

export async function runPipeline(agents: AgentConfig[], initialInput: string): Promise<PipelineResult> {
  const steps: PipelineResult['steps'] = [];
  let currentInput = initialInput;
  
  const totalMetrics = {
    inputTokens: 0,
    outputTokens: 0,
    latencyMs: 0
  };

  for (const agent of agents) {
    console.log(`\n[Pipeline] Running Agent: ${agent.name}...`);
    
    const result = await runAgent(agent, currentInput);
    
    // Update metrics
    totalMetrics.inputTokens += result.metrics.inputTokens;
    totalMetrics.outputTokens += result.metrics.outputTokens;
    totalMetrics.latencyMs += result.metrics.latencyMs;
    
    steps.push({
      agentName: agent.name,
      result
    });
    
    // Output of this agent becomes input for the next
    currentInput = result.output;
  }

  return {
    finalOutput: currentInput,
    totalMetrics,
    steps
  };
}
