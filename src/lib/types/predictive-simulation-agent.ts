

import {z} from 'genkit';

// Input schema for the predictiveSimulationAgent flow
export const PredictiveSimulationAgentInputSchema = z.object({
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  sector: z.string().optional(),
  reporte_cuestionario: z.string().describe('Summary of questionnaire responses, report, or context for the analysis.'),
  documentos_adjuntos: z.array(z.string()).optional().describe('An optional array of document uploads as data URIs. Expected format: data:<mimetype>;base64,<encoded_data>.'),
});
export type PredictiveSimulationAgentInput = z.infer<typeof PredictiveSimulationAgentInputSchema>;

// Output schema for the predictiveSimulationAgent flow
const DatoClaveSchema = z.object({
  metrica: z.string(),
  valor: z.string(),
  detalle: z.string().optional(),
});

const AnalisisSensibilidadSchema = z.object({
    resumen: z.string(),
    datos: z.array(z.object({
        variable: z.string(),
        impacto_en_varianza: z.number().describe("Un valor entre 0 y 1 representando el porcentaje."),
    }))
});

const EscenarioSimuladoSchema = z.object({
  id: z.string(),
  titulo: z.string().describe("Ej: 'Escenario Pesimista', 'Caso Base', 'Escenario Optimista'"),
  descripcion: z.string().describe("Narrativa que explica las suposiciones y el resultado de este escenario."),
  proyecciones: z.array(DatoClaveSchema),
  probabilidad: z.string().describe("Probabilidad estimada de ocurrencia (ej: '25% de Probabilidad')"),
});

export const PredictiveSimulationAgentOutputSchema = z.object({
  origen: z.string().describe("Debe ser 'Análisis Predictivo y Simulación'"),
  titulo: z.string().describe("Título general de la simulación realizada."),
  resumen: z.string().describe("Resumen ejecutivo de los hallazgos principales y la recomendación clave."),
  recomendaciones_generales: z.array(z.string()).describe("Recomendaciones estratégicas de alto nivel basadas en el análisis completo."),
  escenarios_simulados: z.array(EscenarioSimuladoSchema),
  analisisSensibilidad: AnalisisSensibilidadSchema.optional(),
  trazabilidad: z.object({
    report_id: z.string(),
    timestamp_iso: z.string(),
    version_prompt: z.string(),
    fuentes: z.array(z.string()),
  }),
});
export type PredictiveSimulationAgentOutput = z.infer<typeof PredictiveSimulationAgentOutputSchema>;

    
