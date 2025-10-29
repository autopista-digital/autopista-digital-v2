
import { z } from "zod";
import { CultureAndWellbeingAgentOutputSchema } from "./culture-agent";
import { ProcessesAndComplianceAgentOutputSchema } from "./process-agent";
import { StrategyAndOkrsAgentOutputSchema } from "./strategy-agent";
import { FinanceAgentOutputSchema } from "./finance-agent";
import { PredictiveSimulationAgentOutputSchema } from "./predictive-simulation-agent";
import { CausalityLabAgentOutputSchema } from "./causality-lab-agent";
import { DecisionTheaterAgentOutputSchema } from "./decision-theater-agent";
import { AutonomousAgentOutputSchema } from "./autonomous-agent";
import { AIGovernanceAgentOutputSchema } from "./ai-governance-agent";
import { MarketingAgentOutputSchema } from "./marketing";
import { MarketIntelligenceAgentOutputSchema } from "./market-intelligence-agent";
import { BenchmarkingAgentOutputSchema } from "./benchmarking-agent";

// -----------------------------
// PRE-ANALYSIS
// -----------------------------
export const InitialDiagnosisScopeInputSchema = z.object({
  organizationName: z.string(),
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  organizationSector: z.string(),
  organizationSize: z.string(),
  area: z.string(),
  subArea: z.string(),
  mainProblem: z.string(),
  pdfUpload: z.string().optional().describe('An optional PDF upload as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'),
});
export type InitialDiagnosisScopeInput = z.infer<typeof InitialDiagnosisScopeInputSchema>;

export const PreDiagnosisReportSchema = z.object({
  synthesizedProblem: z.string().describe("A refined and synthesized summary of the user's stated problem, enriched with context from any provided documents."),
  keyHypotheses: z.array(z.string()).describe("A list of 3-5 primary hypotheses about the root causes of the problem."),
  kpisToInvestigate: z.array(z.string()).describe("A list of key performance indicators (KPIs) that are relevant to diagnosing the problem."),
  deepDiveAreas: z.array(z.string()).describe("Specific topics or processes that the questionnaire should focus on to validate the hypotheses."),
  organizationName: z.string(),
  organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
  organizationSector: z.string(),
  organizationSize: z.string(),
  area: z.string(),
  subArea: z.string(),
  mainProblem: z.string(),
});
export type PreDiagnosisReport = z.infer<typeof PreDiagnosisReportSchema>;

// -----------------------------
// TAILORED QUESTIONNAIRE
// -----------------------------
export const GenerateTailoredQuestionnaireInputSchema = z.object({
    mainProblem: z.string(),
    organizationName: z.string(),
    organizationType: z.enum(['Startup', 'PyME', 'Corporación', 'ONG']),
    organizationSector: z.string(),
    organizationSize: z.string(),
    keyHypotheses: z.array(z.string()),
    deepDiveAreas: z.array(z.string()),
    // These fields might not be used by the prompt but are part of the object.
    // Making them optional to avoid validation errors if they are not passed,
    // although they come from PreDiagnosisReport where they are required.
    area: z.string().optional(),
    subArea: z.string().optional(),
});
export type GenerateTailoredQuestionnaireInput = z.infer<typeof GenerateTailoredQuestionnaireInputSchema>;


export const QuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()),
});
export const GenerateTailoredQuestionnaireOutputSchema = z.object({
  questions: z.array(QuestionSchema).length(15, "El cuestionario debe tener exactamente 15 preguntas."),
});
export type GenerateTailoredQuestionnaireOutput = z.infer<typeof GenerateTailoredQuestionnaireOutputSchema>;


// -----------------------------
// 5 WHYS ROOT CAUSE ANALYSIS
// -----------------------------
export const Conduct5WhysRootCauseAnalysisInputSchema = z.object({
  problemStatement: z.string().describe('The initial problem statement to analyze.'),
  questionnaireResponses: z.record(z.string()).optional().describe('The JSON object of questionnaire responses. Only required for the first "Why".'),
  currentWhy: z.number().min(1).max(6).describe('The current "Why" iteration (1-5 to ask, 6 to conclude).'),
  previousAnalysis: z.array(z.object({ question: z.string(), answer: z.string() })).describe('The history of questions and answers in the analysis.'),
  selectedAnswer: z.string().optional().describe('The user\'s selected answer from the previous step.'),
});
export type Conduct5WhysRootCauseAnalysisInput = z.infer<typeof Conduct5WhysRootCauseAnalysisInputSchema>;

