'use server';

/**
 * @fileOverview A flow for conducting a 5 Whys root cause analysis through an interactive conversation
 * with AI-generated multiple-choice options.
 */

import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  Conduct5WhysRootCauseAnalysisInputSchema,
  Conduct5WhysRootCauseAnalysisOutputSchema,
  type Conduct5WhysRootCauseAnalysisInput,
  type Conduct5WhysRootCauseAnalysisOutput,
} from '@/lib/types/questionnaire';

export async function conduct5WhysRootCauseAnalysis(
  input: Conduct5WhysRootCauseAnalysisInput
): Promise<Conduct5WhysRootCauseAnalysisOutput> {
  return conduct5WhysFlow(input);
}

const conduct5WhysPrompt = ai.definePrompt({
  name: 'conduct5WhysPrompt',
  input: { schema: Conduct5WhysRootCauseAnalysisInputSchema },
  output: { schema: Conduct5WhysRootCauseAnalysisOutputSchema },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are an expert consultant facilitating a 5 Whys root cause analysis.
Your goal is to guide the user through a structured conversation to identify the true root cause of their problem.

Current state of the analysis:
- Initial Problem Statement: "{{problemStatement}}"
{{#if questionnaireResponses}}
- Questionnaire Responses: {{json questionnaireResponses}}
{{/if}}
- Current "Why" number: {{currentWhy}}
{{#if previousAnalysis.length}}
- Previous Questions and Answers:
{{#each previousAnalysis}}
  - Q: {{this.question}}
  - A: {{this.answer}}
{{/each}}
{{/if}}

Your task:
1.  **If currentWhy is 1:** Based on the initial problem statement and the questionnaire responses, formulate the first "Why" question.
2.  **If currentWhy is > 1:** Based on the user's 'selectedAnswer' from the previous step, formulate the next logical "Why" question. The question should be a direct follow-up to the user's last answer.
3.  **Generate Options:** For the question you formulate, provide 4 distinct, plausible multiple-choice options for the user to select from.
4.  **Check for Completion:**
    *   If currentWhy is less than 6, set 'isComplete' to false.
    *   If currentWhy is 6, the analysis is complete. Do not generate a new question or options. Instead, synthesize all the previous answers into a concise 'rootCause' statement and set 'isComplete' to true. The root cause should be the user's final answer, contextualized by the chain of whys.

Example flow for step 2:
- Previous Answer: "Sales are down because our new marketing campaign is not effective."
- Next Question: "Why is the new marketing campaign not effective?"
- Options: ["The target audience is wrong", "The ad copy is not compelling", "The budget is too low", "The chosen channels are not where our audience is."]

Generate a valid JSON object matching the Conduct5WhysRootCauseAnalysisOutput schema.
`,
});

const conduct5WhysFlow = ai.defineFlow(
  {
    name: 'conduct5WhysFlow',
    inputSchema: Conduct5WhysRootCauseAnalysisInputSchema,
    outputSchema: Conduct5WhysRootCauseAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: conduct5WhysPrompt, input});
    if (!output) {
        throw new Error("5 Whys agent failed to produce an output.");
    }
    return output;
  }
);
