
import {z} from 'genkit';

// Input schema for the autonomousAgent flow
export const AutonomousAgentInputSchema = z.object({
  flows_reports: z
    .array(z.string())
    .describe('Consolidated outputs from all active agents, provided as a full JSON string of the maturity report including annexes.'),
  kpi_thresholds: z
    .record(z.string(), z.string())
    .describe('KPI thresholds that trigger automatic actions.'),
  rules_engine: z
    .array(z.string())
    .describe(
      'Pre-established rules for decision-making and human escalation.'
    ),
  integration_endpoints: z
    .array(z.string())
    .describe('APIs or systems where actions can be executed.'),
  lessons_learned: z.array(z.string()).optional().describe('A repository of insights from past actions to inform new decisions.'),
});
export type AutonomousAgentInput = z.infer<typeof AutonomousAgentInputSchema>;

const ExecutiveBriefSlideSchema = z.object({
    titulo_slide: z.string().describe("Título claro para la diapositiva, ej: 'Decisión: Ajuste de Precios' o 'Lección Aprendida: Campaña de Marketing Q2'."),
    bullet_points_analisis: z.array(z.string()).describe("Puntos clave concisos sobre la decisión requerida o el análisis del resultado."),
    kpi_impactado: z.string().describe("El KPI principal que se vio o se vería impactado."),
    recomendacion_accionable: z.string().describe("La recomendación clara y directa del agente para el futuro."),
    nota_gobernanza_aprendizaje: z.string().describe("Una advertencia, nota de gobernanza, o una instrucción de aprendizaje para el sistema. Ej: 'Requiere aprobación de Comité de Riesgos' o 'Actualizar benchmark de CAC a $180'."),
});

const ExecutiveBriefingSchema = z.object({
  mensajes_clave: z.array(z.string()).describe("Una lista de exactamente 3 mensajes clave o conclusiones del análisis."),
  riesgo_critico: z.string().describe("El riesgo más urgente y crítico identificado."),
  oportunidad_inmediata: z.string().describe("La oportunidad de mayor impacto y viabilidad que se puede ejecutar ahora."),
});

// Output schema for the autonomousAgent flow
export const AutonomousAgentOutputSchema = z.object({
  area_principal: z.string().describe("Debe ser 'Agente Autónomo'"),
  briefing_ejecutivo: ExecutiveBriefingSchema,
  acciones_ejecutadas: z.array(
    z.object({
      id_accion: z.string(),
      descripcion: z.string().describe("Detailed description of the action, including quantitative justification and dependency analysis."),
      estado: z.enum(['ejecutado', 'fallido', 'pendiente_aprobacion']),
      impacto_estimado: z.string(),
      areas_afectadas: z.array(z.string()),
      timestamp: z.string(),
    })
  ),
  alertas_escaladas: z.array(
    z.object({
      id_alerta: z.string(),
      descripcion: z.string(),
      responsable_humano: z.string(),
      prioridad: z.enum(['baja', 'media', 'alta']),
      executive_brief_slide: ExecutiveBriefSlideSchema.describe("Un resumen ejecutivo en formato 'slide' para decisiones de riesgo medio/alto o para comunicar lecciones aprendidas."),
    })
  ),
  orchestrator_signals: z.array(
    z.object({
      to_agent: z.enum([
        'Finanzas',
        'Estrategia & OKRs',
        'Procesos & Cumplimiento',
        'Cultura & Bienestar',
        'Predictivo y Simulación',
        'Laboratorio de Causalidad',
        'Teatro de Decisiones',
        'Agente Autónomo',
        'Gobernanza de IA',
      ]),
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
export type AutonomousAgentOutput = z.infer<typeof AutonomousAgentOutputSchema>;