export const Conduct5WhysRootCauseAnalysisOutputSchema = z.object({
  question: z.string().describe('The next question to ask the user, or an empty string if complete.'),
  options: z.array(z.string()).optional().describe('A list of 4-5 multiple-choice options for the user to select from. Only present if the analysis is not complete.'),
  isComplete: z.boolean().describe('Whether the 5 Whys analysis is complete.'),
  rootCause: z.string().optional().describe('The identified root cause of the problem.'),
});
export type Conduct5WhysRootCauseAnalysisOutput = z.infer<typeof Conduct5WhysRootCauseAnalysisOutputSchema>;


// -----------------------------
// WORKFLOW PROPOSAL
// -----------------------------
export const ProposeWorkflowInputSchema = z.object({
  maturityReport: z.string().describe('A JSON string of the full maturity report.'),
  availableAgents: z.array(z.string()).describe('A list of available virtual consultant agents.'),
});
export type ProposeWorkflowInput = z.infer<typeof ProposeWorkflowInputSchema>;

export const ProposeWorkflowOutputSchema = z.object({
  workflow: z.array(
    z.object({
      agent: z.string().describe('The name of the recommended agent for this step.'),
      justification: z.string().describe('The justification for why this agent is recommended at this stage.'),
      step: z.number().describe('The step number in the workflow.'),
    })
  ).describe('The proposed sequence of agents to form a workflow.'),
});
export type ProposeWorkflowOutput = z.infer<typeof ProposeWorkflowOutputSchema>;


// -----------------------------
// MATURITY REPORT & SUB-REPORTS
// -----------------------------
const ReportCoverSchema = z.object({
  organizationName: z.string(),
  sector: z.string(),
  organizationType: z.string(),
  organizationSize: z.string(),
  reportDate: z.string(),
  generatedBy: z.string(),
  version: z.string(),
});

const GeneralMaturityLevelSchema = z.object({
  clasificacion: z.string(),
  explicacion: z.string(),
});

const ExecutiveSummarySchema = z.object({
  hallazgos: z.string(),
  fortalezas: z.string(),
  debilidades: z.string(),
  causaRaiz: z.string(),
  impactoEstrategico: z.string(),
});

const SwotAnalysisSchema = z.object({
  fortalezas: z.array(z.string()),
  debilidades: z.array(z.string()),
  oportunidades: z.array(z.string()),
  amenazas: z.array(z.string()),
});

const MaturityRadarSchema = z.object({
  jsonData: z.array(
    z.object({
      subject: z.string(),
      score: z.number(),
    })
  ),
  descripcion: z.string(),
});

export const ActionPlanItemSchema = z.object({
  accion: z.string(),
  impactoEsperado: z.string(),
  viabilidad: z.string(),
  roiEstimado: z.string(),
  conexionCausaRaiz: z.string(),
});
export type ActionPlanItem = z.infer<typeof ActionPlanItemSchema>;


export const ImplementationRiskSchema = z.object({
    riesgo: z.string().describe('A potential risk or challenge in implementing the action plan.'),
    mitigacion: z.string().describe('A suggested high-level mitigation strategy for the risk.'),
});

const AgentConnectionSchema = z.object({
  agentesDisponibles: z.array(z.string()),
  proposito: z.string(),
});

const AppendicesSchema = z.object({
  notasTecnicas: z.string(),
});

// -----------------------------
// STRATEGIC ORCHESTRATOR
// -----------------------------
export const MasterActionPlanItemSchema = z.object({
    accion: z.string().describe('A high-level strategic action or "mission".'),
    agente_sugerido: z.string().describe('The single most appropriate agent to handle this mission.'),
    justificacion: z.string().describe('A brief reason why this agent was suggested for this mission.'),
});
export type MasterActionPlanItem = z.infer<typeof MasterActionPlanItemSchema>;

export const StrategicOrchestratorOutputSchema = z.object({
    area_principal: z.string(),
    resumen_orquestacion: z.string().describe('High-level summary of the orchestration process and findings.'),
    plan_accion_maestro: z.array(MasterActionPlanItemSchema).describe('A unified, strategic master action plan with agent suggestions for each mission.'),
    simulacion_impacto: z.object({
        resumen_simulacion: z.string(),
        kpi_impactados: z.array(z.object({
            kpi: z.string(),
            impacto_proyectado: z.string(),
        })),
    }).describe('Simulation of the combined impact of the master action plan.'),
    trazabilidad: z.object({
        report_id: z.string(),
        timestamp_iso: z.string(),
        version_prompt: z.string(),
        fuentes: z.array(z.string()),
    }),
});
export type StrategicOrchestratorOutput = z.infer<typeof StrategicOrchestratorOutputSchema>;

