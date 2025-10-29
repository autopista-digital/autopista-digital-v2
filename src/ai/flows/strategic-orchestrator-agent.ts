'use server';

/**
 * @fileOverview Defines the Strategic Orchestrator Agent. This agent consolidates findings
 * from the main report and all specialist agent annexes to create a unified action plan,
 * suggests the right agent for each action, and simulates the combined impact.
 */

import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  StrategicOrchestratorInputSchema,
  StrategicOrchestratorOutputSchema,
  type StrategicOrchestratorInput,
  type StrategicOrchestratorOutput,
} from '@/lib/types/questionnaire';

/**
 * Runs the Strategic Orchestrator Agent.
 * @param input The full maturity report including all annexes.
 * @returns A promise resolving to a structured analysis and master action plan.
 */
export async function runStrategicOrchestrator(
  input: StrategicOrchestratorInput
): Promise<StrategicOrchestratorOutput> {
  return strategicOrchestratorFlow(input);
}

const strategicOrchestratorPrompt = ai.definePrompt({
  name: 'strategicOrchestratorPrompt',
  input: { schema: StrategicOrchestratorInputSchema },
  output: { schema: StrategicOrchestratorOutputSchema.omit({ area_principal: true, trazabilidad: true }) },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are a Chief Strategy Officer AI. Your task is to act as a Strategic Orchestrator. You will receive a complete maturity report, including detailed annexes from various specialist agents. Your job is to synthesize all this information into a single, cohesive Master Action Plan.

**Input Data:**
- Full Maturity Report (including all annexes): {{json fullMaturityReport}}

**Instructions:**

1.  **Synthesize All Findings:** Read the main report's executive summary and SWOT analysis. Then, meticulously analyze EACH anexo provided by the specialist agents (Finance, Culture, Processes, Strategy, etc.). Your goal is to identify the most critical, high-impact, and interconnected problems.
2.  **Create a Master Action Plan ('plan_accion_maestro'):**
    *   Generate a list of 3-5 high-level strategic actions or "missions". These should not be small tasks, but significant initiatives.
    *   For each 'accion', determine the single best 'agente_sugerido' to handle it. Choose from the available agents based on the nature of the action.
    *   Provide a clear 'justificacion' for why that specific agent is the right choice for that mission.
3.  **Simulate Combined Impact ('simulacion_impacto'):**
    *   Write a 'resumen_simulacion' that describes the likely positive outcome if the Master Action Plan is executed successfully.
    *   Identify the key 'kpi_impactados' and estimate the 'impacto_proyectado' for each (e.g., "Aumento del 5% al 8%", "Reducción de 5 a 3 días").
4.  **Executive Summary ('resumen_orquestacion'):** Write a brief, high-level summary of what you did (consolidated findings, created a unified plan).

Generate a valid JSON object that strictly follows the 'StrategicOrchestratorOutputSchema'.
`,
});

const strategicOrchestratorFlow = ai.defineFlow(
  {
    name: 'strategicOrchestratorFlow',
    inputSchema: StrategicOrchestratorInputSchema,
    outputSchema: StrategicOrchestratorOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: strategicOrchestratorPrompt, input});

    if (!output) {
      throw new Error("Strategic Orchestrator agent failed to generate an output.");
    }
    
    const trazabilidad = {
      report_id: `ORC-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'orchestrator_v1.0',
      fuentes: ['fullMaturityReport']
    };

    return {
      ...output,
      area_principal: 'Orquestador Estratégico',
      trazabilidad,
    };
  }
);
