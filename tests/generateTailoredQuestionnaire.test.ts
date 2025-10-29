
import { describe, it, expect } from "vitest";
import { GenerateTailoredQuestionnaireInputSchema, GenerateTailoredQuestionnaireOutputSchema } from "@/lib/types/questionnaire";

// Mock de entrada válida
const validInput = {
  organizationName: "Ejemplo Corp",
  organizationType: "Corporación",
  organizationSector: "Tecnología",
  organizationSize: "Grande", 
  area: "Finanzas",
  subArea: "Flujo de Caja",
  mainProblem: "Gestión ineficiente del flujo de caja",
};

// Mock de salida válida
const validOutput = {
  questions: [
    {
      question: "¿La empresa realiza proyecciones mensuales de flujo de caja?",
      options: [
        "Totalmente en desacuerdo",
        "En desacuerdo",
        "Neutral",
        "De acuerdo",
        "Totalmente de acuerdo",
      ],
    },
  ],
};

describe("GenerateTailoredQuestionnaire Schemas", () => {
  it("valida correctamente un input válido", () => {
    const parsed = GenerateTailoredQuestionnaireInputSchema.safeParse(validInput);
    expect(parsed.success).toBe(true);
    if(parsed.success) {
        expect(parsed.data.organizationName).toBe("Ejemplo Corp");
    }
  });

  it("falla con input inválido (ejemplo: size con valor no esperado)", () => {
    const result = GenerateTailoredQuestionnaireInputSchema.safeParse({
        ...validInput,
        organizationSize: "Gigante", // ❌ rompe schema
    });
    expect(result.success).toBe(false);
  });

  it("valida correctamente un output válido", () => {
    const parsed = GenerateTailredQuestionnaireOutputSchema.safeParse(validOutput);
    expect(parsed.success).toBe(true);
    if(parsed.success){
        expect(parsed.data.questions.length).toBe(1);
        expect(parsed.data.questions[0].options).toHaveLength(5);
    }
  });

  it("falla si el output no cumple el schema", () => {
     const result = GenerateTailoredQuestionnaireOutputSchema.safeParse({
        questions: [{ texto: "Pregunta sin campo correcto" }],
    });
    expect(result.success).toBe(false);
  });
});
