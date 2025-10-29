
import {z} from 'genkit';

// Input schema for the aiGovernanceAgent flow
export const AIGovernanceAgentInputSchema = z.object({
  flows_reports: z.array(z.string()).describe('Consolidated outputs from all active agents.'),
  compliance_rules: z.array(z.string()).describe('Corporate rules, regulatory standards, and ethical policies to be audited.'),
  kpi_riesgo: z.record(z.string(), z.string()).describe('Critical risk indicators for legal, ethical, and privacy matters.'),
  integration_endpoints: z.array(z.string()).describe('Systems where actions must be audited or validated.'),
});
export type AIGovernanceAgentInput = z.infer<typeof AIGovernanceAgentInputSchema>;

// Output schema for the aiGovernanceAgent flow
export const AIGovernanceAgentOutputSchema = z.object({
  area_principal: z.string().describe("Debe ser 'Gobernanza de IA'"),
  resumen: z.string().describe("Resumen ejecutivo del análisis de gobernanza, enfocado en los hallazgos principales."),
  alertas_compliance: z.array(
    z.object({
      id_alerta: z.string(),
      descripcion: z.string(),
      nivel: z.enum(['baja', 'media', 'alta']),
      acciones_recomendadas: z.array(z.string()),
      responsable_humano: z.string(),
    })
  ),
  validaciones: z.array(
    z.object({
      id_validacion: z.string(),
      agente_afectado: z.string(),
      resultado: z.enum(['aprobado', 'pendiente', 'rechazado']),
      comentarios: z.string(),
      human_in_the_loop: z.boolean(),
    })
  ),
  orchestrator_signals: z.array(
    z.object({
      to_agent: z.enum(['Finanzas', 'Estrategia & OKRs', 'Procesos & Cumplimiento', 'Cultura & Bienestar', 'Predictivo y Simulación', 'Laboratorio de Causalidad', 'Teatro de Decisiones', 'Agente Autónomo', 'Gobernanza de IA']),
      motivo: z.string(),
      prioridad: z.enum(['baja', 'media', 'alta']),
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
export type AIGovernanceAgentOutput = z.infer<typeof AIGovernanceAgentOutputSchema>;


// Input schema for generating a compliance report
export const GenerateComplianceReportInputSchema = z.object({
  reportName: z.string().describe("El nombre del reporte a generar, ej: 'Reporte GDPR'"),
  resumen: z.string(),
  alertas_compliance: AIGovernanceAgentOutputSchema.shape.alertas_compliance,
  validaciones: AIGovernanceAgentOutputSchema.shape.validaciones,
});
export type GenerateComplianceReportInput = z.infer<typeof GenerateComplianceReportInputSchema>;