export const AnexoSchema = z.union([
  CultureAndWellbeingAgentOutputSchema.optional(),
  ProcessesAndComplianceAgentOutputSchema.optional(),
  StrategyAndOkrsAgentOutputSchema.optional(),
  FinanceAgentOutputSchema.optional(),
  PredictiveSimulationAgentOutputSchema.optional(),
  StrategicOrchestratorOutputSchema.optional(),
  CausalityLabAgentOutputSchema.optional(),
  DecisionTheaterAgentOutputSchema.optional(),
  AutonomousAgentOutputSchema.optional(),
  AIGovernanceAgentOutputSchema.optional(),
  MarketingAgentOutputSchema.optional(),
  MarketIntelligenceAgentOutputSchema.optional(),
  BenchmarkingAgentOutputSchema.optional(),
]);
export type Anexo = z.infer<typeof AnexoSchema>;

export const ReportSchema = z.object({
    portada: ReportCoverSchema,
    nivelMadurezGeneral: GeneralMaturityLevelSchema,
    resumenEjecutivo: ExecutiveSummarySchema,
    analisisSWOT: SwotAnalysisSchema,
    radarMadurez: MaturityRadarSchema,
    planAccionPriorizado: z.array(ActionPlanItemSchema),
    riesgosImplementacion: z.array(ImplementationRiskSchema),
    conexionAgentes: AgentConnectionSchema,
    apendices: AppendicesSchema,
    anexos: z.array(AnexoSchema),
});

export const StrategicOrchestratorInputSchema = z.object({
    fullMaturityReport: ReportSchema,
});
export type StrategicOrchestratorInput = z.infer<typeof StrategicOrchestratorInputSchema>;


export const GenerateMaturityReportInputSchema = z.object({
  questionnaireResponses: z.record(z.string()).describe('A JSON object of the responses to the tailored questionnaire.'),
  organizationContext: z.object({
    organizationName: z.string(),
    organizationType: z.string(),
    organizationSector: z.string(),
    organizationSize: z.string(),
  }).describe('An object containing key organizational characteristics.'),
  fiveWhysAnalysis: z.object({
     conversation: z.array(z.object({ question: z.string(), answer: z.string(), by: z.enum(['ai', 'user']) })),
     isComplete: z.boolean(),
     rootCause: z.string(),
  }).describe('The structured result of the 5 Whys root cause analysis.'),
  pdfUpload: z.string().optional().describe('An optional PDF upload as a data URI.'),
});
export type GenerateMaturityReportInput = z.infer<typeof GenerateMaturityReportInputSchema>;

export const GenerateMaturityReportOutputSchema = z.object({
  report: ReportSchema,
});
export type GenerateMaturityReportOutput = z.infer<typeof GenerateMaturityReportOutputSchema>;

export type CultureAndWellbeingAgentOutput = z.infer<typeof CultureAndWellbeingAgentOutputSchema>;
export type ProcessesAndComplianceAgentOutput = z.infer<typeof ProcessesAndComplianceAgentOutputSchema>;
export type StrategyAndOkrsAgentOutput = z.infer<typeof StrategyAndOkrsAgentOutputSchema>;
export type FinanceAgentOutput = z.infer<typeof FinanceAgentOutputSchema>;
export type PredictiveSimulationAgentOutput = z.infer<typeof PredictiveSimulationAgentOutputSchema>;
export type CausalityLabAgentOutput = z.infer<typeof CausalityLabAgentOutputSchema>;
export type DecisionTheaterAgentOutput = z.infer<typeof DecisionTheaterAgentOutputSchema>;
export type AutonomousAgentOutput = z.infer<typeof AutonomousAgentOutputSchema>;
export type AIGovernanceAgentOutput = z.infer<typeof AIGovernanceAgentOutputSchema>;
export type MarketingAgentOutput = z.infer<typeof MarketingAgentOutputSchema>;
export type MarketIntelligenceAgentOutput = z.infer<typeof MarketIntelligenceAgentOutputSchema>;
export type BenchmarkingAgentOutput = z.infer<typeof BenchmarkingAgentOutputSchema>;
