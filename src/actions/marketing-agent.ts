'use server';

import { marketingAgent as runMarketingAgentFlow } from '@/ai/flows/marketing-agent';
import type {
  MarketingAgentInput,
  MarketingAgentOutput,
} from '@/lib/types/marketing';

export async function runMarketingAgent(
  input: MarketingAgentInput
): Promise<MarketingAgentOutput> {
  return runMarketingAgentFlow(input);
}
