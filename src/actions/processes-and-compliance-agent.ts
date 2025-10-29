'use server';

import { processesAndComplianceAgent as runProcessesAndComplianceAgentFlow } from '@/ai/flows/processes-and-compliance-agent';
import type {
  ProcessesAndComplianceAgentInput,
  ProcessesAndComplianceAgentOutput,
} from '@/lib/types/process-agent';

export async function runProcessesAndComplianceAgent(
  input: ProcessesAndComplianceAgentInput
): Promise<ProcessesAndComplianceAgentOutput> {
  return runProcessesAndComplianceAgentFlow(input);
}
