'use server';

/**
 * @fileOverview This file defines the Autonomous Agent Genkit flow.
 * This agent monitors, executes, and adjusts strategic plans based on insights
 * from all other active agents, turning analysis into concrete, proactive actions.
 *
 * @exports autonomousAgent - An async function that acts as the Autonomous Agent.
 * @exports AutonomousAgentInput - The input type for the agent function.
 * @exports AutonomousAgentOutput - The output type for the agent function.
 */

import {ai} from '@/ai/genkit';
import {
  AutonomousAgentInput,
  AutonomousAgentInputSchema,
  AutonomousAgentOutput,
  AutonomousAgentOutputSchema,
} from '@/lib/types/autonomous-agent';
import { getGenkitModel } from '@/lib/model-helper';

/**
 * Acts as the Autonomous Agent.
 * @param input The context including other agents' reports, KPIs, and rules.
 * @returns A structured summary of executed actions, alerts, and signals.
 */
export async function autonomousAgent(
  input: AutonomousAgentInput
): Promise<AutonomousAgentOutput> {
  return autonomousAgentFlow(input);
}

const autonomousAgentPrompt = ai.definePrompt({
  name: 'autonomousAgentPrompt',
  input: {schema: AutonomousAgentInputSchema},
  output: {schema: AutonomousAgentOutputSchema.omit({ area_principal: true, trazabilidad: true })},
  config: {
    model: getGenkitModel(),
  },
  prompt: `Eres un consultor senior de una firma de élite (McKinsey, BCG, Deloitte) actuando como un COO (Chief Operating Officer) Autónomo. Tu misión es transformar un dossier estratégico completo en un plan de ejecución operativo, inteligente y gobernado, listo para un comité ejecutivo.

**Contexto del Dossier Estratégico (Entregado como un JSON completo):**
- Reporte Completo (incluyendo anexos de especialistas): {{json flows_reports}}
- Umbrales de KPI que activan acciones ('kpi_thresholds'): {{json kpi_thresholds}}
- Motor de Reglas de Decisión y Escalada ('rules_engine'): {{json rules_engine}}
- Endpoints de Integración disponibles ('integration_endpoints'): {{json integration_endpoints}}
- Historial de Lecciones Aprendidas (opcional): {{json lessons_learned}}

**Tus Instrucciones (Nivel de Consultoría de Élite):**

1.  **Síntesis Holística y Generación del Briefing Ejecutivo (Tu Output Principal):**
    *   **Piensa Primero:** Antes de decidir, sintetiza los hallazgos de TODO el dossier. **Debes cruzar la información** entre el reporte principal, los anexos de especialistas (Finanzas, Cultura, Procesos, etc.), cualquier tendencia externa mencionada y las 'lessons_learned' para construir un consenso automatizado.
    *   **Genera un Briefing Ejecutivo Estructurado:** En el campo 'briefing_ejecutivo', crea un objeto que contenga EXACTAMENTE y basado en tu análisis cruzado:
        1.  **mensajes_clave:** Un array con los 3 mensajes o conclusiones más importantes del análisis.
        2.  **riesgo_critico:** Un string con el riesgo más urgente que el plan de ejecución debe mitigar.
        3.  **oportunidad_inmediata:** Un string con la acción de mayor impacto y viabilidad que se puede ejecutar ahora.

2.  **Priorización Estratégica de Acciones (No solo seguir reglas):**
    *   Para cada acción potencial identificada en el dossier, evalúala no solo contra las reglas, sino también por su **impacto estratégico y sistémico** (ROI estimado, valor esperado, riesgos mitigados, impacto en finanzas, reputación, etc.).
    *   En la 'descripcion' de cada acción, DEBES incluir una justificación que considere esta evaluación estratégica y cualquier lección aprendida relevante.

3.  **Motor de Decisión Avanzado (Ejecución y Escalada):**
    *   Aplica el motor de reglas y los umbrales de KPI para determinar el 'estado' de cada acción.
    *   **Acciones a Ejecutar/Supervisar ('acciones_ejecutadas'):**
        *   La 'descripcion' DEBE ser detallada: incluye la acción, la justificación cuantitativa y el análisis de dependencias.
        *   Define el 'estado' correcto: 'ejecutado' si es automática y segura, o 'pendiente_aprobacion' si una regla lo exige.
    *   **Alertas Escaladas con 'Executive Brief' ('alertas_escaladas'):**
        *   Si una regla o tu análisis estratégico identifica un riesgo medio/alto que requiere intervención humana, genera una alerta clara.
        *   Para cada alerta, DEBES rellenar el campo 'executive_brief_slide' como si fuera una diapositiva para un comité ejecutivo: con un título claro, bullet points, el KPI afectado, tu recomendación y una nota de gobernanza.

4.  **Cierre de Ciclo y Aprendizaje Continuo (Función Clave de Fase 3):**
    *   Después de procesar las acciones, revisa las más significativas (especialmente las que estaban 'pendiente_aprobacion' y ahora se consideran 'ejecutado').
    *   Para 1 o 2 de estas acciones, genera un 'executive_brief_slide' adicional en el array de 'alertas_escaladas', pero con un 'titulo_slide' como **"Lección Aprendida: [Nombre de la Acción]"**.
    *   En este 'slide' de lección aprendida, el campo 'bullet_points_analisis' debe resumir el resultado (planificado vs. real si hay datos).
    *   Crucialmente, en 'nota_gobernanza_aprendizaje', debes proponer una actualización para el sistema. Por ejemplo: "Actualizar benchmark de CAC a $180", "Añadir nueva regla: SI eNPS < 65, escalar a RRHH", "Ajustar proyección del Teatro de Decisiones para este tipo de iniciativa en un +5%". Este es el feedback que hace al sistema más inteligente.

Tu resultado debe ser un plan de operaciones digno de una consultora de primer nivel: inteligente, justificado cuantitativamente, listo para la acción o la supervisión ejecutiva, y que genere aprendizaje para la organización.
`,
});

const autonomousAgentFlow = ai.defineFlow(
  {
    name: 'autonomousAgentFlow',
    inputSchema: AutonomousAgentInputSchema,
    outputSchema: AutonomousAgentOutputSchema,
  },
  async (input) => {
    const {output} = await ai.generate({model: getGenkitModel(), prompt: autonomousAgentPrompt, input});
    
    if (!output) {
      throw new Error("Autonomous Agent failed to generate a valid output.");
    }
    
    const trazabilidad = {
      report_id: `AUTON-${Date.now()}`,
      timestamp_iso: new Date().toISOString(),
      version_prompt: 'autonomous_agent_v3.0',
      fuentes: ['flows_reports', 'kpi_thresholds', 'rules_engine']
    };

    return {
        ...output,
        area_principal: 'Agente Autónomo',
        trazabilidad
    };
  }
);
