'use server';

import { cultureAndWellbeingAgent as runCultureAndWellbeingAgentFlow } from '@/ai/flows/culture-and-wellbeing-agent';
import type {
  CultureAndWellbeingAgentInput,
  CultureAndWellbeingAgentOutput,
} from '@/lib/types/culture-agent';

export async function runCultureAndWellbeingAgent(
  input: CultureAndWellbeingAgentInput
): Promise<CultureAndWellbeingAgentOutput> {
  return runCultureAndWellbeingAgentFlow(input);
}
