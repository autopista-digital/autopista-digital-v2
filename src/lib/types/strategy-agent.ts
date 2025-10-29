
import {z} from 'genkit';

// Input schema for the strategyAndOkrsAgent flow
export const StrategyAndOkrsAgentInputSchema = z.object({
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  sector: z.string().optional(),
  size: z.string().optional(),
  reporte_cuestionario: z.string().describe('Summary of questionnaire responses + relevant attachments.'),
  documentos_adjuntos: z.array(z.string()).optional().describe('An optional array of document uploads as data URIs.'),
  flujos_previos: z.array(z.string()).optional().describe('Outputs from other agents like Finance, Culture, Processes.'),
  strategic_goals: z.array(z.string()).optional().describe('Corporate visions, mission, vision.'),
  existing_metrics: z.array(z.string()).optional().describe('Current KPIs, OKRs, tracking metrics.'),
});
export type StrategyAndOkrsAgentInput = z.infer<typeof StrategyAndOkrsAgentInputSchema>;

// Output schema for the strategyAndOkrsAgent flow
export const StrategyAndOkrsAgentOutputSchema = z.object({
  area_principal: z.string().describe("El área principal de análisis, que debe ser 'Estrategia & OKRs'."),
  areas_relacionadas: z.array(z.string()),
  resumen_ejecutivo: z.string(),
  objetivos_estrategicos: z.array(
    z.object({
      objetivo_id: z.string(),
      descripcion: z.string(),
      prioridad: z.enum(['alta', 'media', 'baja']),
      impacto_esperado: z.string(),
      horizonte: z.enum(['0-3m', '3-9m', '9-18m']),
    })
  ),
  key_results: z.array(
    z.object({
      kr_id: z.string(),
      objetivo_asociado: z.string(),
      descripcion: z.string(),
      metrica: z.string(),
      valor_inicial: z.string(),
      meta_final: z.string(),
      frecuencia_reporte: z.enum(['semanal', 'mensual', 'trimestral']),
      responsable: z.enum(['CEO', 'Manager', 'Team Lead']),
    })
  ),
  roadmap_iniciativas: z.array(
    z.object({
      iniciativa_id: z.string(),
      kr_asociado: z.string().describe("El ID del Key Result que esta iniciativa busca impactar."),
      descripcion: z.string(),
      RACI: z.object({
        R: z.string(),
        A: z.string(),
        C: z.array(z.string()),
        I: z.array(z.string()),
      }),
      esfuerzo: z.enum(['bajo', 'medio', 'alto']),
      impacto: z.enum(['bajo', 'medio', 'alto']),
    })
  ).describe("La lista de iniciativas concretas que se deben ejecutar para mover los Key Results."),
  acciones_automatizables: z.array(
    z.object({
      accion: z.enum(['alerta_desviacion_KR', 'actualizar_dashboard', 'recordatorio_reunion_OKR']),
      destino: z.enum(['Slack', 'Teams', 'Email', 'BI']),
      mensaje_o_payload: z.string(),
      precondiciones: z.string(),
      human_in_the_loop: z.boolean(),
    })
  ),
  orchestrator_signals: z.array(
    z.object({
      to_agent: z.enum(['Finanzas', 'Estrategia & OKRs', 'Procesos & Cumplimiento', 'Cultura & Bienestar', 'Predictivo y Simulación', 'Laboratorio de Causalidad', 'Teatro de Decisiones', 'Agente Autónomo', 'Gobernanza de IA']),
      motivo: z.string(),
      severidad: z.enum(['baja', 'media', 'alta']),
      payload_resumen: z.string(),
    })
  ),
  trazabilidad: z.object({
    report_id: z.string(),
    timestamp_iso: z.string(),
    version_prompt: z.string(),
    fuentes: z.array(z.string()),
  }),
});
export type StrategyAndOkrsAgentOutput = z.infer<typeof StrategyAndOkrsAgentOutputSchema>;
