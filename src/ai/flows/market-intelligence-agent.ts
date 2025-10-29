'use server';

/**
 * @fileOverview This file defines the Market Intelligence Agent Genkit flow.
 * This agent analyzes market trends, competitors, and emerging opportunities.
 */

import { ai } from '@/ai/genkit';
import { searchWeb } from '@/services/search-service';
import { z } from 'zod';
import { 
    MarketIntelligenceAgentInput, 
    MarketIntelligenceAgentInputSchema,
    MarketIntelligenceAgentOutput, 
    MarketIntelligenceAgentOutputSchema
} from '@/lib/types/market-intelligence-agent';
import { getGenkitModel } from '@/lib/model-helper';

const marketNewsSearch = ai.defineTool(
  {
    name: 'marketNewsSearch',
    description: 'Busca noticias y datos económicos recientes sobre un sector o industria para obtener contexto externo. Esencial para analizar tendencias, competidores y el entorno general.',
    inputSchema: z.object({
      query: z.string().describe('Una consulta de búsqueda concisa, como "tendencias del sector retail último trimestre" o "crecimiento del sector fintech en LATAM".'),
    }),
    outputSchema: z.string().describe('Un resumen de los resultados de la búsqueda.'),
  },
  async (input) => {
    return searchWeb(input.query);
  }
);


export async function marketIntelligenceAgent(
  input: MarketIntelligenceAgentInput
): Promise<MarketIntelligenceAgentOutput> {
  return marketIntelligenceAgentFlow(input);
}


const marketIntelligencePrompt = ai.definePrompt({
  name: 'marketIntelligencePrompt',
  input: { schema: MarketIntelligenceAgentInputSchema },
  output: { schema: MarketIntelligenceAgentOutputSchema.omit({ trazabilidad: true, area_principal: true }) },
  config: {
    model: getGenkitModel(),
  },
  tools: [marketNewsSearch],
  prompt: `Eres un experto analista de inteligencia de mercado. Tu tarea es analizar el contexto de una organización y su problema principal para generar un reporte conciso y accionable.

**Contexto de la Organización:**
- Tipo: {{{organizationType}}}
- Sector: {{{sector}}}
- Problema Principal: {{{mainProblem}}}
{{#if reporte_cuestionario}}
- Contexto Adicional del Reporte: {{{reporte_cuestionario}}}
{{/if}}
{{#if documentos_adjuntos}}
- Documentos Adjuntos: Se han proporcionado documentos para un análisis más profundo. Debes analizar su contenido para informar tu análisis.
{{#each documentos_adjuntos}}
  - Documento {{index}}: {{media url=this}}
{{/each}}
{{/if}}

**Instrucciones:**

1.  **Investigación Externa Obligatoria:** 
    *   Si el usuario proveyó una 'customSearchQuery', **DEBES** usar esa consulta exacta en la herramienta 'marketNewsSearch'.
    *   Si no, formula una consulta relevante para buscar información actualizada sobre el sector: "{{{sector}}}" usando la herramienta 'marketNewsSearch'.
2.  **Análisis de Tendencias:** Basado en tu conocimiento, la búsqueda y el contenido de los documentos, identifica de 3 a 5 tendencias clave que afecten al sector. Para cada una, describe el impacto potencial y una **recomendación estratégica de posicionamiento**.
3.  **Análisis de Competidores:** Identifica 2-3 competidores relevantes (directos o indirectos). Para cada uno, resume sus fortalezas, debilidades y su posicionamiento en el mercado.
4.  **Identificación de Oportunidades:** Detecta 2-3 oportunidades emergentes (nuevos nichos, alianzas, modelos de negocio) basadas en los puntos anteriores.
5.  **Resumen Ejecutivo:** Escribe un párrafo inicial que resuma los hallazgos más importantes, la oportunidad más grande que has identificado y una **sugerencia de marketing de alto nivel**.

Genera la salida en el formato JSON especificado, asegurando que todos los campos del schema de salida estén completos y sean coherentes.
`,
});

const marketIntelligenceAgentFlow = ai.defineFlow(
  {
    name: 'marketIntelligenceAgentFlow',
    inputSchema: MarketIntelligenceAgentInputSchema,
    outputSchema: MarketIntelligenceAgentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: marketIntelligencePrompt, input});

    if (!output) {
      throw new Error("Market Intelligence Agent failed to generate an output.");
    }

    const trazabilidad = {
      report_id: `MI-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'market_intelligence_v1.2', // Updated version
      fuentes: ['marketNewsSearch', ...(input.documentos_adjuntos && input.documentos_adjuntos.length > 0 ? ['documentos_adjuntos'] : [])]
    };

    return {
      ...output,
      area_principal: 'Inteligencia de Mercado',
      trazabilidad,
    };
  }
);
