import clsx from "clsx";
import { Check, CheckCircle2, CircleAlert, Clock, Copy, Play, ShieldCheck, Sparkles, XCircle } from "../components/icons";
import { useEffect, useMemo, useState } from "react";
import { Highlighter, Legend, type Mark } from "../components/Highlighter";
import { Alert, Badge, Button, Card, EntityChip, OutcomeBadge, PageHeader, ScoreBar, Tabs } from "../components/ui";
import { api } from "../lib/api";
import { categoryOf, prettyType } from "../lib/entities";
import { SAMPLES } from "../lib/samples";
import type { Finding, Policy, Verification } from "../lib/types";

interface Result {
  findings: Finding[];
  output: string;
  replacements: { finding_id: string; entity_type: string; action: string; out_start: number; out_end: number; replacement: string }[];
  versions: { number: number; outcome: string; actions: unknown[] }[];
  verification: Verification;
  layers: string[];
  stats: { detect_ms: number; protect_verify_ms: number; auto: number; review: number; suggest: number };
}

// Use shared clinical sample presets from ../lib/samples.

export default function Playground() {
  const [text, setText] = useState("");
  const [policy, setPolicy] = useState("research");
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"detected" | "protected">("detected");
  const [active, setActive] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyOutput = async () => {
    if (!res?.output) return;
    try {
      await navigator.clipboard.writeText(res.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard permission denied */
    }
  };

  useEffect(() => {
    api.get<Policy[]>("/api/policies").then(setPolicies).catch(() => undefined);
  }, []);

  const run = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    setRes(null);
    setActive(null);
    try {
      setRes(await api.post<Result>("/api/analyze", { text, policy }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setBusy(false);
    }
  };

  const marks: Mark[] = useMemo(() => (res?.findings ?? []).map((f) => ({
    start: f.start, end: f.end, type: f.entity_type, category: f.category, id: f.id,
    state: f.route === "review" ? "pending" : f.route === "suggest" ? "suggest" : "auto",
    title: `${prettyType(f.entity_type)} · ${f.score.toFixed(2)} · ${f.sources.join(", ")}`,
  })), [res]);

  const outMarks: Mark[] = useMemo(() => (res?.replacements ?? []).map((r, i) => ({
    start: r.out_start, end: r.out_end, type: r.entity_type, id: r.finding_id || String(i), title: `${prettyType(r.entity_type)} → ${r.action}`,
  })), [res]);

  const current = policies.find((p) => p.key === policy);

  return (
    <>
      <PageHeader
        eyebrow="Live analysis"
        title="Paste any record and watch it being protected"
        description="Nothing you paste is stored. Detection, protection and independent verification run end to end on every click."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLES.map((sample) => (
              <button
                key={sample.key}
                type="button"
                disabled={busy}
                onClick={() => { setText(sample.text); setRes(null); setError(""); setActive(null); }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-fg2 transition hover:border-line-strong hover:bg-raised2 hover:text-fg"
              >
                <Sparkles className="h-3.5 w-3.5 text-brand-500 dark:text-brand-300" />
                Load {sample.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <Card padded={false} title="Input record" subtitle="Supports English, Hindi (Devanagari), Hinglish, JSON, CSV, or HL7 snippets">
          <textarea
            value={text}
            onChange={(e) => { setText(e.target.value); setRes(null); setError(""); setActive(null); }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && text.trim() && !busy) {
                e.preventDefault();
                void run();
              }
            }}
            disabled={busy}
            aria-label="Record text"
            title="Press Ctrl+Enter or Cmd+Enter to analyse"
            spellCheck={false}
            className="block h-[380px] w-full resize-none border-0 bg-transparent px-5 py-4 font-mono text-[13px] leading-6 text-fg outline-none placeholder:text-subtle"
            placeholder="Paste a discharge summary, OPD slip, lab report… (Ctrl/⌘+Enter to run)"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-raised2/25 px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold text-muted">Policy</span>
              <div className="inline-flex flex-wrap rounded-xl border border-line bg-raised2/70 p-1">
                {(policies.length ? policies : [{ key: "research", title: "Research" }, { key: "public", title: "Public / Safe Harbor" }, { key: "internal", title: "Internal share" }] as Policy[]).map((p) => (
                  <button
                    key={p.key}
                    disabled={busy}
                    aria-pressed={policy === p.key}
                    onClick={() => { setPolicy(p.key); setRes(null); setError(""); setActive(null); }}
                    className={clsx(
                      "ui-segment rounded-lg px-2.5 py-1 text-xs font-medium transition",
                      policy === p.key ? "bg-raised text-fg font-semibold shadow-sm ring-1 ring-inset ring-line-strong" : "text-muted hover:text-fg",
                    )}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-subtle">
                {text.length} chars · {text ? text.split(/\r?\n/).length : 0} lines
              </span>
              {text && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => { setText(""); setRes(null); setError(""); setActive(null); }}
                >
                  Clear
                </Button>
              )}
              <Button variant="primary" onClick={run} disabled={!text.trim()} loading={busy}><Play className="h-4 w-4" /> Analyse</Button>
            </div>
          </div>
          {current && <div className="border-t border-line bg-raised2/15 px-5 py-2.5 text-xs text-muted">{current.purpose}</div>}
        </Card>

        <div className="space-y-6">
          <div className="sr-only" aria-live="polite">
            {busy ? "Analysing record across 11 deterministic layers."
              : res ? `Analysis complete: ${res.findings.length} finding(s) detected, outcome ${res.verification.outcome}.`
              : error ? `Analysis error: ${error}` : ""}
          </div>
          {error && <Alert>{error}</Alert>}
          <Card padded={false}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 pt-1">
              <Tabs value={tab} onChange={setTab} tabs={[
                { key: "detected", label: "Detected", count: res?.findings.length },
                { key: "protected", label: "Protected output" },
              ]} />
              {res && (
                <div className="flex items-center gap-2 py-1.5">
                  <button
                    type="button"
                    onClick={copyOutput}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-medium text-fg2 transition hover:border-line-strong hover:bg-raised2 hover:text-fg"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy output"}
                  </button>
                  <OutcomeBadge outcome={res.verification.outcome} />
                </div>
              )}
            </div>
            <div className="max-h-[400px] overflow-auto px-5 py-4">
              {res ? (
                tab === "detected"
                  ? <Highlighter text={text} marks={marks} activeId={active} onMarkClick={(m) => setActive(m.id ?? null)} />
                  : <Highlighter text={res.output} marks={outMarks} />
              ) : (
                <div className="py-20 text-center text-sm text-subtle">
                  {busy ? "Analysing across 11 deterministic layers…" : "Enter text and select Analyse to see results."}
                </div>
              )}
            </div>
            {res && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-raised2/20 px-5 py-3">
                <Legend categories={(tab === "detected" ? res.findings.map((f) => f.category) : res.replacements.map((r) => categoryOf(r.entity_type)))} />
                <div className="flex items-center gap-3 font-mono text-[11px] text-muted">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{res.stats.detect_ms} ms detect</span>
                  <span>{res.stats.protect_verify_ms} ms protect + verify</span>
                </div>
              </div>
            )}
          </Card>

          {res && (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Verification" subtitle={`Re-reads the protected output · coverage ${(res.verification.coverage * 100).toFixed(0)}%`}>
                <ul className="space-y-3">
                  {res.verification.checks.map((c) => (
                    <li key={c.name} className="flex items-start gap-2.5 text-sm">
                      {c.status === "passed" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        : c.status === "failed" ? <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                        : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />}
                      <div>
                        <div className="font-semibold text-fg">{c.name.replace(/_/g, " ")}</div>
                        <div className="text-xs leading-relaxed text-muted">{c.detail}</div>
                      </div>
                    </li>
                  ))}
                </ul>
                {res.versions.length > 1 && (
                  <div className="mt-4 rounded-xl bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 ring-1 ring-inset ring-amber-500/25">
                    Automatic remediation ran {res.versions.length - 1} time(s): {res.versions.map((v) => `v${v.number} ${v.outcome.split("_")[0].toLowerCase()}`).join(" → ")}
                  </div>
                )}
              </Card>
              <Card title="Routing" subtitle="How each finding was handled">
                <div className="space-y-3.5 text-sm">
                  <RouteRow label="Protected automatically" n={res.stats.auto} tone="bg-emerald-500" hint="score ≥ 0.85" />
                  <RouteRow label="Sent to a human reviewer" n={res.stats.review} tone="bg-amber-500" hint="0.50 – 0.85; protected meanwhile" />
                  <RouteRow label="Suggestion only" n={res.stats.suggest} tone="bg-subtle" hint="below 0.50; never acted on" />
                </div>
                <div className="mt-5 flex items-center gap-2 rounded-xl border border-line bg-raised2/40 px-3.5 py-2.5 text-xs font-medium text-fg2">
                  <ShieldCheck className="h-4 w-4 text-brand-500 dark:text-brand-300" />{res.layers.length} deterministic layers · no generative model
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      {res && (
        <Card className="mt-6" title="Findings" subtitle="Every finding records which layers produced it and why" padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-raised2/30 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-subtle">
                <tr><th className="px-5 py-3">Type</th><th className="px-3 py-3">Value</th><th className="px-3 py-3">Score</th><th className="px-3 py-3">Route</th><th className="px-3 py-3">Evidence</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {res.findings.map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => { setActive(f.id); setTab("detected"); }}
                    className={clsx("cursor-pointer align-top transition hover:bg-raised2/40", active === f.id && "bg-brand-500/10")}
                  >
                    <td className="px-5 py-3"><EntityChip type={f.entity_type} category={f.category} /></td>
                    <td className="max-w-[260px] px-3 py-3 font-mono text-[12.5px] text-fg"><span className="line-clamp-2 break-all">{f.text}</span></td>
                    <td className="px-3 py-3"><ScoreBar value={f.score} /></td>
                    <td className="px-3 py-3"><Badge tone={f.route === "auto" ? "emerald" : f.route === "review" ? "amber" : "slate"} dot>{f.route}</Badge></td>
                    <td className="px-3 py-3 text-xs text-fg2">
                      <div className="flex flex-wrap gap-1">{f.sources.map((s) => <span key={s} className="rounded-md border border-line bg-raised2/70 px-1.5 py-0.5 font-mono text-[11px] text-fg2">{s}</span>)}</div>
                      <div className="mt-1.5 text-muted">{f.reasons[0]}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}

function RouteRow({ label, n, tone, hint }: { label: string; n: number; tone: string; hint: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line/60 bg-raised/50 px-3.5 py-2.5">
      <div className="flex items-center gap-2.5">
        <span className={clsx("h-2.5 w-2.5 rounded-full", tone)} />
        <div>
          <div className="text-[13px] font-medium text-fg">{label}</div>
          <div className="text-xs text-muted">{hint}</div>
        </div>
      </div>
      <span className="font-mono text-lg font-bold tabular-nums text-fg">{n}</span>
    </div>
  );
}
