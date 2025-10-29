
import {z} from 'genkit';

// Input schema for the processesAndComplianceAgent flow
export const ProcessesAndComplianceAgentInputSchema = z.object({
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  sector: z.string().optional(),
  size: z.string().optional(),
  reporte_cuestionario: z.string().describe('Summary of questionnaire responses + relevant attachments.'),
  documentos_adjuntos: z.array(z.string()).optional().describe('An optional array of document uploads as data URIs. Expected format: data:<mimetype>;base64,<encoded_data>.'),
  sistemas_en_uso: z.array(z.string()).optional().describe('ERP/CRM/HRIS, office suite, ticketing systems in use.'),
  indicadores_disponibles: z.array(z.string()).optional().describe('Existing available metrics.'),
  riesgos_previos: z.array(z.string()).optional().describe('Pre-existing risks and/or audits.'),
});
export type ProcessesAndComplianceAgentInput = z.infer<typeof ProcessesAndComplianceAgentInputSchema>;

// Output schema for the processesAndComplianceAgent flow
export const ProcessesAndComplianceAgentOutputSchema = z.object({
  area_principal: z.string().describe("El área principal de análisis, que debe ser 'Procesos & Cumplimiento'."),
  areas_relacionadas: z.array(z.string()),
  resumen_ejecutivo: z.string(),
  madurez_procesos: z.object({
    nivel: z.enum(['incipiente', 'intermedio', 'avanzado']),
    justificacion: z.string(),
  }),
  hallazgos: z.array(
    z.object({
      id: z.string(),
      categoria: z.enum(['Eficiencia', 'Riesgo Operativo', 'Cumplimiento', 'Madurez']),
      descripcion: z.string(),
      evidencia: z.string(),
      riesgo: z.enum(['bajo', 'medio', 'alto']),
      impacto_estimado: z.enum(['costo', 'tiempo', 'calidad', 'riesgo legal']),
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
  controles_y_cumplimiento: z.array(
    z.object({
      framework: z.string(),
      control_requerido: z.string(),
      brecha_detectada: z.string(),
      accion_correctiva: z.string(),
      evidencia_sugerida: z.string(),
    })
  ),
  kpi_y_sla: z.object({
    kpi: z.array(z.string()),
    sla_sugeridos: z.array(
      z.object({
        proceso: z.string(),
        objetivo: z.string(),
        frecuencia_medicion: z.enum(['semanal', 'mensual']),
      })
    ),
  }),
  herramientas_y_metodologias: z.object({
    diagramas: z.array(z.string()),
    metodos: z.array(z.string()),
    plataformas: z.array(z.string()),
  }),
  acciones_automatizables: z.array(
    z.object({
      accion: z.enum(['crear_ticket', 'enviar_alerta', 'generar_checklist', 'programar_auditoria']),
      destino: z.enum(['Jira', 'Trello', 'Slack', 'Email']),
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
export type ProcessesAndComplianceAgentOutput = z.infer<typeof ProcessesAndComplianceAgentOutputSchema>;
