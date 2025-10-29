
import {z} from 'genkit';

// Input schema for the decisionTheaterAgent flow
export const DecisionTheaterAgentInputSchema = z.object({
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  sector: z.string().optional(),
  size: z.string().optional(),
  reporte_cuestionario: z
    .string()
    .describe(
      'Summary of questionnaire responses, report, or general context for the analysis.'
    ),
  flujos_previos: z
    .array(z.string())
    .optional()
    .describe('Outputs from other agents.'),
  historical_data: z
    .array(z.string())
    .optional()
    .describe(
      'Past KPIs, performance metrics, results of previous initiatives.'
    ),
  palancas_estrategicas: z
    .array(z.string())
    .describe('Possible decisions to simulate, adjustment parameters.'),
  documentos_adjuntos: z.array(z.string()).optional().describe('An optional array of document uploads as data URIs.'),
});
export type DecisionTheaterAgentInput = z.infer<
  typeof DecisionTheaterAgentInputSchema
>;

const DatoClaveSchema = z.object({
    metrica: z.string(),
    valor: z.string(),
    detalle: z.string().optional(),
});

const ImpactoPorAreaSchema = z.object({
    datosClave: z.array(DatoClaveSchema),
    interpretacion: z.string(),
    accion_recomendada: z.string(),
});

// Output schema for the decisionTheaterAgent flow
export const DecisionTheaterAgentOutputSchema = z.object({
  area_principal: z.string().describe("Debe ser 'Teatro de Decisiones'"),
  titulo: z.string().describe("Título del escenario simulado."),
  resumen_ejecutivo: z.string().describe("Resumen de alto nivel de los hallazgos de la simulación."),
  escenarios: z.array(
    z.object({
      id_escenario: z.string(),
      descripcion: z.string(),
      palancas: z.array(z.string()),
      impactos_estimados: z.object({
        Finanzas: ImpactoPorAreaSchema,
        'Estrategia & OKRs': ImpactoPorAreaSchema,
        'Procesos & Cumplimiento': ImpactoPorAreaSchema,
        'Cultura & Bienestar': ImpactoPorAreaSchema,
      }),
      riesgos_y_mitigaciones: z.array(
        z.object({
          riesgo: z.string(),
          probabilidad: z.enum(['baja', 'media', 'alta']),
          severidad: z.enum(['baja', 'media', 'alta']),
          mitigacion: z.string(),
        })
      ),
      acciones_recomendadas: z.array(z.string()),
    })
  ),
   arbol_decision_simplificado: z.object({
      descripcion: z.string(),
      nodos: z.array(z.string()),
  }),
  simulacion_detallada: z.object({
      resumen_analisis: z.string(),
      conclusiones: z.string(),
  }),
  trazabilidad: z.object({
    report_id: z.string(),
    timestamp_iso: z.string(),
    version_prompt: z.string(),
    fuentes: z.array(z.string()),
  }),
});
export type DecisionTheaterAgentOutput = z.infer<
  typeof DecisionTheaterAgentOutputSchema
>;
