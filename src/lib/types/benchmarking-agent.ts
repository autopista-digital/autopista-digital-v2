
import {z} from 'genkit';

// Input schema for the benchmarkingAgent flow
export const BenchmarkingAgentInputSchema = z.object({
  sector: z.string().describe("El sector o industria de la organización para encontrar benchmarks relevantes."),
  kpis: z.array(z.object({
      name: z.string().describe("Nombre del KPI, ej: 'CAC', 'LTV:CAC Ratio', 'Churn Rate'"),
      value: z.string().describe("Valor actual del KPI en la organización, ej: '$200', '2.8', '5%'"),
  })).describe("Una lista de los KPIs de la organización que se deben comparar.")
});
export type BenchmarkingAgentInput = z.infer<typeof BenchmarkingAgentInputSchema>;


// Output schema for the benchmarkingAgent flow
export const BenchmarkingAgentOutputSchema = z.object({
  area_principal: z.string().describe("Debe ser 'Benchmarking Competitivo'"),
  resumen_ejecutivo: z.string().describe('Un resumen de alto nivel que destaca las brechas de rendimiento más significativas.'),
  benchmark_results: z.array(z.object({
    kpi: z.string().describe("El KPI que se está analizando."),
    valor_empresa: z.string().describe("El valor actual del KPI para la organización."),
    valor_benchmark: z.string().describe("El valor de referencia o estándar de la industria."),
    brecha: z.string().describe("Descripción cualitativa de la brecha (ej: 'Por debajo del promedio', 'Excelente', 'En línea con el mercado')."),
    interpretacion: z.string().describe("Una breve interpretación de lo que significa esta brecha para la organización."),
  })).describe('Una tabla comparativa de los KPIs de la empresa contra los benchmarks de la industria.'),
  recomendaciones: z.array(z.string()).describe("Acciones estratégicas sugeridas para cerrar las brechas de rendimiento negativas."),
  trazabilidad: z.object({
    report_id: z.string(),
    timestamp_iso: z.string(),
    version_prompt: z.string(),
    fuentes: z.array(z.string()).describe("Fuentes de datos utilizadas para obtener los benchmarks."),
  }),
});
export type BenchmarkingAgentOutput = z.infer<typeof BenchmarkingAgentOutputSchema>;
