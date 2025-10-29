'use server';

import {
  generateTailoredQuestionnaire as generateTailoredQuestionnaireFlow,
} from '@/ai/flows/generateTailoredQuestionnaire';
import type {
  GenerateTailoredQuestionnaireInput,
  GenerateTailoredQuestionnaireOutput,
} from '@/lib/types/questionnaire';


/**
 * Generates a tailored questionnaire based on a pre-diagnosis report.
 * @param input The pre-diagnosis report containing the analysis of the user's problem.
 * @returns A promise resolving to a structured questionnaire with 15 questions.
 */
export async function generateTailoredQuestionnaire(
  input: GenerateTailoredQuestionnaireInput
): Promise<GenerateTailoredQuestionnaireOutput> {
  return generateTailoredQuestionnaireFlow(input);
}
