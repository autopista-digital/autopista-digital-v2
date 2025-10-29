
'use server';

import { runStrategicOrchestrator as runStrategicOrchestratorFlow } from '@/ai/flows/strategic-orchestrator-agent';
import type { StrategicOrchestratorInput, StrategicOrchestratorOutput } from '@/lib/types/questionnaire';

export async function runStrategicOrchestrator(
  input: StrategicOrchestratorInput
): Promise<StrategicOrchestratorOutput> {
  return runStrategicOrchestratorFlow(input);
}
