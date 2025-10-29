'use server';

/**
 * @fileOverview This file defines a Genkit flow for virtual consultant agents to propose action plans,
 * including risk classifications, for user approval.
 *
 * @exports proposeActionPlans - An async function that proposes action plans with risk classifications.
 * @exports ProposeActionPlansInput - The input type for the proposeActionPlansInput function.
 * @exports ProposeActionPlansOutput - The output type for the proposeActionPlans function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getGenkitModel } from '@/lib/model-helper';

// Input schema for the proposeActionPlans flow
const ProposeActionPlansInputSchema = z.object({
  maturityReportSummary: z.string().describe('Executive report summary providing context for action plan generation.'),
  specificArea: z.string().describe('The specific area that the virtual consultant should focus on (e.g., Strategy & OKRs, Culture & Well-being).'),
});

export type ProposeActionPlansInput = z.infer<typeof ProposeActionPlansInputSchema>;

// Output schema for the proposeActionPlans flow
const ProposeActionPlansOutputSchema = z.object({
  actionPlans: z.array(
    z.object({
      action: z.string().describe('Specific action to be taken.'),
      riskClassification: z.string().describe('Risk classification of the action (e.g., High, Medium, Low).'),
      roiEstimate: z.string().describe('Estimated Return on Investment for the action.'),
      justification: z.string().describe('Justification for the proposed action.'),
    })
  ).describe('Array of proposed action plans with risk classifications and ROI estimates.'),
});

export type ProposeActionPlansOutput = z.infer<typeof ProposeActionPlansOutputSchema>;

// Define the Genkit flow
export async function proposeActionPlans(input: ProposeActionPlansInput): Promise<ProposeActionPlansOutput> {
  return proposeActionPlansFlow(input);
}

const proposeActionPlansPrompt = ai.definePrompt({
  name: 'proposeActionPlansPrompt',
  input: {schema: ProposeActionPlansInputSchema},
  output: {schema: ProposeActionPlansOutputSchema},
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are a virtual consultant agent specializing in {{{specificArea}}}. Based on the following maturity report summary, propose a set of actionable plans, including risk classifications (High, Medium, Low), ROI estimates, and a justification for each action.

Maturity Report Summary: {{{maturityReportSummary}}}
Specific Area: {{{specificArea}}}

Propose action plans that are specific, measurable, achievable, relevant, and time-bound (SMART). Ensure that each action plan includes a clear risk classification and a well-reasoned justification.
`,  
});

const proposeActionPlansFlow = ai.defineFlow(
  {
    name: 'proposeActionPlansFlow',
    inputSchema: ProposeActionPlansInputSchema,
    outputSchema: ProposeActionPlansOutputSchema,
  },
  async input => {
    const {output} = await ai.generate({model: getGenkitModel(), prompt: proposeActionPlansPrompt, input});
    if (!output) {
      throw new Error("Failed to propose action plans.");
    }
    return output;
  }
);
