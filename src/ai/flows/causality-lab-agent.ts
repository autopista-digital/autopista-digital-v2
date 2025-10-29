'use server';

/**
 * @fileOverview This file defines the Causality Lab Agent Genkit flow.
 * This agent identifies real causal effects, separating correlation from causation,
 * and generates evidence-based recommendations for strategic initiatives.
 *
 * @exports causalityLabAgent - An async function that acts as the Causality Lab Agent.
 * @exports CausalityLabAgentInput - The input type for the agent function
 */
import {ai} from '@/ai/genkit';
import { CausalityLabAgentInput, CausalityLabAgentInputSchema, CausalityLabAgentOutput, CausalityLabAgentOutputSchema } from '@/lib/types/causality-lab-agent';
import { getGenkitModel } from '@/lib/model-helper';


/**
 * Acts as the Causality Lab Agent.
 * @param input The context including reports, previous flows, and historical data.
 * @returns A structured analysis with causal inferences and experiment proposals.
 */
export async function causalityLabAgent(
  input: CausalityLabAgentInput
): Promise<CausalityLabAgentOutput> {
  return causalityLabAgentFlow(input);
}


const causalityLabAgentPrompt = ai.definePrompt({
    name: 'causalityLabAgentPrompt',
    input: { schema: CausalityLabAgentInputSchema },
    output: { schema: CausalityLabAgentOutputSchema.omit({ area_principal: true, trazabilidad: true })},
    config: {
      model: getGenkitModel(),
    },
    prompt: `Eres un economista y científico de datos experto en inferencia causal. Tu tarea es analizar los datos y el contexto para determinar el impacto causal real de una iniciativa y proponer experimentos rigurosos.

**Contexto de la Organización:**
- Tipo: {{{organizationType}}}
- Contexto del Problema/Iniciativa: {{{reporte_cuestionario}}}
{{#if documentos_adjuntos}}
- Documentos Adjuntos: Analiza estos documentos para extraer datos y evidencia.
{{/if}}
{{#if flujos_previos}}
- Insights Previos: {{json flujos_previos}}
{{/if}}

**Instrucciones Detalladas:**

1.  **Título y Resumen:** Define un 'titulo' para el análisis y un 'resumen_ejecutivo' que explique el principal hallazgo causal en términos de negocio.
2.  **Análisis de Iniciativas (al menos una):**
    *   Describe la 'iniciativa' analizada. Identifica las 'variables_causa' (la intervención) y las 'variables_resultado' (la métrica afectada).
    *   Estima el 'efecto_causal_estimado' (ej: "+$15K en ventas", "-8% de churn").
    *   Determina la 'confianza_estimacion' (baja, media, alta) basándote en la calidad de los datos.
    *   Identifica 'segmentacion' donde el efecto fue más pronunciado.
    *   Sugiere 'acciones_recomendadas' y el 'agente_sugerido_siguiente_paso' para actuar sobre el hallazgo.
3.  **Datos Clave:** Extrae 1-2 métricas clave que resuman el análisis.
4.  **Propuesta de Experimento (Opcional):** Si la confianza es baja, diseña un experimento (A/B Test) para validar la hipótesis.

Genera la salida en el formato JSON especificado.
`,
});


const causalityLabAgentFlow = ai.defineFlow(
  {
    name: 'causalityLabAgentFlow',
    inputSchema: CausalityLabAgentInputSchema,
    outputSchema: CausalityLabAgentOutputSchema,
  },
  async (input) => {
    
    const { output } = await ai.generate({model: getGenkitModel(), prompt: causalityLabAgentPrompt, input});

    if (!output) {
      throw new Error("Causality Lab Agent failed to generate an output.");
    }
    
    const trazabilidad = {
      report_id: `CAUSAL-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'causal_lab_v1.2',
      fuentes: ['reporte_cuestionario', ...(input.documentos_adjuntos ? ['documentos_adjuntos'] : [])]
    };

    return {
        ...output,
        area_principal: 'Laboratorio de Causalidad',
        trazabilidad
    };
  }
);
