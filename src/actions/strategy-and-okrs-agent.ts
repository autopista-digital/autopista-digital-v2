'use server';

import { strategyAndOkrsAgent as runStrategyAndOkrsAgentFlow } from '@/ai/flows/strategy-and-okrs-agent';
import type {
  StrategyAndOkrsAgentInput,
  StrategyAndOkrsAgentOutput,
} from '@/lib/types/strategy-agent';

export async function runStrategyAndOkrsAgent(
  input: StrategyAndOkrsAgentInput
): Promise<StrategyAndOkrsAgentOutput> {
  return runStrategyAndOkrsAgentFlow(input);
}
