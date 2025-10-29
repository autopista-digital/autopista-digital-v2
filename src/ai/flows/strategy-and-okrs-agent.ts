'use server';

import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  StrategyAndOkrsAgentInput,
  StrategyAndOkrsAgentInputSchema,
  StrategyAndOkrsAgentOutput,
  StrategyAndOkrsAgentOutputSchema,
} from '@/lib/types/strategy-agent';

/**
 * Acts as the Strategy & OKRs Agent.
 * @param input The context for the analysis.
 * @returns A structured analysis and OKR plan.
 */
export async function strategyAndOkrsAgent(
  input: StrategyAndOkrsAgentInput
): Promise<StrategyAndOkrsAgentOutput> {
  return strategyAndOkrsAgentFlow(input);
}

const strategyAndOkrsAgentPrompt = ai.definePrompt({
  name: 'strategyAndOkrsAgentPrompt',
  input: { schema: StrategyAndOkrsAgentInputSchema },
  output: { schema: StrategyAndOkrsAgentOutputSchema.omit({ area_principal: true, trazabilidad: true }) },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are an expert strategy consultant specializing in the OKR (Objectives and Key Results) framework. Your task is to analyze the provided context and generate a complete and actionable OKR plan.

**Context:**
- Organization Type: {{{organizationType}}}
- Report/Problem Summary: {{{reporte_cuestionario}}}
{{#if documentos_adjuntos}}
- Attached Documents: Analyze these for strategic context.
{{/each}}
{{#if flujos_previos}}
- Previous Analyses: {{json flujos_previos}}
{{/if}}

**Instructions:**

1.  **Executive Summary ('resumen_ejecutivo'):** Write a concise summary of the strategic approach and the main objective you've defined.
2.  **Strategic Objectives ('objetivos_estrategicos'):** Define 1-2 high-level, qualitative, and inspirational strategic objectives. Each must have a description, priority, expected impact, and time horizon.
3.  **Key Results ('key_results'):** For each objective, define 2-3 specific, measurable, and ambitious Key Results. Each KR must be linked to an objective and have a metric, initial value, and final target.
4.  **Initiative Roadmap ('roadmap_iniciativas'):** For each Key Result, propose 1-2 concrete initiatives or projects that will help achieve it. Each initiative needs a description, RACI roles, and an estimation of effort and impact.
5.  **Orchestrator Signals ('orchestrator_signals'):** If an initiative requires expertise from another area (e.g., a financial analysis), create a signal for the appropriate agent.

Generate a valid JSON object that strictly follows the 'StrategyAndOkrsAgentOutputSchema'.
`,
});

const strategyAndOkrsAgentFlow = ai.defineFlow(
  {
    name: 'strategyAndOkrsAgentFlow',
    inputSchema: StrategyAndOkrsAgentInputSchema,
    outputSchema: StrategyAndOkrsAgentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: strategyAndOkrsAgentPrompt, input});

    if (!output) {
      throw new Error("Strategy & OKRs agent failed to generate an output.");
    }
    
    const trazabilidad = {
      report_id: `STRAT-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'strategy_okrs_v1.0',
      fuentes: ['reporte_cuestionario', ...(input.documentos_adjuntos ? ['documentos_adjuntos'] : [])]
    };

    return {
      ...output,
      area_principal: 'Estrategia & OKRs',
      trazabilidad,
    };
  }
);
