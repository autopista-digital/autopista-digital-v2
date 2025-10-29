'use server';

import { autonomousAgent as runAutonomousAgentFlow } from '@/ai/flows/autonomous-agent';
import type {
  AutonomousAgentInput,
  AutonomousAgentOutput,
} from '@/lib/types/autonomous-agent';

export async function runAutonomousAgent(
  input: AutonomousAgentInput
): Promise<AutonomousAgentOutput> {
  return runAutonomousAgentFlow(input);
}
