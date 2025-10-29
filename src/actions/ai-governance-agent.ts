'use server';

import {
  aiGovernanceAgent as runAIGovernanceAgentFlow,
  generateComplianceReport as runGenerateComplianceReportFlow,
} from '@/ai/flows/ai-governance-agent';
import type {
  AIGovernanceAgentInput,
  AIGovernanceAgentOutput,
  GenerateComplianceReportInput,
} from '@/lib/types/ai-governance-agent';

export async function runAIGovernanceAgent(
  input: AIGovernanceAgentInput
): Promise<AIGovernanceAgentOutput> {
  return runAIGovernanceAgentFlow(input);
}

export async function generateComplianceReport(
  input: GenerateComplianceReportInput
): Promise<string> {
  return runGenerateComplianceReportFlow(input);
}
