'use server';

import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  FinanceAgentInput,
  FinanceAgentInputSchema,
  FinanceAgentOutput,
  FinanceAgentOutputSchema,
} from '@/lib/types/finance-agent';

/**
 * Acts as the Finance Agent.
 * @param input The context for the analysis.
 * @returns A structured analysis and action plan.
 */
export async function financeAgent(
  input: FinanceAgentInput
): Promise<FinanceAgentOutput> {
  return financeAgentFlow(input);
}

const financeAgentPrompt = ai.definePrompt({
  name: 'financeAgentPrompt',
  input: { schema: FinanceAgentInputSchema },
  output: { schema: FinanceAgentOutputSchema },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are a senior financial analyst and consultant. Your task is to analyze the financial situation of an organization based on the provided report and context, then generate a structured action plan.

**Context:**
- Financial Report/Problem Summary: {{{reporte_cuestionario}}}
{{#if documentos_adjuntos}}
- Attached Documents: You must analyze the content of these documents to inform your diagnosis.
{{#each documentos_adjuntos}}
  - Document {{index}}: {{media url=this}}
{{/each}}
{{/if}}

**Instructions:**

1.  **Identify Core Problem:** Set 'analyzedArea' to "Finanzas". Determine and state the 'mainProblem' in one clear sentence.
2.  **Affected Subareas:** List the specific 'affectedSubareas' (e.g., "Análisis de Rentabilidad", "Tesorería").
3.  **Executive Summary:** Write a concise 'executiveSummary' explaining the key financial issue and its primary driver.
4.  **Proposed Workflow:** Create a 'proposedWorkflow' with at least two phases (e.g., "Acciones Inmediatas (0-30 días)", "Estrategia a Mediano Plazo (1-6 meses)"). Each phase must contain a list of concrete, actionable steps.
5.  **Success Metrics:** Define the 'successMetrics' (KPIs) that should be tracked to measure the success of the proposed plan.
6.  **Linked Agents:** Suggest other 'linkedAgents' (e.g., "Marketing & Growth") that should be involved for a holistic solution.

Generate a valid JSON object that strictly follows the 'FinanceAgentOutputSchema'.
`,
});

const financeAgentFlow = ai.defineFlow(
  {
    name: 'financeAgentFlow',
    inputSchema: FinanceAgentInputSchema,
    outputSchema: FinanceAgentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: financeAgentPrompt, input});

    if (!output) {
      throw new Error("Finance agent failed to generate an output.");
    }
    return output;
  }
);
