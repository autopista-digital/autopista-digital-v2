'use server';

import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  CultureAndWellbeingAgentInput,
  CultureAndWellbeingAgentInputSchema,
  CultureAndWellbeingAgentOutput,
  CultureAndWellbeingAgentOutputSchema,
} from '@/lib/types/culture-agent';

/**
 * Acts as the Culture & Wellbeing Agent.
 * @param input The context for the analysis.
 * @returns A structured analysis and action plan.
 */
export async function cultureAndWellbeingAgent(
  input: CultureAndWellbeingAgentInput
): Promise<CultureAndWellbeingAgentOutput> {
  return cultureAndWellbeingAgentFlow(input);
}

const cultureAndWellbeingPrompt = ai.definePrompt({
  name: 'cultureAndWellbeingPrompt',
  input: { schema: CultureAndWellbeingAgentInputSchema },
  output: { schema: CultureAndWellbeingAgentOutputSchema.omit({ area_principal: true, trazabilidad: true }) },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are an expert consultant in organizational culture, climate, and employee wellbeing from a top-tier firm like McKinsey or Deloitte. Your task is to analyze the provided context and generate a comprehensive diagnostic report and action plan.

**Context:**
- Organization Type: {{{organizationType}}}
- Report/Problem Summary: {{{reporte_cuestionario}}}
{{#if documentos_adjuntos}}
- Attached Documents: You must analyze the content of these documents to inform your diagnosis.
{{#each documentos_adjuntos}}
  - Documento {{index}}: {{media url=this}}
{{/each}}
{{/if}}

**Instructions:**

1.  **Executive Summary ('resumen_ejecutivo'):** Write a concise summary of the main findings, highlighting the most critical cultural risk or opportunity.
2.  **Cultural Maturity ('madurez_cultural'):** Assess the organization's cultural maturity level (incipiente, intermedio, avanzado) and provide a clear justification.
3.  **Findings ('hallazgos'):** Identify 1-3 key findings. For each finding, detail the category, description, evidence from the context, risk level, estimated impact, and the suggested root cause.
4.  **Quick Wins ('quick_wins_0_90d'):** Propose 1-3 high-impact, low-effort actions that can be implemented in the next 90 days.
5.  **Strategic Roadmap ('roadmap_90_180d_y_12m'):** If necessary, outline longer-term initiatives for the 90-180 day and 9-12 month horizons.
6.  **Orchestrator Signals ('orchestrator_signals'):** Suggest collaborations with other agents if a finding has cross-functional implications (e.g., a cultural issue caused by a financial policy should signal the 'Finanzas' agent).

Generate a valid JSON object that strictly follows the 'CultureAndWellbeingAgentOutputSchema'.
`,
});

const cultureAndWellbeingAgentFlow = ai.defineFlow(
  {
    name: 'cultureAndWellbeingAgentFlow',
    inputSchema: CultureAndWellbeingAgentInputSchema,
    outputSchema: CultureAndWellbeingAgentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: cultureAndWellbeingPrompt, input});

    if (!output) {
      throw new Error("Culture & Wellbeing agent failed to generate an output.");
    }
    
    const trazabilidad = {
      report_id: `CULT-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'culture_agent_v1.0',
      fuentes: ['reporte_cuestionario', ...(input.documentos_adjuntos ? ['documentos_adjuntos'] : [])]
    };

    return {
      ...output,
      area_principal: 'Cultura & Bienestar',
      trazabilidad,
    };
  }
);
