import {z} from 'genkit';

// Input schema for the financeAgent flow
export const FinanceAgentInputSchema = z.object({
  reporte_cuestionario: z
    .string()
    .describe(
      'Summary of the questionnaire or a full maturity report (as a JSON string) on the financial status of the organization.'
    ),
  documentos_adjuntos: z.array(z.string()).optional().describe('An optional array of document uploads as data URIs. Expected format: data:<mimetype>;base64,<encoded_data>.'),
});
export type FinanceAgentInput = z.infer<typeof FinanceAgentInputSchema>;

// Output schema for the financeAgent flow
export const FinanceAgentOutputSchema = z.object({
  analyzedArea: z
    .string()
    .describe('The financial area analyzed, typically "Finanzas".'),
  mainProblem: z.string().describe('The main financial problem identified.'),
  affectedSubareas: z
    .array(z.string())
    .describe('List of affected financial sub-areas.'),
  executiveSummary: z
    .string()
    .describe('An executive summary of the key findings.'),
  proposedWorkflow: z
    .array(
      z.object({
        phase: z
          .string()
          .describe(
            'Name of the workflow phase (e.g., Acciones inmediatas (0-3 meses)).'
          ),
        actions: z
          .array(z.string())
          .describe('List of concrete actions for the phase.'),
      })
    )
    .describe('The step-by-step proposed workflow with timelines.'),
  successMetrics: z
    .array(z.string())
    .describe('Key metrics to measure success (KPIs).'),
  linkedAgents: z
    .array(z.string())
    .describe('Other agents on the platform to involve for collaboration.'),
});
export type FinanceAgentOutput = z.infer<typeof FinanceAgentOutputSchema>;
