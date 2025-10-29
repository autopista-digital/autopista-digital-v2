'use server';

import { causalityLabAgent as runCausalityLabAgentFlow } from '@/ai/flows/causality-lab-agent';
import type {
  CausalityLabAgentInput,
  CausalityLabAgentOutput,
} from '@/lib/types/causality-lab-agent';

export async function runCausalityLabAgent(
  input: CausalityLabAgentInput
): Promise<CausalityLabAgentOutput> {
  return runCausalityLabAgentFlow(input);
}
