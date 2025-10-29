'use server';

/**
 * @fileOverview Defines the Context Analysis Agent Genkit flow.
 * This agent performs a pre-analysis of the user's initial problem description
 * and any uploaded documents to create a structured pre-diagnosis report.
 * The report is later used to generate a highly specific questionnaire.
 */

import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  InitialDiagnosisScopeInputSchema,
  PreDiagnosisReportSchema,
  type InitialDiagnosisScopeInput,
  type PreDiagnosisReport,
} from '@/lib/types/questionnaire';

/**
 * Analyzes the initial user input to create a structured pre-diagnosis.
 * @param input The user's initial diagnosis scope input.
 * @returns A promise that resolves to a PreDiagnosisReport.
 */
export async function analyzeDiagnosisScope(
  input: InitialDiagnosisScopeInput
): Promise<PreDiagnosisReport> {
  return analyzeDiagnosisScopeFlow(input);
}

const analyzeDiagnosisScopePrompt = ai.definePrompt({
  name: 'analyzeDiagnosisScopePrompt',
  input: { schema: InitialDiagnosisScopeInputSchema },
  output: { schema: PreDiagnosisReportSchema },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are an expert business consultant. Your task is to perform a pre-analysis of an organization's problem to generate a structured pre-diagnosis report. This report will be used to create a tailored questionnaire.

Analyze the user's input:
- Organization Name: {{organizationName}}
- Organization Type: {{organizationType}}
- Sector: {{organizationSector}}
- Size: {{organizationSize}}
- Area of Focus: {{area}} - {{subArea}}
- Main Problem: "{{mainProblem}}"
{{#if pdfUpload}}
- Attached Document: {{media url=pdfUpload type="application/pdf"}}
{{/if}}

Based on all the provided information, generate a PreDiagnosisReport object with the following fields:

1.  **synthesizedProblem**: A refined and synthesized summary of the user's stated problem, enriched with context from any provided documents.
2.  **keyHypotheses**: A list of 3-5 primary hypotheses about the root causes of the problem.
3.  **kpisToInvestigate**: A list of key performance indicators (KPIs) that are relevant to diagnosing the problem.
4.  **deepDiveAreas**: Specific topics or processes that the questionnaire should focus on to validate the hypotheses.

Ensure you also carry over the original context fields: organizationName, organizationType, organizationSector, organizationSize, area, subArea, and mainProblem.
`,
});

const analyzeDiagnosisScopeFlow = ai.defineFlow(
  {
    name: 'analyzeDiagnosisScopeFlow',
    inputSchema: InitialDiagnosisScopeInputSchema,
    outputSchema: PreDiagnosisReportSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: analyzeDiagnosisScopePrompt, input});

    if (!output) {
      throw new Error(
        'Context Analysis agent failed to produce an output.'
      );
    }
    return output;
  }
);
