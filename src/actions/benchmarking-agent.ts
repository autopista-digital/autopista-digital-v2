'use server';

import { benchmarkingAgent as runBenchmarkingAgentFlow } from '@/ai/flows/benchmarking-agent';
import type {
  BenchmarkingAgentInput,
  BenchmarkingAgentOutput,
} from '@/lib/types/benchmarking-agent';

export async function runBenchmarkingAgent(
  input: BenchmarkingAgentInput
): Promise<BenchmarkingAgentOutput> {
  return runBenchmarkingAgentFlow(input);
}
