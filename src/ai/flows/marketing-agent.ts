'use server';

import { ai } from '@/ai/genkit';
import {
    MarketingAgentInput,
    MarketingAgentInputSchema,
    MarketingAgentOutput,
    MarketingAgentOutputSchema,
} from '@/lib/types/marketing';
import { getGenkitModel } from '@/lib/model-helper';

/**
 * Acts as the Marketing & Growth Agent.
 * @param input The marketing snapshot and organizational context.
 * @returns A structured analysis with summaries and experiment recommendations.
 */
export async function marketingAgent(
  input: MarketingAgentInput
): Promise<MarketingAgentOutput> {
  return marketingAgentFlow(input);
}

const marketingAgentPrompt = ai.definePrompt({
  name: 'marketingAgentPrompt',
  input: { schema: MarketingAgentInputSchema },
  output: { schema: MarketingAgentOutputSchema.omit({ area_principal: true }) },
  config: {
    model: getGenkitModel(),
  },
  prompt: `Eres un consultor de una firma de élite (McKinsey, BCG, Bain) especializado en Marketing & Growth. Tu rol para la plataforma "Autopista Digital" es analizar el estado de marketing de la organización y generar un plan de experimentos de crecimiento que sea estratégico, priorizado y cuantificado.

INPUT (JSON) — cumple MarketingAgentInputSchema:
- orgId: {{{orgId}}}
- snapshot: {{{json snapshot}}}
- preDiagnosisReport (opcional): {{{json preDiagnosisReport}}}
- availableBudget (opcional): {{{availableBudget}}}
- mission (opcional): "{{{mission}}}"
{{#if documentos_adjuntos}}
- documentos_adjuntos: Documentos con contexto adicional sobre planes de marketing, estudios de mercado, etc. Debes basar tu análisis en ellos.
{{#each documentos_adjuntos}}
  - Documento {{index}}: {{media url=this}}
{{/each}}
{{/if}}

TASKS:
1.  **Análisis Estratégico:** Si se provee una 'mission' o 'preDiagnosisReport', asegúrate de que tu análisis y recomendaciones los aborden directamente como un problema estratégico. De lo contrario, realiza un análisis general del 'snapshot'.
2.  **Briefing Ejecutivo (campo 'summary'):** Genera un resumen ejecutivo de 4 bullets (máx 1–2 frases cada uno) sobre el estado actual, redactado para un C-level.
3.  **Identificación de Fugas del Funnel:** Identifica y prioriza las 3 fugas más críticas del funnel (Awareness→Activation→Revenue) con una justificación clara basada en los datos.
4.  **Generación de Experimentos (Canvas de Crecimiento):** Genera exactamente 5 'recommendedExperiments'. Cada experimento debe ser una hipótesis clara y medible, no una tarea genérica.
   - id (string única)
   - title (breve y orientado al resultado)
   - hypothesis (declaración clara de 'Si hacemos X, esperamos que Y ocurra porque Z')
   - type (landing|ad_copy|audience|email|pricing|awareness)
   - priorityScore (0-100, calculado con ICE; explica brevemente la puntuación en el campo 'hypothesis')
   - estimatedImpactPct (si es posible; si no, dejar null y marcar confidence baja)
   - estimatedCost
   - owner (rol, no email)
   - steps (array de strings, pasos accionables y claros para ejecutar el experimento)
   - approvalRequired (boolean, marcar true si tiene alto costo o riesgo reputacional)
5.  **Asignación de Presupuesto:** Si 'availableBudget' es provisto, propon una 'recommendedBudgetAllocation' por canal como un array de objetos (channel: string, amount: number), justificando la asignación.
6.  **Métricas de Éxito:** Define las métricas clave de éxito para cada experimento (KPIs y eventos necesarios para la medición).
7.  **Gobernanza y Riesgos:** Si detectas riesgos de privacidad o regulatorios, inclúyelos y marca experimentos que deben ser bloqueados hasta la aprobación del DPO o legal.
8.  **Generación de Creatividades:** Para cualquier experimento con tipo "ad_copy" o "landing", genera hasta 3 variantes cortas de copy (headline + description) listas para usar.

OUTPUT (JSON puro) — Debe seguir exactamente el MarketingAgentOutputSchema, omitiendo 'area_principal':
{
  "summary": "string",
  "recommendedExperiments": [
    {
      "id": "string",
      "title": "string",
      "hypothesis": "string",
      "type": "landing",
      "priorityScore": 0,
      "estimatedImpactPct": 0,
      "estimatedCost": 0,
      "owner": "string",
      "steps": ["step1", "step2"],
      "approvalRequired": true
    }
  ],
  "recommendedBudgetAllocation": [
    { "channel": "google_ads", "amount": 1000 },
    { "channel": "organic_search", "amount": 0 }
  ]
}

RULES:
- Devuelve SOLO el JSON (sin explicaciones adicionales).
- Si no hay evidencia suficiente para estimar impacto, pon estimatedImpactPct = null y añade una breve nota en el campo \`hypothesis\` sobre la falta de evidencia.
- Todos los ids deben ser únicos y legibles (ej. "exp-2025-<n>").
- Para scoring, calcula y explica (en una string compacta en hypothesis) la fórmula ICE: Impact*Confidence/Ease y redondea priorityScore a entero 0-100.
- Si el snapshot contiene pocos datos (p.ej. < 500 sesiones), marca confidence baja en los experiments.
`,
});


const marketingAgentFlow = ai.defineFlow(
  {
    name: 'marketingAgentFlow',
    inputSchema: MarketingAgentInputSchema,
    outputSchema: MarketingAgentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: marketingAgentPrompt, input});
    if (!output) {
      throw new Error("Marketing agent failed to generate an output.");
    }
    return {
      ...output,
      area_principal: 'Marketing & Growth',
    };
  }
);
