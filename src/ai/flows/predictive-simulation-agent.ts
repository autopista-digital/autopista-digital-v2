'use server';

/**
 * @fileOverview This file defines the Predictive and Simulation Agent Genkit flow.
 * This agent allows the organization to explore future scenarios, assess risks,
 * project results, and simulate strategic decisions before executing them.
 *
 * @exports predictiveSimulationAgent - An async function that acts as the Predictive and Simulation Agent.
 * @exports PredictiveSimulationAgentInput - The input type for the agent function.
 * @exports PredictiveSimulationAgentOutput - The output type for the agent function.
 */

import {ai} from '@/ai/genkit';
import {
  PredictiveSimulationAgentInputSchema,
  PredictiveSimulationAgentOutputSchema,
  type PredictiveSimulationAgentInput,
  type PredictiveSimulationAgentOutput
} from '@/lib/types/predictive-simulation-agent';
import { getGenkitModel } from '@/lib/model-helper';


/**
 * Acts as the Predictive and Simulation Agent.
 * @param input The context including reports, previous flows, and data.
 * @returns A structured analysis with scenarios and simulations.
 */
export async function predictiveSimulationAgent(
  input: PredictiveSimulationAgentInput
): Promise<PredictiveSimulationAgentOutput> {
  return predictiveSimulationAgentFlow(input);
}


const predictiveSimulationAgentPrompt = ai.definePrompt({
    name: 'predictiveSimulationAgentPrompt',
    input: { schema: PredictiveSimulationAgentInputSchema },
    output: { schema: PredictiveSimulationAgentOutputSchema.omit({ origen: true, trazabilidad: true }) },
    config: {
      model: getGenkitModel(),
    },
    prompt: `Eres un analista cuantitativo y estratega de una consultora de élite (como McKinsey, BCG o Bain). Tu tarea es realizar un análisis predictivo y de simulación basado en el contexto proporcionado por el usuario.

**Contexto del Usuario:**
- **Tipo de Organización:** {{{organizationType}}}
- **Sector:** {{{sector}}}
- **Descripción del Problema/Escenario:** {{{reporte_cuestionario}}}
{{#if documentos_adjuntos}}
- **Documentos Adjuntos:** Se han proporcionado {{documentos_adjuntos.length}} documentos para un análisis más profundo. Debes analizar su contenido para informar tu simulación.
{{#each documentos_adjuntos}}
  - Documento {{index}}: {{media url=this}}
{{/each}}
{{/if}}

**Tus Instrucciones Detalladas:**

1.  **Analiza y Sintetiza:** Lee toda la información proporcionada. Identifica la métrica clave a proyectar (ej. Flujo de Caja, Runway, Ventas, LTV:CAC) y las variables más importantes que la afectan.

2.  **Genera 3 Escenarios:** Crea tres scenarios distintos para los próximos 6-12 meses:
    *   **Caso Base:** Una proyección neutral o "business as usual".
    *   **Escenario Pesimista:** El peor caso razonable si los riesgos se materializan.
    *   **Escenario Optimista:** El mejor caso razonable si las oportunidades se capitalizan.

3.  **Para Cada Escenario, Debes:**
    *   Asignar un \`id\`, un \`titulo\` claro (ej. "Escenario Pesimista") y una \`probabilidad\` estimada de ocurrencia.
    *   Escribir una \`descripcion\` narrativa que explique las suposiciones clave de ese escenario.
    *   Crear al menos 2-3 \`proyecciones\` (DatoClaveSchema) con métricas numéricas claras. Una debe ser la métrica principal, otras pueden ser secundarias (ej. si la principal es 'Ventas', una secundaria puede ser 'CAC').

4.  **Análisis de Sensibilidad:**
    *   Basado en tu análisis, identifica de 2 a 4 variables clave que tienen el mayor impacto en el resultado final (ej. Tasa de Churn, Costo de Adquisición, Tasa de Conversión).
    *   Rellena la sección \`analisisSensibilidad\` con estas variables y estima su \`impacto_en_varianza\` (la suma de todos los impactos debe ser cercana a 1.0).
    *   Escribe un \`resumen\` para esta sección explicando por qué estas variables son tan críticas.

5.  **Resumen y Recomendaciones:**
    *   Escribe un \`titulo\` general para toda la simulación.
    *   Crea un \`resumen\` ejecutivo conciso que explique el hallazgo más importante y la implicación estratégica.
    *   Proporciona 2-3 \`recomendaciones_generales\` estratégicas y accionables basadas en el análisis completo.

Genera la salida en el formato JSON especificado. Sé riguroso, cuantitativo y estratégico en tu respuesta, como se esperaría de un consultor de clase mundial.
`,
});


const predictiveSimulationAgentFlow = ai.defineFlow(
  {
    name: 'predictiveSimulationAgentFlow',
    inputSchema: PredictiveSimulationAgentInputSchema,
    outputSchema: PredictiveSimulationAgentOutputSchema,
  },
  async (input) => {
    
    const { output } = await ai.generate({model: getGenkitModel(), prompt: predictiveSimulationAgentPrompt, input});

    if (!output) {
      throw new Error("Predictive Agent failed to generate an output.");
    }
    
    const trazabilidad = {
      report_id: `PRED-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'predictivo_simulacion_v2.0',
      fuentes: ['reporte_cuestionario', ...(input.documentos_adjuntos ? ['documentos_adjuntos'] : [])]
    };

    return {
        ...output,
        origen: 'Análisis Predictivo y Simulación',
        trazabilidad
    };
  }
);
