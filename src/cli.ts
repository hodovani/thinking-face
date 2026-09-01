#!/usr/bin/env node
import { parseArgs } from 'node:util';
import 'dotenv/config';
import { loadAgent } from './loader.js';
import { runPipeline } from './engine.js';
import { AgentConfig } from './types.js';

async function main() {
  const options = {
    agents: {
      type: 'string' as const,
      multiple: true,
      short: 'a',
    },
    input: {
      type: 'string' as const,
      short: 'i',
    },
  };

  const { values, positionals } = parseArgs({ 
    args: process.argv.slice(2), 
    options,
    allowPositionals: true 
  });

  const agentList = [...(values.agents || []), ...positionals];

  if (agentList.length === 0) {
    console.error('Error: Please provide at least one agent using --agents or as positional arguments');
    process.exit(1);
  }

  if (!values.input) {
    console.error('Error: Please provide initial input using --input or -i');
    process.exit(1);
  }

  try {
    console.log(`[CLI] Loading ${agentList.length} agents...`);
    const agentConfigs: AgentConfig[] = [];
    
    for (const source of agentList) {
      const config = await loadAgent(source);
      agentConfigs.push(config);
    }

    console.log(`[CLI] Starting pipeline with input: "${values.input}"\n`);
    
    const pipelineResult = await runPipeline(agentConfigs, values.input);
    
    console.log('\n=========================================');
    console.log('FINAL OUTPUT');
    console.log('=========================================');
    console.log(pipelineResult.finalOutput);
    console.log('\n=========================================');
    console.log('PIPELINE METRICS');
    console.log('=========================================');
    console.log(`Total Time:    ${(pipelineResult.totalMetrics.latencyMs / 1000).toFixed(2)}s`);
    console.log(`Input Tokens:  ${pipelineResult.totalMetrics.inputTokens}`);
    console.log(`Output Tokens: ${pipelineResult.totalMetrics.outputTokens}`);
    console.log('=========================================');
    
  } catch (error: any) {
    console.error(`\nPipeline Error: ${error.message}`);
    process.exit(1);
  }
}

main();
