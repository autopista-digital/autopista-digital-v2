
import { z } from "zod";

export const ChannelMetricSchema = z.object({
  channel: z.string(), // "google_ads", "organic_search", "email", "linkedin"
  cost: z.number().optional(),
  impressions: z.number().optional(),
  clicks: z.number().optional(),
  conversions: z.number().optional(),
  conversionValue: z.number().optional(),
});
export type ChannelMetric = z.infer<typeof ChannelMetricSchema>;

export const MarketingSnapshotSchema = z.object({
  dateFrom: z.string(),
  dateTo: z.string(),
  channels: z.array(ChannelMetricSchema),
  totalCost: z.number().optional(),
  totalConversions: z.number().optional(),
  cac: z.number().optional(),
  ltv: z.number().optional(),
});
export type MarketingSnapshot = z.infer<typeof MarketingSnapshotSchema>;

export const MarketingAgentInputSchema = z.object({
  orgId: z.string(),
  snapshot: MarketingSnapshotSchema,
  preDiagnosisReport: z.any().optional(),
  availableBudget: z.number().optional(),
  mission: z.string().optional().describe("A specific mission from the orchestrator to focus the analysis."),
  documentos_adjuntos: z.array(z.string()).optional().describe('An optional array of document uploads as data URIs. Expected format: data:<mimetype>;base64,<encoded_data>.'),
});
export type MarketingAgentInput = z.infer<typeof MarketingAgentInputSchema>;

export const MarketingExperimentSchema = z.object({
  id: z.string(),
  title: z.string(),
  hypothesis: z.string(),
  type: z.enum(["landing", "ad_copy", "audience", "email", "pricing", "awareness"]),
  priorityScore: z.number(),
  estimatedImpactPct: z.number().optional().nullable(),
  estimatedCost: z.number().optional(),
  owner: z.string().optional(),
  steps: z.array(z.string()),
  approvalRequired: z.boolean(),
});
export type MarketingExperiment = z.infer<typeof MarketingExperimentSchema>;

export const MarketingAgentOutputSchema = z.object({
  area_principal: z.string().describe("Debe ser 'Marketing & Growth'"),
  summary: z.string(),
  recommendedExperiments: z.array(MarketingExperimentSchema),
  recommendedBudgetAllocation: z.array(z.object({
    channel: z.string(),
    amount: z.number(),
  })).optional(),
});
export type MarketingAgentOutput = z.infer<typeof MarketingAgentOutputSchema>;
