
import {z} from 'genkit';

// Input schema for the marketIntelligenceAgent flow
export const MarketIntelligenceAgentInputSchema = z.object({
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  sector: z.string(),
  mainProblem: z.string().describe('El problema o área de interés principal que requiere análisis de mercado. Ej: "Baja cuota de mercado en el segmento juvenil".'),
  reporte_cuestionario: z.string().optional().describe('Resumen del reporte de madurez para dar contexto adicional.'),
  documentos_adjuntos: z.array(z.string()).optional().describe('Un array opcional de documentos como data URIs.'),
  customSearchQuery: z.string().optional().describe('Una consulta de búsqueda específica proporcionada por el usuario para guiar la investigación externa.'),
});
export type MarketIntelligenceAgentInput = z.infer<typeof MarketIntelligenceAgentInputSchema>;


// Output schema for the marketIntelligenceAgent flow
export const MarketIntelligenceAgentOutputSchema = z.object({
  area_principal: z.string().describe("Debe ser 'Inteligencia de Mercado'"),
  resumen_ejecutivo: z.string().describe('Un resumen de alto nivel de los hallazgos más críticos y oportunidades.'),
  tendencias_mercado: z.array(z.object({
    id: z.string(),
    tendencia: z.string().describe('Descripción de la tendencia de mercado (ej: "Auge de la sostenibilidad", "Adopción de IA en SaaS").'),
    impacto: z.enum(['Alto', 'Medio', 'Bajo']).describe('El impacto potencial de esta tendencia en la organización.'),
    recomendacion: z.string().describe('Una acción o consideración estratégica relacionada con la tendencia.'),
  })).describe('Lista de 3-5 tendencias clave del mercado relevantes para el sector y problema.'),
  analisis_competidores: z.array(z.object({
    id: z.string(),
    competidor: z.string().describe('Nombre del competidor.'),
    fortalezas: z.array(z.string()).describe('Principales fortalezas del competidor.'),
    debilidades: z.array(z.string()).describe('Principales debilidades del competidor.'),
    posicionamiento: z.string().describe('Breve descripción de cómo se posiciona en el mercado.'),
  })).describe('Análisis de 2-3 competidores directos o indirectos.'),
  oportunidades_emergentes: z.array(z.object({
    id: z.string(),
    oportunidad: z.string().describe('Descripción de la oportunidad (ej: "Nuevo nicho de mercado desatendido", "Potencial de alianza con sector X").'),
    justificacion: z.string().describe('Por qué es una oportunidad relevante ahora.'),
    potencial_roi: z.enum(['Alto', 'Medio', 'Bajo']),
  })).describe('Lista de oportunidades de negocio o estratégicas basadas en el análisis.'),
  trazabilidad: z.object({
    report_id: z.string(),
    timestamp_iso: z.string(),
    version_prompt: z.string(),
    fuentes: z.array(z.string()),
  }),
});
export type MarketIntelligenceAgentOutput = z.infer<typeof MarketIntelligenceAgentOutputSchema>;
