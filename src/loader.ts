import * as fs from 'node:fs/promises';
import { AgentConfig } from './types.js';

export async function loadFromFile(filePath: string): Promise<AgentConfig> {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data) as AgentConfig;
  } catch (error: any) {
    throw new Error(`Failed to load agent from file ${filePath}: ${error.message}`);
  }
}

export async function loadFromURL(url: string): Promise<AgentConfig> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return (await response.json()) as AgentConfig;
  } catch (error: any) {
    throw new Error(`Failed to load agent from URL ${url}: ${error.message}`);
  }
}

export function loadFromCLI(jsonString: string): AgentConfig {
  try {
    return JSON.parse(jsonString) as AgentConfig;
  } catch (error: any) {
    throw new Error(`Failed to parse agent from CLI JSON: ${error.message}`);
  }
}

export async function loadAgent(source: string): Promise<AgentConfig> {
  if (source.startsWith('http://') || source.startsWith('https://')) {
    return loadFromURL(source);
  }
  
  if (source.trim().startsWith('{') && source.trim().endsWith('}')) {
    return loadFromCLI(source);
  }

  // Fallback to local file
  return loadFromFile(source);
}
