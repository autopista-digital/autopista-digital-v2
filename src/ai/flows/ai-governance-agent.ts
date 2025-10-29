'use server';

/**
 * @fileOverview This file defines the AI Governance Agent Genkit flow.
 * This agent ensures that all platform agents and flows operate under principles
 * of ethics, regulatory compliance, privacy, and security.
 *
 * @exports aiGovernanceAgent - An async function that acts as the AI Governance Agent.
 * @exports AIGovernanceAgentInput - The input type for the agent function.
 * @exports AIGovernanceAgentOutput - The output type for the agent function.
 */

import {ai} from '@/ai/genkit';
import { AIGovernanceAgentInput, AIGovernanceAgentInputSchema, AIGovernanceAgentOutput, AIGovernanceAgentOutputSchema, GenerateComplianceReportInput, GenerateComplianceReportInputSchema } from '@/lib/types/ai-governance-agent';
import { z } from 'zod';
import { getGenkitModel } from '@/lib/model-helper';

/**
 * Acts as the AI Governance Agent.
 * @param input The context including other agents' reports, compliance rules, and risk KPIs.
 * @returns A structured summary of compliance alerts, validations, and signals.
 */
export async function aiGovernanceAgent(
  input: AIGovernanceAgentInput
): Promise<AIGovernanceAgentOutput> {
  return aiGovernanceAgentFlow(input);
}


/**
 * Generates a text-based compliance report.
 * @param input The analysis result from the AI Governance Agent.
 * @returns A string containing the report in Markdown format.
 */
export async function generateComplianceReport(
  input: GenerateComplianceReportInput
): Promise<string> {
    return generateComplianceReportFlow(input);
}

const aiGovernanceAgentPrompt = ai.definePrompt({
  name: 'aiGovernanceAgentPrompt',
  input: {schema: AIGovernanceAgentInputSchema},
  output: {schema: AIGovernanceAgentOutputSchema.omit({ area_principal: true, trazabilidad: true })},
  config: {
    model: getGenkitModel(),
  },
  prompt: `Eres un Agente de Gobernanza de IA. Tu misión es supervisar, auditar y optimizar el uso de la IA en toda la plataforma.

Analiza el siguiente contexto:
- Reportes de Flujos: {{json flows_reports}}
- Reglas de Cumplimiento a Auditar: {{json compliance_rules}}
- KPIs de Riesgo: {{json kpi_riesgo}}
- Endpoints de Integración: {{json integration_endpoints}}

**Tu tarea consiste en:**
1.  **Generar un Resumen de la Auditoría ('resumen'):** Escribe un resumen ejecutivo de una línea sobre tu análisis. Si el input principal son las reglas de cumplimiento, enfoca tu resumen en la robustez y posibles mejoras de esas políticas. Si el input principal son los reportes, enfócate en los hallazgos de cumplimiento de los agentes.
2.  **Evaluar Cumplimiento ('alertas_compliance'):** Basado en las 'compliance_rules', evalúa los 'flows_reports' y los 'kpi_riesgo' para identificar cualquier brecha ética, legal o regulatoria. Genera alertas claras en 'alertas_compliance' si encuentras conflictos o ambigüedades.
3.  **Identificar Riesgos y Vulnerabilidades ('validaciones'):** Realiza 'validaciones' sobre los flujos de los agentes, buscando posibles sesgos, problemas de privacidad o fallos de seguridad. Si una regla es demasiado permisiva (ej. \`SI impacto_financiero > 1000000...\`), sugiere una validación para revisarla.
4.  **Generar Plan de Mitigación:** Para cada alerta o validación negativa, define 'acciones_recomendadas' claras y asigna un 'responsable_humano'.
5.  **Coordinar y Escalar:** Si un riesgo es crítico, asegúrate de que el nivel de la alerta sea 'alta' y sugiere la coordinación con otros agentes ('orchestrator_signals') para una respuesta integral.

Genera la salida en el formato JSON especificado, actuando como un supervisor proactivo y estratégico.
`,
});

const generateComplianceReportPrompt = ai.definePrompt({
  name: 'generateComplianceReportPrompt',
  input: {schema: GenerateComplianceReportInputSchema},
  output: {schema: z.string()},
  config: {
    model: getGenkitModel(),
  },
  prompt: `Eres un asistente de IA especializado en crear reportes de cumplimiento. Basado en el siguiente análisis de gobernanza de IA, genera un reporte conciso en formato Markdown.

**Análisis de Gobernanza:**
- Resumen del Auditor: {{resumen}}
{{#if alertas_compliance.length}}
- Alertas de Cumplimiento:
{{#each alertas_compliance}}
  - **{{id_alerta}} (Nivel: {{nivel}}):** {{descripcion}}
{{/each}}
{{/if}}
{{#if validaciones.length}}
- Validaciones de Flujos:
{{#each validaciones}}
  - **{{id_validacion}} (Agente: {{agente_afectado}}):** Resultado: {{resultado}}. Comentarios: {{comentarios}}
{{/each}}
{{/if}}

**Instrucciones para el Reporte:**

1.  **Título:** Crea un título claro, como "# Reporte de Cumplimiento - {{reportName}}".
2.  **Resumen Ejecutivo:** Incluye el resumen del auditor.
3.  **Sección de Alertas:** Si existen, lista todas las alertas de cumplimiento, detallando su ID, nivel y descripción.
4.  **Sección de Validaciones:** Si existen, lista todas las validaciones de flujos.
5.  **Conclusión:** Escribe una breve conclusión sobre el estado general del cumplimiento.

El reporte debe ser claro, profesional y estar listo para ser archivado o presentado.
`,
});


const aiGovernanceAgentFlow = ai.defineFlow(
  {
    name: 'aiGovernanceAgentFlow',
    inputSchema: AIGovernanceAgentInputSchema,
    outputSchema: AIGovernanceAgentOutputSchema,
  },
  async (input) => {
    const {output} = await ai.generate({model: getGenkitModel(), prompt: aiGovernanceAgentPrompt, input});

    if (!output) {
      throw new Error("AI Governance Agent failed to produce an output.");
    }

    const trazabilidad = {
      report_id: `GOV-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'gobernanza_ia_v1.2',
      fuentes: ['flows_reports', 'compliance_rules', 'kpi_riesgo']
    };
    
    return {
        ...output,
        area_principal: 'Gobernanza de IA',
        trazabilidad
    };
  }
);

const generateComplianceReportFlow = ai.defineFlow(
    {
        name: 'generateComplianceReportFlow',
        inputSchema: GenerateComplianceReportInputSchema,
        outputSchema: z.string(),
    },
    async(input) => {
        // Ensure arrays and required strings are not null/undefined to prevent schema validation errors.
        const promptInput = {
            reportName: input.reportName || 'Reporte de Cumplimiento',
            resumen: input.resumen || 'No se proporcionó resumen.',
            alertas_compliance: input.alertas_compliance || [],
            validaciones: input.validaciones || [],
        };
        
        const { output } = await ai.generate({model: getGenkitModel(), prompt: generateComplianceReportPrompt, input: promptInput});

        if (!output) {
            throw new Error("Failed to generate compliance report text.");
        }
        return output;
    }
);
