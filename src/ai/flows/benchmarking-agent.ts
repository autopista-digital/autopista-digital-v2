'use server';

import { ai } from '@/ai/genkit';
import { searchWeb } from '@/services/search-service';
import { z } from 'zod';
import { 
    BenchmarkingAgentInput,
    BenchmarkingAgentInputSchema,
    BenchmarkingAgentOutput,
    BenchmarkingAgentOutputSchema
} from '@/lib/types/benchmarking-agent';
import { getGenkitModel } from '@/lib/model-helper';

// Tool for searching benchmark data
const benchmarkSearch = ai.defineTool(
  {
    name: 'benchmarkSearch',
    description: 'Busca benchmarks de KPIs específicos para un sector industrial. Es crucial para comparar el rendimiento de una empresa con el estándar del mercado.',
    inputSchema: z.object({
      query: z.string().describe('Una consulta de búsqueda específica, como "benchmark de CAC para startups SaaS" o "churn rate promedio en fintech".'),
    }),
    outputSchema: z.string().describe('Un resumen de los resultados de la búsqueda con datos numéricos si es posible.'),
  },
  async (input) => {
    return searchWeb(input.query);
  }
);

/**
 * Acts as the Benchmarking Agent.
 * @param input The sector and KPIs of the organization.
 * @returns A comparative analysis against industry benchmarks.
 */
export async function benchmarkingAgent(
  input: BenchmarkingAgentInput
): Promise<BenchmarkingAgentOutput> {
  return benchmarkingAgentFlow(input);
}


const benchmarkingAgentPrompt = ai.definePrompt({
  name: 'benchmarkingAgentPrompt',
  input: { schema: BenchmarkingAgentInputSchema },
  output: { schema: BenchmarkingAgentOutputSchema.omit({ area_principal: true, trazabilidad: true }) },
  config: {
    model: getGenkitModel(),
  },
  tools: [benchmarkSearch],
  prompt: `Eres un analista de estrategia y M&A. Tu tarea es realizar un análisis de benchmarking competitivo.

**Contexto:**
- Sector de la Organización: {{{sector}}}
- KPIs de la Organización:
{{#each kpis}}
  - {{name}}: {{value}}
{{/each}}

**Instrucciones:**

1.  **Investigación Obligatoria:** Para CADA KPI proporcionado, utiliza la herramienta 'benchmarkSearch' para encontrar el valor de referencia de la industria. Formula una consulta específica para cada KPI (ej: "benchmark de LTV:CAC para el sector {{{sector}}}").
2.  **Análisis Comparativo ('benchmark_results'):**
    *   Para cada KPI, crea un objeto en el array 'benchmark_results'.
    *   Compara el 'valor_empresa' con el 'valor_benchmark' que encontraste.
    *   En el campo 'brecha', describe si el rendimiento de la empresa es "Excelente", "Saludable", "En línea con el mercado", "Por debajo del promedio", o "Crítico".
    *   En 'interpretacion', explica brevemente qué implica esa brecha (ej: "La empresa es menos eficiente en adquirir clientes que sus competidores.").
3.  **Resumen Ejecutivo ('resumen_ejecutivo'):** Escribe un párrafo que resuma los 2-3 hallazgos más importantes del análisis. Enfócate en las mayores brechas de rendimiento.
4.  **Recomendaciones ('recomendaciones'):** Basado en las brechas negativas identificadas, sugiere 2-3 acciones estratégicas de alto nivel para empezar a cerrarlas.

Genera la salida en el formato JSON especificado.
`,
});


const benchmarkingAgentFlow = ai.defineFlow(
  {
    name: 'benchmarkingAgentFlow',
    inputSchema: BenchmarkingAgentInputSchema,
    outputSchema: BenchmarkingAgentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({model: getGenkitModel(), prompt: benchmarkingAgentPrompt, input});

    if (!output) {
      throw new Error("Benchmarking Agent failed to generate an output.");
    }
    
    const trazabilidad = {
      report_id: `BENCH-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'benchmarking_v1.3',
      fuentes: ['benchmarkSearch']
    };

    return {
      ...output,
      area_principal: 'Benchmarking Competitivo',
      trazabilidad
    };
  }
);
