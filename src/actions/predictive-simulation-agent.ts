'use server';

import { predictiveSimulationAgent as runPredictiveSimulationAgentFlow } from '@/ai/flows/predictive-simulation-agent';
import type {
  PredictiveSimulationAgentInput,
  PredictiveSimulationAgentOutput,
} from '@/lib/types/predictive-simulation-agent';

export async function runPredictiveSimulationAgent(
  input: PredictiveSimulationAgentInput
): Promise<PredictiveSimulationAgentOutput> {
  return runPredictiveSimulationAgentFlow(input);
}
