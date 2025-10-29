'use server';

import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
    ProcessesAndComplianceAgentInput,
    ProcessesAndComplianceAgentInputSchema,
    ProcessesAndComplianceAgentOutput,
    ProcessesAndComplianceAgentOutputSchema
} from '@/lib/types/process-agent';


/**
 * Acts as the Processes & Compliance Agent.
 * @param input The context for the analysis.
 * @returns A structured analysis and action plan.
 */
export async function processesAndComplianceAgent(
  input: ProcessesAndComplianceAgentInput
): Promise<ProcessesAndComplianceAgentOutput> {
  return processesAndComplianceAgentFlow(input);
}


const processesAndComplianceAgentPrompt = ai.definePrompt({
    name: 'processesAndComplianceAgentPrompt',
    input: { schema: ProcessesAndComplianceAgentInputSchema },
    output: { schema: ProcessesAndComplianceAgentOutputSchema.omit({ area_principal: true, trazabilidad: true }) },
    config: {
      model: getGenkitModel(),
    },
    prompt: `You are an expert consultant in business process management, operational efficiency, and regulatory compliance. Analyze the provided context and generate a comprehensive diagnostic report and action plan.

**Context:**
- Organization Type: {{{organizationType}}}
- Sector: {{{sector}}}
- Report/Problem Summary: {{{reporte_cuestionario}}}
{{#if documentos_adjuntos}}
- Attached Documents: You must analyze the content of these documents to inform your diagnosis.
{{#each documentos_adjuntos}}
  - Documento {{index}}: {{media url=this}}
{{/each}}
{{/if}}

**Instructions:**

1.  **Executive Summary ('resumen_ejecutivo'):** Write a concise summary of the main findings, focusing on the most critical process bottleneck or compliance risk.
2.  **Process Maturity ('madurez_procesos'):** Assess the organization's process maturity level (incipiente, intermedio, avanzado) and provide a clear justification.
3.  **Findings ('hallazgos'):** Identify 1-3 key findings. For each, detail the category (e.g., 'Eficiencia', 'Riesgo Operativo'), description, evidence, risk level, and suggested root cause.
4.  **Quick Wins ('quick_wins_0_90d'):** Propose 1-3 high-impact, low-effort actions for the next 90 days.
5.  **Compliance Checks ('controles_y_cumplimiento'):** If relevant, identify 1-2 key compliance gaps (e.g., related to ISO, GDPR, SOX) and suggest a corrective action.
6.  **KPIs and SLAs ('kpi_y_sla'):** Suggest 2-3 relevant KPIs and at least one SLA to improve process performance.
7.  **Automation Opportunities ('acciones_automatizables'):** Identify at least one task that could be automated, specifying the action, destination system, and preconditions.

Generate a valid JSON object that strictly follows the 'ProcessesAndComplianceAgentOutputSchema'.
`,
});


const processesAndComplianceAgentFlow = ai.defineFlow(
  {
    name: 'processesAndComplianceAgentFlow',
    inputSchema: ProcessesAndComplianceAgentInputSchema,
    outputSchema: ProcessesAndComplianceAgentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: processesAndComplianceAgentPrompt, input});

    if (!output) {
      throw new Error("Processes & Compliance agent failed to generate an output.");
    }
    
    const trazabilidad = {
      report_id: `PROC-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'proc_compliance_v1.0',
      fuentes: ['reporte_cuestionario', ...(input.documentos_adjuntos ? ['documentos_adjuntos'] : [])]
    };

    return {
      ...output,
      area_principal: 'Procesos & Cumplimiento',
      trazabilidad,
    };
  }
);
