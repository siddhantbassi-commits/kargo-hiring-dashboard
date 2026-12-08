import { describe, expect, it } from "vitest";
import { DEMO_CANDIDATES, DEMO_WEIGHTS, demoScores, redactedSample, sampleCv } from "./data";
import { assertWeightsSum100 } from "@/lib/scoring/weighting";

describe("fictional public demo data", () => {
  it("uses the documented role weights and real weighted arithmetic", () => {
    assertWeightsSum100([...DEMO_WEIGHTS.PM], "PM");
    assertWeightsSum100([...DEMO_WEIGHTS.SPM], "SPM");
    expect(demoScores(DEMO_CANDIDATES[0]!)).toEqual({ PM: 80.05, SPM: 63.6 });
  });
  it("redacts each invented identity before showing the AI-facing preview", () => {
    for (const candidate of DEMO_CANDIDATES) {
      const raw = sampleCv(candidate);
      const clean = redactedSample(candidate);
      expect(raw).toContain("@example.test");
      expect(clean).not.toContain(candidate.name);
      expect(clean).not.toContain("@example.test");
      expect(clean).not.toContain("202 555 0100");
      expect(clean).toContain("[REDACTED_EMAIL]");
      expect(clean).toContain(candidate.evidence[0]);
    }
  });
});
