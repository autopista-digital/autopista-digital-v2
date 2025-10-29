
'use server';

import { conduct5WhysRootCauseAnalysis as runConduct5WhysFlow } from '@/ai/flows/conduct-5-whys-root-cause-analysis';
import type {
    Conduct5WhysRootCauseAnalysisInput,
    Conduct5WhysRootCauseAnalysisOutput,
} from '@/lib/types/questionnaire';


export async function conduct5WhysRootCauseAnalysis(
  input: Conduct5WhysRootCauseAnalysisInput
): Promise<Conduct5WhysRootCauseAnalysisOutput> {
  return runConduct5WhysFlow(input);
}
