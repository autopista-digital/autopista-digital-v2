
'use server';

import { analyzeDiagnosisScope as runAnalyzeDiagnosisScopeFlow } from '@/ai/flows/analyze-diagnosis-scope';
import type { InitialDiagnosisScopeInput, PreDiagnosisReport } from '@/lib/types/questionnaire';

export async function analyzeDiagnosisScope(
  input: InitialDiagnosisScopeInput
): Promise<PreDiagnosisReport> {
  // Now calls the (potentially mocked) function from the flow file.
  return runAnalyzeDiagnosisScopeFlow(input);
}
