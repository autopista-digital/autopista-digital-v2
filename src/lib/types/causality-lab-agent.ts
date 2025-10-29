
import {z} from 'genkit';

// Input schema for the causalityLabAgent flow
export const CausalityLabAgentInputSchema = z.object({
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  sector: z.string().optional(),
  size: z.string().optional(),
  reporte_cuestionario: z.string().describe('Summary of questionnaire responses, report, or context for the analysis.'),
  flujos_previos: z.array(z.string()).optional().describe('Outputs from other agents.'),
  historical_data: z.array(z.string()).optional().describe('Past KPIs, performance metrics, results of previous initiatives.'),
  documentos_adjuntos: z.array(z.string()).optional().describe('An optional array of document uploads as data URIs. Expected format: data:<mimetype>;base64,<encoded_data>.'),
  external_data_sources: z.array(z.string()).optional().describe('External data sources like INE, Central Bank, OECD, DataChile.'),
});
export type CausalityLabAgentInput = z.infer<typeof CausalityLabAgentInputSchema>;

// Output schema for the causalityLabAgent flow
export const CausalityLabAgentOutputSchema = z.object({
  area_principal: z.string().describe("Debe ser 'Laboratorio de Causalidad'"),
  titulo: z.string().describe("Título del análisis causal, ej: 'Análisis Causal de la Campaña de Retención Q2'."),
  resumen_ejecutivo: z.string().describe("Resumen de los hallazgos principales en lenguaje de negocio."),
  iniciativas: z.array(
    z.object({
      id_iniciativa: z.string(),
      descripcion: z.string(),
      variables_causa: z.array(z.string()).describe("La intervención o causa que se está analizando."),
      variables_resultado: z.array(z.string()).describe("La métrica o resultado que se está midiendo."),
      efecto_causal_estimado: z.string().describe("El impacto numérico estimado, ej: '+5.2 p.p. en Retención'."),
      confianza_estimacion: z.enum(['baja', 'media', 'alta']),
      segmentacion: z.array(z.string()).describe("Segmentos donde el efecto fue más/menos pronunciado."),
      acciones_recomendadas: z.array(z.string()),
      agente_sugerido_siguiente_paso: z.string().optional().describe("El agente más lógico para operacionalizar el hallazgo (ej: 'Marketing & Growth', 'Cultura & Bienestar', 'Finanzas').")
    })
  ),
  datosClave: z.array(z.object({
      metrica: z.string(),
      valor: z.string(),
  })).optional().describe("1-2 métricas clave que resumen el hallazgo principal."),
  trazabilidad: z.object({
    report_id: z.string(),
    timestamp_iso: z.string(),
    version_prompt: z.string(),
    fuentes: z.array(z.string()),
  }),
});
export type CausalityLabAgentOutput = z.infer<typeof CausalityLabAgentOutputSchema>;

    
