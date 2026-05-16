export interface StudentData {
  internshipStatus: string;
  financialStatus: string;
  gpa: number;
}
export function calculateOpportunityRiskScore(data: StudentData): number {
  let score = 0;
  const financialWeights: Record<string, number> = { critical: 40, strained: 25, stable: 10 };
  score += financialWeights[data.financialStatus] || 0;
  const internshipWeights: Record<string, number> = { none: 40, unpaid: 30, underpaid: 20, "part-time": 10 };
  score += internshipWeights[data.internshipStatus] || 0;
  if (data.gpa >= 3.5) score += 20;
  else if (data.gpa >= 2.5) score += 10;
  return Math.min(score, 100);
}