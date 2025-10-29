'use server';

/**
 * @fileOverview Defines the Tailored Questionnaire Generation flow.
 * This flow takes a pre-diagnosis report and generates a highly specific,
 * 15-question multiple-choice questionnaire to perform a deep-dive analysis
 * of an organization's specific problem.
 */
import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  GenerateTailoredQuestionnaireInputSchema,
  GenerateTailoredQuestionnaireOutputSchema,
  type GenerateTailoredQuestionnaireInput,
  type GenerateTailoredQuestionnaireOutput,
} from '@/lib/types/questionnaire';

/**
 * Generates a tailored questionnaire based on a pre-diagnosis report.
 * @param input The pre-diagnosis report.
 * @returns A promise resolving to a structured questionnaire.
 */
export async function generateTailoredQuestionnaire(
  input: GenerateTailoredQuestionnaireInput
): Promise<GenerateTailoredQuestionnaireOutput> {
  return generateTailoredQuestionnaireFlow(input);
}

const generateTailoredQuestionnairePrompt = ai.definePrompt({
  name: 'generateTailoredQuestionnairePrompt',
  input: { schema: GenerateTailoredQuestionnaireInputSchema },
  output: { schema: GenerateTailoredQuestionnaireOutputSchema },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are an AI expert in business consulting and diagnostics. Your task is to create a tailored 15-question multiple-choice questionnaire for an organization based on a pre-diagnosis report.

**Pre-diagnosis Report:**
- Organization: {{organizationName}} ({{organizationType}}, {{organizationSector}}, {{organizationSize}})
- Main Problem: "{{mainProblem}}"
- Key Hypotheses: {{json keyHypotheses}}
- Deep Dive Areas: {{json deepDiveAreas}}

**Instructions:**

1.  **Generate Exactly 15 Questions:** Create a JSON object containing a 'questions' array with exactly 15 question objects.
2.  **Focus on Deep Dive Areas:** The questions must be designed to validate or refute the 'keyHypotheses' and explore the 'deepDiveAreas'.
3.  **Maturity-Based Options:** For each question, provide 5 multiple-choice options. These options should represent a scale of organizational maturity, from a very basic/chaotic state to a highly optimized/strategic state.
4.  **Actionable and Unambiguous:** Questions and options should be clear, concise, and easy for a business professional to understand and answer.

Your output must be a single, valid JSON object that strictly adheres to the 'GenerateTailoredQuestionnaireOutputSchema'.
`,
});

const generateTailoredQuestionnaireFlow = ai.defineFlow(
  {
    name: 'generateTailoredQuestionnaireFlow',
    inputSchema: GenerateTailoredQuestionnaireInputSchema,
    outputSchema: GenerateTailoredQuestionnaireOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: generateTailoredQuestionnairePrompt, input});

    if (!output) {
      throw new Error(
        'Questionnaire Generation agent failed to produce an output.'
      );
    }
    return output;
  }
);
