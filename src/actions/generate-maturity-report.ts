
'use server';

import { generateMaturityReport as runGenerateMaturityReportFlow, generateMarkdownReport as runGenerateMarkdownReportFlow } from "@/ai/flows/generate-maturity-report";
import type { GenerateMaturityReportInput, GenerateMaturityReportOutput } from "@/lib/types/questionnaire";

export async function generateMaturityReport(
  input: GenerateMaturityReportInput
): Promise<GenerateMaturityReportOutput> {
  return runGenerateMaturityReportFlow(input);
}

export async function generateMarkdownReport(
  reportData: GenerateMaturityReportOutput
): Promise<string> {
    return runGenerateMarkdownReportFlow(reportData);
}
