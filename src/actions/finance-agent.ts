'use server';

import { financeAgent as runFinanceAgentFlow } from '@/ai/flows/finance-agent';
import type {
  FinanceAgentInput,
  FinanceAgentOutput,
} from '@/lib/types/finance-agent';

export async function runFinanceAgent(
  input: FinanceAgentInput
): Promise<FinanceAgentOutput> {
  return runFinanceAgentFlow(input);
}
