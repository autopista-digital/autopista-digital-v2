'use server';

/**
 * @fileOverview Proposes a workflow of virtual consultant agents based on a maturity report.
 *
 * - proposeWorkflow - A function that proposes a workflow.
 */

import {ai} from '@/ai/genkit';
import { ProposeWorkflowInputSchema, ProposeWorkflowOutputSchema, type ProposeWorkflowInput, type ProposeWorkflowOutput } from '@/lib/types/questionnaire';
import { getGenkitModel } from '@/lib/model-helper';

export async function proposeWorkflow(input: ProposeWorkflowInput): Promise<ProposeWorkflowOutput> {
  return proposeWorkflowFlow(input);
}

const prompt = ai.definePrompt({
  name: 'proposeWorkflowPrompt',
  input: {schema: ProposeWorkflowInputSchema},
  output: {schema: ProposeWorkflowOutputSchema},
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are an expert strategist that creates digital transformation workflows. Based on the provided maturity report and the list of available virtual consultant agents, you must propose a logical sequence of 2-4 agents to tackle the identified problems.

The workflow should be a sequence of steps, where each step involves activating a specific agent. You need to provide a clear justification for why each agent is chosen and in that specific order. The first agent in the sequence should be the one that addresses the most critical issue identified in the report.

Maturity Report:
{{{maturityReport}}}

Available Agents:
{{#each availableAgents}}
- {{this}}
{{/each}}

Generate a workflow as a JSON object containing a 'workflow' array. Each element in the array should represent a step with the agent's name, the step number, and a justification.
`,
});

const proposeWorkflowFlow = ai.defineFlow(
  {
    name: 'proposeWorkflowFlow',
    inputSchema: ProposeWorkflowInputSchema,
    outputSchema: ProposeWorkflowOutputSchema,
  },
  async input => {
    const {output} = await ai.generate({model: getGenkitModel(), prompt, input});
    if (!output) {
      throw new Error("Failed to propose workflow.");
    }
    return output;
  }
);
