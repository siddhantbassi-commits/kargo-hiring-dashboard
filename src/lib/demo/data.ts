import { redactCv } from "@/lib/pii/redact";
import { computeWeightedTotal } from "@/lib/scoring/weighting";

export const DEMO_CRITERIA = ["Independent Ownership", "Problem Initiative", "Measurable Impact", "Organisational Leverage", "Evidence & Learning"] as const;
export const DEMO_WEIGHTS = { PM: [25, 20, 20, 15, 20], SPM: [30, 15, 20, 20, 15] } as const;
export type DemoRole = keyof typeof DEMO_WEIGHTS;
export interface DemoCandidate {
  id: string; name: string; role: DemoRole; summary: string;
  evidence: string[]; pm: number[]; spm: number[]; brief: string;
}

/** Entirely invented applicants, not copied, anonymized or derived from private CVs. */
export const DEMO_CANDIDATES: DemoCandidate[] = [
  { id: "sample-1", name: "Alex Sample", role: "PM", summary: "Product manager · fictional logistics SaaS experience",
    evidence: ["Owned a shipment-tracking feature from customer interviews through launch.", "Identified repeat support queries and initiated an in-product tracking experiment.", "Reduced tracking-related support requests by 24% in the sample scenario.", "Created a discovery template adopted by two product squads.", "Stopped an underperforming onboarding test after reviewing activation cohorts."],
    pm: [85, 82, 78, 72, 80], spm: [63, 65, 70, 56, 65], brief: "Explore how Alex distinguished personal decisions from the team's work. Ask how the 24% reduction was measured and what else changed during the experiment. Discuss the evidence that led to stopping the onboarding test." },
  { id: "sample-2", name: "Morgan Example", role: "SPM", summary: "Senior product manager · fictional multi-team platform work",
    evidence: ["Led a pricing platform across three squads, resolving ambiguous ownership.", "Proposed consolidating duplicate billing tools after mapping operational costs.", "Cut manual reconciliation time by 35% in the sample scenario.", "Built a product review process adopted across four teams.", "Reversed a rollout after customer evidence contradicted the original hypothesis."],
    pm: [90, 84, 86, 89, 85], spm: [84, 78, 82, 86, 80], brief: "Ask Morgan to reconstruct a consequential decision across the three squads. Examine the measurement behind the 35% reduction in manual work. Probe the failed rollout and how the team decided to reverse it." },
  { id: "sample-3", name: "Jordan Demo", role: "PM", summary: "Product associate · fictional early-career experience",
    evidence: ["Delivered assigned dashboard changes with guidance from a senior PM.", "Suggested a support FAQ improvement but did not own prioritisation.", "Reported engagement growth without a quantified baseline or attribution.", "Maintained team documentation; wider adoption was not established.", "Observed a user test and documented the feedback, with limited decision ownership."],
    pm: [55, 52, 38, 47, 56], spm: [35, 40, 30, 28, 40], brief: "Clarify the scope of Jordan's independent ownership. Ask for a specific example of acting on user evidence. Look for a measurable result and separate participation from responsibility." },
];

export function sampleCv(candidate: DemoCandidate): string {
  return `Name: ${candidate.name}\nEmail: ${candidate.id}@example.test\nPhone: +1 202 555 0100\n${candidate.summary}\n\nEXPERIENCE\n${candidate.evidence.join("\n")}`;
}

export function demoScores(candidate: DemoCandidate) {
  const total = (role: DemoRole) => computeWeightedTotal((role === "PM" ? candidate.pm : candidate.spm).map((rawScore, i) => ({ rawScore, weight: DEMO_WEIGHTS[role][i] })));
  return { PM: total("PM"), SPM: total("SPM") };
}

export function redactedSample(candidate: DemoCandidate) {
  return redactCv(sampleCv(candidate)).sanitizedText;
}

export function sampleEmail(candidate: DemoCandidate) {
  return { subject: "A conversation about product work at Kargo", body: `Hi ${candidate.name.split(" ")[0]},\n\nThank you for sharing your experience. We would like to discuss your product work and the decisions behind it. Would you be available for an initial conversation?\n\nBest,\nThe Kargo team\n\n[Demo draft — delivery is disabled]` };
}
