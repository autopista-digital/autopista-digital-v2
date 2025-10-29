'use server';

/**
 * @fileOverview Generates a comprehensive, professional executive report based on a full diagnostic cycle.
 * It synthesizes questionnaire responses and a 5 Whys analysis into a structured report
 * with maturity levels, SWOT analysis, and an actionable plan.
 */
import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  GenerateMaturityReportInputSchema,
  GenerateMaturityReportOutputSchema,
  ReportSchema,
  type GenerateMaturityReportInput,
  type GenerateMaturityReportOutput,
} from '@/lib/types/questionnaire';
import { z } from 'zod';

/**
 * Generates a comprehensive maturity report.
 * @param input The combined input from the questionnaire and 5 Whys analysis.
 * @returns A promise resolving to a GenerateMaturityReportOutput object.
 */
export async function generateMaturityReport(
  input: GenerateMaturityReportInput
): Promise<GenerateMaturityReportOutput> {
  return generateMaturityReportFlow(input);
}

/**
 * Generates a markdown version of the report.
 * @param reportData The structured report data to convert.
 * @returns A promise resolving to a markdown string.
 */
export async function generateMarkdownReport(
  reportData: GenerateMaturityReportOutput
): Promise<string> {
  const { output } = await ai.generate({model: getGenkitModel(), prompt: generateMarkdownReportPrompt, input: reportData});
  if (!output) {
    throw new Error("Failed to generate markdown report.");
  }
  return output;
}

const generateMaturityReportPrompt = ai.definePrompt({
  name: 'generateMaturityReportPrompt',
  input: { schema: GenerateMaturityReportInputSchema },
  output: { schema: GenerateMaturityReportOutputSchema },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are an expert strategy consultant from a top-tier firm (McKinsey, BCG, Bain). Your task is to generate a comprehensive and professional executive maturity report for a client.

**Client Context:**
- Organization: {{organizationContext.organizationName}} ({{organizationContext.organizationType}}, {{organizationContext.organizationSector}}, {{organizationContext.organizationSize}})
- Questionnaire Responses: {{json questionnaireResponses}}
- 5 Whys Root Cause Analysis: "{{fiveWhysAnalysis.rootCause}}"

**Instructions:**

Generate a complete JSON object conforming to the 'GenerateMaturityReportOutputSchema'. You must fill out all sections:

1.  **portada:** Fill in all details from the context. 'generatedBy' should be "IA Consultoría".
2.  **nivelMadurezGeneral:** Assign a maturity level (e.g., 'A: Alto', 'B: Intermedio', 'C: Inicial') and provide a solid 'explicacion'.
3.  **resumenEjecutivo:**
    *   'hallazgos': Summarize the key findings from the questionnaire.
    *   'fortalezas' & 'debilidades': Identify the main strengths and weaknesses.
    *   'causaRaiz': Use the exact root cause from the 5 Whys analysis.
    *   'impactoEstrategico': Describe the strategic business impact of the root cause.
4.  **analisisSWOT:** Generate 2-3 bullet points for each category (Strengths, Weaknesses, Opportunities, Threats).
5.  **radarMadurez:** Assign a score from 1 (low) to 5 (high) for each of the 5 subjects: 'Estrategia', 'Operaciones', 'Tecnología', 'Cultura', 'Finanzas'. Provide a 'descripcion' of the radar chart.
6.  **planAccionPriorizado:** Propose 2-3 specific, actionable items. For each, define 'impactoEsperado', 'viabilidad' (Alta, Media, Baja), 'roiEstimado' (Alto, Medio, Bajo), and how it connects to the 'conexionCausaRaiz'.
7.  **riesgosImplementacion:** Identify 1-2 potential risks of implementing the plan and suggest a 'mitigacion' for each.
8.  **conexionAgentes:** List relevant specialist agents (e.g., 'Procesos y Cumplimiento', 'Finanzas') and explain the 'proposito' for activating them as a next step.
9.  **apendices:** Add any 'notasTecnicas' if necessary.
10. **anexos**: Initialize as an empty array \`[]\`.

Your output must be a single, valid JSON object.
`,
});


const generateMarkdownReportPrompt = ai.definePrompt({
  name: 'generateMarkdownReportPrompt',
  input: { schema: GenerateMaturityReportOutputSchema },
  output: { schema: z.string() },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are a reporting assistant. Convert the following JSON report data into a professional, well-formatted Markdown document.

JSON Data:
{{json report}}

**Markdown Formatting Instructions:**

-   **Cover Page:** Use headings for the organization name and list other details.
-   **Executive Summary:** Use bold headings for each sub-section.
-   **SWOT Analysis:** Use nested bullet points under each category heading.
-   **Action Plan:** Use a Markdown table to display the prioritized action plan.
-   **Maturity Radar:** Briefly describe the radar and its key takeaway.
-   **Headings:** Use '#' for main titles and '##' or '###' for subtitles.
-   **Lists:** Use '*' or '-' for bullet points.

Generate only the Markdown content.
`,
});

const generateMaturityReportFlow = ai.defineFlow(
  {
    name: 'generateMaturityReportFlow',
    inputSchema: GenerateMaturityReportInputSchema,
    outputSchema: GenerateMaturityReportOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: generateMaturityReportPrompt, input});
    if (!output) {
      throw new Error('Maturity Report agent failed to produce an output.');
    }
    // Ensure 'anexos' is initialized as an empty array if it's not present
    if (!output.report.anexos) {
      output.report.anexos = [];
    }
    return output;
  }
);
