'use server';

import { marketIntelligenceAgent as runMarketIntelligenceAgentFlow } from '@/ai/flows/market-intelligence-agent';
import type {
  MarketIntelligenceAgentInput,
  MarketIntelligenceAgentOutput,
} from '@/lib/types/market-intelligence-agent';

export async function runMarketIntelligenceAgent(
  input: MarketIntelligenceAgentInput
): Promise<MarketIntelligenceAgentOutput> {
  return runMarketIntelligenceAgentFlow(input);
}
