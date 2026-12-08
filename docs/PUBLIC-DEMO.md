# Public reviewer demo

Open `/demo` without an account. The sign-in page links to it.

All applicants, contact details, evidence and scores are invented fixtures in `src/lib/demo/data.ts`, never anonymized production CVs. The demo reuses contact redaction, weighted-score arithmetic, recommendation logic and score components. Sample criterion scores, interview briefs and email text are prewritten and clearly labeled; this is not live AI evaluation.

Reviewers can inspect candidate evidence, compare PM/SPM scores, run the sample CV pipeline, filter applicants, change a local shortlist threshold, edit a draft and simulate sending. Nothing is sent. All changes live in React state in that tab; reset or refresh restores the fixtures. Real CV uploads, database access, AI calls and mail delivery are absent from the demo dependency graph.

Only the exact `/demo` pathname is exempt from the existing auth callback. No guest account, auth token, database grant or bypass flag is created. Candidate pages, uploads, settings, rubric changes and server actions retain their existing session checks. The demo works even for a signed-in reviewer with the same fictional fixtures.

No database migration or production data change is needed. Tests cover redaction, arithmetic, path isolation, dependency boundaries and a full local sample-to-email interaction with network access trapped. The live demo must return 200 anonymously while real candidate and settings routes redirect to sign-in.
