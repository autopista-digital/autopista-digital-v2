'use server';

/**
 * @fileOverview This file defines the Decision Theater Agent Genkit flow.
 * This agent allows for the simulation of strategic decisions by modeling their
 * potential impact across various business areas.
 */

import { ai } from '@/ai/genkit';
import { getGenkitModel } from '@/lib/model-helper';
import {
  DecisionTheaterAgentInputSchema,
  DecisionTheaterAgentOutputSchema,
  type DecisionTheaterAgentInput,
  type DecisionTheaterAgentOutput,
} from '@/lib/types/decision-theater-agent';
import { z } from 'zod';

/**
 * Acts as the Decision Theater Agent.
 * @param input The context for the analysis.
 * @returns A structured simulation output.
 */
export async function decisionTheaterAgent(
  input: DecisionTheaterAgentInput
): Promise<DecisionTheaterAgentOutput> {
  return decisionTheaterAgentFlow(input);
}


/**
 * Generates a text-based report from the simulation data.
 * @param simulationData The simulation data to convert.
 * @returns A promise resolving to a markdown string.
 */
export async function generateDecisionTheaterReport(
  simulationData: DecisionTheaterAgentOutput
): Promise<string> {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: generateDecisionTheaterReportPrompt, input: simulationData});
    if (!output) {
      throw new Error("Failed to generate decision theater report text.");
    }
    return output;
}

const decisionTheaterAgentPrompt = ai.definePrompt({
  name: 'decisionTheaterAgentPrompt',
  input: { schema: DecisionTheaterAgentInputSchema },
  output: { schema: DecisionTheaterAgentOutputSchema.omit({ area_principal: true, trazabilidad: true }) },
  config: {
    model: getGenkitModel(),
  },
  prompt: `You are a world-class strategy consultant and simulation expert. Your task is to create a "Decision Theater" simulation based on the provided context.

**Context:**
- Organization Type: {{{organizationType}}}
- Strategic Levers (Decisions to Simulate): {{json palancas_estrategicas}}
- Problem/Scenario Context: {{{reporte_cuestionario}}}
{{#if flujos_previos}}
- Previous Agent Analyses: {{json flujos_previos}}
{{/if}}
{{#if documentos_adjuntos}}
- Attached Documents: Analyze these for additional context.
{{/if}}

**Instructions:**

1.  **Title and Summary:** Create a 'titulo' for the simulation and a concise 'resumen_ejecutivo' of the most likely outcome.
2.  **Simulate Scenario ('escenarios'):**
    *   Create one primary simulation scenario.
    *   Describe the 'impactos_estimados' across all key business areas (Finanzas, Estrategia & OKRs, Procesos & Cumplimiento, Cultura & Bienestar).
    *   For each area, provide 1-2 key metrics ('datosClave'), a brief 'interpretacion', and a concrete 'accion_recomendada'.
    *   Identify potential 'riesgos_y_mitigaciones' associated with the simulated scenario.
3.  **Simplified Decision Tree ('arbol_decision_simplificado'):** Provide a simplified representation of a key decision path.
4.  **Detailed Simulation ('simulacion_detallada'):** Write a brief summary and conclusion for a more detailed simulation layer.

Generate a valid JSON object following the 'DecisionTheaterAgentOutputSchema'.
`,
});

const generateDecisionTheaterReportPrompt = ai.definePrompt({
    name: 'generateDecisionTheaterReportPrompt',
    input: { schema: DecisionTheaterAgentOutputSchema },
    output: { schema: z.string() },
    config: {
      model: getGenkitModel(),
    },
    prompt: `Eres un asistente de IA especializado en crear reportes ejecutivos. Basado en la siguiente simulación del Teatro de Decisiones, genera un reporte conciso en formato Markdown.

**Título de la Simulación:** {{titulo}}
**Resumen Ejecutivo:** {{resumen_ejecutivo}}

**Escenario Principal:**
- Descripción: {{escenarios.0.descripcion}}
- Palancas Clave: {{json escenarios.0.palancas}}

**Impactos Estimados:**
{{#each escenarios.0.impactos_estimados}}
- **{{@key}}:**
  - Datos Clave: {{#each this.datosClave}}{{this.metrica}}: {{this.valor}}; {{/each}}
  - Interpretación: {{this.interpretacion}}
{{/each}}

**Riesgos y Mitigaciones:**
{{#each escenarios.0.riesgos_y_mitigaciones}}
- Riesgo: {{this.riesgo}} (Prob: {{this.probabilidad}}, Sev: {{this.severidad}}) -> Mitigación: {{this.mitigacion}}
{{/each}}

**Acciones Recomendadas:**
{{#each escenarios.0.acciones_recomendadas}}
- {{this}}
{{/each}}

**Instrucciones para el Reporte:**
1.  Usa el título de la simulación como el título principal del Markdown.
2.  Incluye el resumen ejecutivo.
3.  Detalla los impactos por área de forma clara.
4.  Lista los riesgos y sus planes de mitigación.
5.  Finaliza con las acciones recomendadas.
`,
});


const decisionTheaterAgentFlow = ai.defineFlow(
  {
    name: 'decisionTheaterAgentFlow',
    inputSchema: DecisionTheaterAgentInputSchema,
    outputSchema: DecisionTheaterAgentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: decisionTheaterAgentPrompt, input});

    if (!output) {
      throw new Error("Decision Theater Agent failed to generate an output.");
    }
    
    const trazabilidad = {
      report_id: `DRAMA-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'decision_theater_v1.0',
      fuentes: ['reporte_cuestionario', ...(input.documentos_adjuntos ? ['documentos_adjuntos'] : [])]
    };

    return {
      ...output,
      area_principal: 'Teatro de Decisiones',
      trazabilidad
    };
  }
);
