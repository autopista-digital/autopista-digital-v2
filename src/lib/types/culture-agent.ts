import {z} from 'genkit';

// Input schema for the cultureAndWellbeingAgent flow
export const CultureAndWellbeingAgentInputSchema = z.object({
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  sector: z.string().optional(),
  size: z.string().optional(),
  reporte_cuestionario: z.string().describe('Summary of questionnaire responses + relevant attachments.'),
  documentos_adjuntos: z.array(z.string()).optional().describe('An optional array of document uploads as data URIs. Expected format: data:<mimetype>;base64,<encoded_data>.'),
  HR_metrics: z.array(z.string()).optional().describe('Metrics like turnover, absenteeism, engagement.'),
  sistemas_en_uso: z.array(z.string()).optional().describe('HRIS, survey tools, Slack, Teams.'),
  previous_initiatives: z.array(z.string()).optional().describe('Previous wellbeing programs or trainings.'),
});
export type CultureAndWellbeingAgentInput = z.infer<typeof CultureAndWellbeingAgentInputSchema>;

// Output schema for the cultureAndWellbeingAgent flow
export const CultureAndWellbeingAgentOutputSchema = z.object({
  area_principal: z.string().describe("El área principal de análisis, que debe ser 'Cultura & Bienestar'."),
  areas_relacionadas: z.array(z.string()),
  resumen_ejecutivo: z.string(),
  madurez_cultural: z.object({
    nivel: z.enum(['incipiente', 'intermedio', 'avanzado']),
    justificacion: z.string(),
  }),
  hallazgos: z.array(
    z.object({
      id: z.string(),
      categoria: z.enum(['Engagement', 'Bienestar', 'Retencion', 'Productividad', 'Riesgo Cultural']),
      descripcion: z.string(),
      evidencia: z.string(),
      riesgo: z.enum(['bajo', 'medio', 'alto']),
      impacto_estimado: z.enum(['rotacion', 'absentismo', 'performance', 'costos']),
      causa_raiz: z.string(),
    })
  ),
  quick_wins_0_90d: z.array(
    z.object({
      accion_id: z.string(),
      descripcion: z.string(),
      owner_rol: z.string(),
      esfuerzo: z.enum(['bajo', 'medio', 'alto']),
      beneficio_esperado: z.string(),
      requiere_aprobacion: z.boolean(),
    })
  ),
  roadmap_90_180d_y_12m: z.array(
    z.object({
      horizonte: z.enum(['90-180d', '9-12m']),
      iniciativas: z.array(
        z.object({
          iniciativa_id: z.string(),
          descripcion: z.string(),
          RACI: z.object({
            R: z.string(),
            A: z.string(),
            C: z.array(z.string()),
            I: z.array(z.string()),
          }),
          dependencias: z.array(z.string()),
          riesgos_y_mitigaciones: z.array(
            z.object({
              riesgo: z.string(),
              probabilidad: z.enum(['baja', 'media', 'alta']),
              severidad: z.enum(['baja', 'media', 'alta']),
              mitigacion: z.string(),
            })
          ),
        })
      ),
    })
  ),
  acciones_automatizables: z.array(
    z.object({
      accion: z.enum(['enviar_encuesta', 'recordatorio_feedback', 'alerta_burnout', 'dashboard_engagement']),
      destino: z.enum(['Slack', 'Teams', 'Email', 'HRIS']),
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
export type CultureAndWellbeingAgentOutput = z.infer<typeof CultureAndWellbeingAgentOutputSchema>;
