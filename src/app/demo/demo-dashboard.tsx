"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { LogoMark } from "@/components/logo-mark";
import { RecommendationBadge } from "@/components/recommendation-badge";
import { ScoreRing } from "@/components/score-ring";
import { ScoreBar } from "@/components/score-bar";
import { getRecommendation } from "@/lib/scoring/recommendation";
import { DEMO_CANDIDATES, DEMO_CRITERIA, DEMO_WEIGHTS, demoScores, redactedSample, sampleCv, sampleEmail, type DemoCandidate, type DemoRole } from "@/lib/demo/data";

const button = "rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-2 disabled:opacity-50";
const panel = "rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-sm)]";
type View = "Candidates" | "Sample CV" | "Rubric";

export function DemoDashboard() {
  const [view, setView] = useState<View>("Candidates");
  const [selected, setSelected] = useState(DEMO_CANDIDATES[0].id);
  const [role, setRole] = useState<DemoRole | "all">("all");
  const [search, setSearch] = useState("");
  const [threshold, setThreshold] = useState(70);
  const [processed, setProcessed] = useState<string[]>([DEMO_CANDIDATES[0].id, DEMO_CANDIDATES[1].id]);
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body: string }>>({});
  const [notice, setNotice] = useState("");
  const candidate = DEMO_CANDIDATES.find((c) => c.id === selected) ?? DEMO_CANDIDATES[0];
  const scores = demoScores(candidate);
  const isProcessed = processed.includes(candidate.id);
  const draft = drafts[candidate.id] ?? sampleEmail(candidate);
  const visible = DEMO_CANDIDATES.filter((c) => processed.includes(c.id) && (role === "all" || c.role === role) && c.name.toLowerCase().includes(search.toLowerCase())).sort((a, b) => demoScores(b)[b.role] - demoScores(a)[a.role]);

  function reset() {
    setView("Candidates"); setSelected(DEMO_CANDIDATES[0].id); setRole("all"); setSearch(""); setThreshold(70); setProcessed([DEMO_CANDIDATES[0].id, DEMO_CANDIDATES[1].id]); setDrafts({}); setNotice("Demo reset. Sample candidates and drafts restored.");
  }
  function updateDraft(field: "subject" | "body", value: string) {
    setDrafts((all) => ({ ...all, [candidate.id]: { ...draft, [field]: value } }));
  }

  return <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
    <header className="mb-5 flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><LogoMark className="h-9 w-9" /><b className="text-lg">Kargo Hiring</b><span className="rounded-full bg-info-bg px-2 py-1 text-xs font-semibold text-info">Public demo</span></div><div className="flex items-center gap-4"><button className={button} onClick={reset}>Reset demo</button><Link prefetch={false} href="/login" className="text-sm underline">Staff sign-in</Link></div></header>
    <div className="mb-6 rounded-xl border border-info-border bg-info-bg p-4 text-sm text-info"><b>Fictional applicants only.</b> Changes stay in this tab and reset on refresh. Real CVs, private records, AI services and email delivery are never accessed by this demo.</div>
    <section className="rounded-2xl p-6 text-white sm:p-8" style={{ background: "var(--gradient-hero)" }}><p className="text-xs font-semibold uppercase tracking-widest text-white/75">A human stays in the hiring loop</p><h1 className="mt-2 text-3xl font-semibold">Explore the candidate review desk.</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-white/85">Compare two role rubrics, inspect the evidence and edit an interview email. Sample criterion scores and briefs are prewritten; weighted totals, recommendations and contact redaction use the app’s real code. This demo does not evaluate real applicants.</p></section>
    <nav aria-label="Demo sections" className="mt-6 flex flex-wrap gap-2">{(["Candidates", "Sample CV", "Rubric"] as const).map((v) => <button key={v} className={`${button} ${view === v ? "border-accent-2 text-accent-2" : ""}`} aria-current={view === v ? "page" : undefined} onClick={() => setView(v)}>{v}</button>)}</nav>
    <p className="my-3 min-h-6 text-sm text-info" role="status">{notice}</p>
    {view === "Candidates" && <>
      <div className={`${panel} mb-5 flex flex-wrap items-end gap-4`}><label className="grid gap-1 text-sm">Search sample candidates<input className="rounded-md border border-border p-2" type="search" value={search} onChange={(e) => setSearch(e.target.value)} /></label><label className="grid gap-1 text-sm">Applied role<select className="rounded-md border border-border p-2" value={role} onChange={(e) => setRole(e.target.value as DemoRole | "all")}><option value="all">All roles</option><option value="PM">Product Manager</option><option value="SPM">Senior Product Manager</option></select></label><button className={button} onClick={() => setView("Sample CV")}>Add a sample candidate</button></div>
      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]"><section className={panel} aria-label="Sample candidate list"><h2 className="mb-4 text-lg font-semibold">Candidates · {visible.length}</h2>{visible.map((c) => <button key={c.id} onClick={() => { setSelected(c.id); setNotice(""); }} aria-pressed={candidate.id === c.id} className={`mb-3 flex w-full items-center gap-3 rounded-xl border p-3 text-left ${candidate.id === c.id ? "border-accent-2 bg-info-bg" : "border-border"}`}><Avatar name={c.name} size={34} /><span className="min-w-0 flex-1"><b className="block text-sm">{c.name}</b><span className="text-xs text-muted">{c.role} · {demoScores(c)[c.role]} / 100</span></span></button>)}{visible.length === 0 && <p className="text-sm text-muted">No samples match. Clear the filters or process another sample CV.</p>}</section><section className={`${panel} min-w-0`} aria-label="Sample candidate detail"><div className="flex items-start justify-between gap-4"><div><h2 className="text-xl font-semibold">{candidate.name}</h2><p className="mt-1 text-sm text-muted">{candidate.summary}</p><p className="mt-3 text-sm">Applied role: {candidate.role}</p></div><ScoreRing score={scores[candidate.role]} /></div>{isProcessed ? <>
        <div className="my-4"><RecommendationBadge recommendation={getRecommendation(scores[candidate.role], threshold)} /></div><p className="text-xs text-muted">Sample recommendation at a {threshold}/100 threshold. A human makes the decision.</p>
        <div className="mt-5 grid grid-cols-2 gap-3"><div><b className="text-sm">PM score</b><ScoreBar score={scores.PM} /></div><div><b className="text-sm">SPM score</b><ScoreBar score={scores.SPM} /></div></div>
        <h3 className="mb-2 mt-6 font-semibold">Evidence behind the scores</h3><div className="overflow-x-auto"><table className="w-full min-w-[540px] text-left text-sm"><thead><tr className="border-b border-border"><th className="py-2">Criterion</th><th>PM</th><th>SPM</th><th>Fictional CV evidence</th></tr></thead><tbody>{DEMO_CRITERIA.map((name, i) => <tr key={name} className="border-b border-border"><th scope="row" className="py-3 pr-3 font-medium">{name}</th><td className="pr-3">{candidate.pm[i]}</td><td className="pr-3">{candidate.spm[i]}</td><td className="py-3 text-muted">{candidate.evidence[i]}</td></tr>)}</tbody></table></div>
        <h3 className="mb-2 mt-6 font-semibold">Sample interview brief</h3><p className="text-sm leading-6 text-muted">{candidate.brief}</p><EmailEditor candidate={candidate} draft={draft} update={updateDraft} save={() => setNotice("Demo draft saved in this tab only.")} simulate={() => setNotice("Send simulated. No email was sent and no recipient was contacted.")} />
      </> : <p className="mt-5">Process this fictional CV in the Sample CV section first.</p>}</section></div>
    </>}
    {view === "Sample CV" && <section className={panel}><h2 className="text-xl font-semibold">Try the sample CV pipeline</h2><p className="mt-2 text-sm text-muted">Choose an invented applicant. Contact information is redacted locally; sample scores and drafts are then revealed. Personal CV uploads and live AI scoring are available only in the private workspace.</p><label className="my-5 grid max-w-md gap-2 text-sm">Sample applicant<select className="rounded-md border border-border p-2" value={candidate.id} onChange={(e) => { setSelected(e.target.value); setNotice(""); }}>{DEMO_CANDIDATES.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.role}</option>)}</select></label><div className="grid gap-4 md:grid-cols-2"><div><h3 className="mb-2 font-semibold">Original fictional CV</h3><pre className="whitespace-pre-wrap break-words rounded-xl bg-background p-4 text-xs leading-6">{sampleCv(candidate)}</pre></div><div><h3 className="mb-2 font-semibold">After the real redaction step</h3><pre className="whitespace-pre-wrap break-words rounded-xl bg-background p-4 text-xs leading-6">{redactedSample(candidate)}</pre></div></div><button className={`${button} mt-5`} onClick={() => { setProcessed((ids) => ids.includes(candidate.id) ? ids : [...ids, candidate.id]); setRole("all"); setSearch(""); setView("Candidates"); setNotice("Sample pipeline complete: contact redaction → preset criterion scores → computed totals → sample brief and draft. No data was uploaded."); }}>Run sample pipeline</button></section>}
    {view === "Rubric" && <section className={panel}><h2 className="text-xl font-semibold">Same criteria, different role weights</h2><p className="my-3 text-sm text-muted">These are the app’s documented default weights, not private settings. Each role totals 100%. Sample criterion scores are fixed; changing the demo shortlist threshold updates recommendations.</p><label className="my-5 grid max-w-md gap-2 text-sm">Demo shortlist threshold: {threshold}<input type="range" min="50" max="95" step="1" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} /></label><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-border"><th className="py-3">Criterion</th><th>PM weight</th><th>SPM weight</th></tr></thead><tbody>{DEMO_CRITERIA.map((c, i) => <tr key={c} className="border-b border-border"><th className="py-3 font-medium">{c}</th><td>{DEMO_WEIGHTS.PM[i]}%</td><td>{DEMO_WEIGHTS.SPM[i]}%</td></tr>)}</tbody></table></div></section>}
    <footer className="mt-8 text-xs leading-6 text-muted">All people, employers, contact details and results shown here are invented. No records are saved to a server. <Link className="underline" href="https://github.com/siddhantbassi-commits">Back to portfolio</Link></footer>
  </div>;
}

function EmailEditor({ candidate, draft, update, save, simulate }: { candidate: DemoCandidate; draft: { subject: string; body: string }; update: (field: "subject" | "body", value: string) => void; save: () => void; simulate: () => void }) {
  return <section className="mt-6 border-t border-border pt-5"><h3 className="font-semibold">Review the sample email</h3><p className="mt-1 text-xs text-muted">Fictional recipient: {candidate.id}@example.test · Delivery disabled</p><label className="mt-4 grid gap-2 text-sm">Subject<input className="rounded-lg border border-border p-2" maxLength={200} value={draft.subject} onChange={(e) => update("subject", e.target.value)} /></label><label className="mt-4 grid gap-2 text-sm">Email draft<textarea rows={8} className="w-full rounded-lg border border-border p-3 text-sm" maxLength={5000} value={draft.body} onChange={(e) => update("body", e.target.value)} /></label><div className="mt-3 flex flex-wrap gap-2"><button className={button} onClick={save}>Save demo draft</button><button className={button} onClick={simulate}>Simulate send</button></div></section>;
}
