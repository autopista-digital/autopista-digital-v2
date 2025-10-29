'use server';

import {
  decisionTheaterAgent as runDecisionTheaterAgentFlow,
  generateDecisionTheaterReport as runGenerateDecisionTheaterReportFlow,
} from '@/ai/flows/decision-theater-agent';
import type {
  DecisionTheaterAgentInput,
  DecisionTheaterAgentOutput,
} from '@/lib/types/decision-theater-agent';

export async function decisionTheaterAgent(
  input: DecisionTheaterAgentInput
): Promise<DecisionTheaterAgentOutput> {
  return runDecisionTheaterAgentFlow(input);
}

export async function generateDecisionTheaterReport(
  simulationData: DecisionTheaterAgentOutput
): Promise<string> {
  return runGenerateDecisionTheaterReportFlow(simulationData);
}
