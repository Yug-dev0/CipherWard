import clsx from "clsx";
import { ArrowRight, CheckCircle2, ClipboardCheck, Download, FileStack, Lock, ScanLine, ShieldAlert, Sparkles, UserPlus } from "../components/icons";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Uploader } from "../components/Upload";
import { Alert, Button, Card, PageHeader, Spinner, StateBadge } from "../components/ui";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { KIND_LABEL, ago } from "../lib/format";
import type { DocRow, Workspace } from "../lib/types";
import { KIND_ICON } from "../lib/document-icons";

const STAGES = [
  { label: "Scanning", states: ["RECEIVED", "PROCESSING", "PROTECTING"], tone: "brand" },
  { label: "Needs your review", states: ["REVIEW_PENDING", "HITL_PENDING"], tone: "amber" },
  { label: "Ready to approve", states: ["AWAITING_APPROVAL"], tone: "violet" },
  { label: "Released", states: ["APPROVED_FOR_EXPORT"], tone: "emerald" },
];
const TONE: Record<string, string> = {
  brand: "text-brand-200 ring-brand-400/35 bg-brand-500/15",
  amber: "text-amber-200 ring-amber-400/35 bg-amber-500/15",
  violet: "text-violet-200 ring-violet-400/35 bg-violet-500/15",
  emerald: "text-emerald-200 ring-emerald-400/35 bg-emerald-500/15",
};
const BAR_TONE: Record<string, string> = {
  brand: "from-brand-500/60 to-cyan-400/40",
  amber: "from-amber-500/60 to-orange-400/40",
  violet: "from-violet-500/60 to-brand-400/40",
  emerald: "from-emerald-500/60 to-teal-400/40",
};

interface OverviewData {
  states: Record<string, { count: number; first_id: string; created_at: string }>;
  recent: DocRow[];
}

function summarize(records: DocRow[]): OverviewData {
  const states: OverviewData["states"] = {};
  for (const record of records) {
    const current = states[record.state];
    if (current) current.count++;
    else states[record.state] = { count: 1, first_id: record.id, created_at: record.created_at };
  }
  return { states, recent: records.slice(0, 7) };
}

function firstName(name?: string) {
  return (name ?? "").split(" ").find((w) => !w.endsWith(".")) ?? "";
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Overview() {
  const { me, can } = useAuth();
  const [docs, setDocs] = useState<OverviewData | null>(null);
  const [ws, setWs] = useState<Workspace | null>(null);
  const [error, setError] = useState("");
  const [workspaceError, setWorkspaceError] = useState("");
  const docsInFlight = useRef(false);
  const workspaceInFlight = useRef(false);

  const load = useCallback(() => {
    if (!docsInFlight.current) {
      docsInFlight.current = true;
      void (can("list_documents") ? api.get<OverviewData>("/api/documents/overview").catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) return api.get<DocRow[]>("/api/documents").then(summarize);
        throw error;
      }) : Promise.resolve({ states: {}, recent: [] }))
        .then((records) => { setDocs(records); setError(""); })
        .catch((e) => setError(e instanceof Error ? e.message : "Could not load your records"))
        .finally(() => { docsInFlight.current = false; });
    }
    if (!workspaceInFlight.current) {
      workspaceInFlight.current = true;
      void api.get<Workspace>("/api/workspace")
        .then((workspace) => { setWs(workspace); setWorkspaceError(""); })
        .catch((e) => setWorkspaceError(e instanceof Error ? e.message : "Could not load workspace settings"))
        .finally(() => { workspaceInFlight.current = false; });
    }
  }, [can]);

  useEffect(() => {
    load();
    const refresh = () => { if (!document.hidden) void load(); };
    const t = setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", refresh); };
  }, [load]);

  if (error && !docs) return <Alert>{error} <Button onClick={load}>Try again</Button></Alert>;
  if (!docs) return <Spinner />;
  if (docs.recent.length === 0) {
    return (
      <>
        {(error || workspaceError) && <div className="mb-4"><Alert>{error || workspaceError} <Button onClick={load}>Try again</Button></Alert></div>}
        <Welcome name={firstName(me?.name)} ws={ws} canUpload={can("upload")} canTeam={can("manage_users")} canPlayground={can("playground")} onUploaded={load} />
      </>
    );
  }

  const by = (states: string[]) => {
    const matching = states.map((state) => docs.states[state]).filter(Boolean);
    return {
      count: matching.reduce((n, state) => n + state.count, 0),
      first: matching.sort((a, b) => b.created_at.localeCompare(a.created_at))[0]?.first_id,
    };
  };
  const review = by(["REVIEW_PENDING", "HITL_PENDING"]);
  const approve = by(["AWAITING_APPROVAL"]);
  const released = by(["APPROVED_FOR_EXPORT"]);
  const totalRecords = Object.values(docs.states).reduce((sum, item) => sum + item.count, 0);

  return (
    <>
      {error && <div className="mb-4"><Alert>{error} Showing the last loaded records.</Alert></div>}
      {workspaceError && <div className="mb-4"><Alert>{workspaceError} <Button onClick={load}>Try again</Button></Alert></div>}
      <PageHeader
        eyebrow={me?.tenant_name}
        title={`${greeting()}, ${firstName(me?.name)}`}
        description="Here is what needs you, and where every record is right now."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {can("playground") && (
              <Link to="/playground/text" className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-raised px-3.5 text-[13px] font-medium text-fg shadow-sm transition hover:bg-raised2">
                <ScanLine className="h-4 w-4 text-brand-500 dark:text-brand-300" />
                Try live analysis
              </Link>
            )}
            {can("list_documents") && (
              <Link to="/documents?view=all" className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-[13px] font-medium text-fg2 transition hover:border-line-strong hover:text-fg">
                <FileStack className="h-4 w-4" />
                {totalRecords} record{totalRecords === 1 ? "" : "s"}
              </Link>
            )}
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <ActionCard
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="amber"
          count={review.count}
          title={can("review") ? "Needs your review" : "Needs review"}
          text={review.count ? (can("review") ? "Check detections that need a human decision." : "A reviewer or privacy officer can check these records.") : "Nothing waiting for review."}
          to={review.first ? `/${can("review") ? "review" : "documents"}/${review.first}` : undefined}
          cta={can("review") ? "Start reviewing" : "View record"}
        />
        <ActionCard
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="violet"
          count={approve.count}
          title="Ready to approve"
          text={approve.count ? "Checks passed. A privacy officer can approve release." : "No records waiting for approval."}
          to={approve.first ? `/documents/${approve.first}` : undefined}
          cta={can("approve") ? "Review release" : "View status"}
        />
        <ActionCard
          icon={<Download className="h-5 w-5" />}
          tone="emerald"
          count={released.count}
          title="Released"
          text={released.count ? "Protected files approved for release." : "Approved records appear here."}
          to={released.first ? `/documents/${released.first}` : undefined}
          cta={can("export") ? "Download" : "View record"}
        />
      </div>

      <Card
        className="mt-6"
        kicker="Pipeline"
        title="Where every record is right now"
        action={<span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-raised2/60 px-2.5 py-1 text-[11px] font-medium text-muted"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Updates automatically</span>}
      >
        <div className="grid grid-cols-2 gap-4 lg:flex lg:items-center">
          {STAGES.map((s, i) => {
            const n = by(s.states).count;
            return (
              <Fragment key={s.label}>
                <div className="flex min-w-0 flex-1 items-center gap-3.5 rounded-xl border border-line/60 bg-raised/50 p-3 transition hover:border-line-strong">
                  <div className={clsx("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-base font-bold ring-1 ring-inset", n ? TONE[s.tone] : "bg-raised2/60 text-subtle ring-line")}>
                    {n}
                  </div>
                  <div className="min-w-0">
                    <div className="kicker text-[9.5px]">Step {i + 1}</div>
                    <div className={clsx("truncate text-[13.5px] font-semibold", n ? "text-fg" : "text-muted")}>{s.label}</div>
                  </div>
                </div>
                {i < STAGES.length - 1 && <div className="mx-1 hidden h-px w-8 shrink-0 bg-gradient-to-r from-line-strong to-line lg:block" />}
              </Fragment>
            );
          })}
        </div>
      </Card>

      <div className={clsx("mt-6 grid gap-6", can("upload") && "xl:grid-cols-[1fr_1.65fr]")}>
        {can("upload") && (
          <Card className="overview-upload-card" kicker="Upload" title="Protect more records">
            <Uploader compact onUploaded={load} />
          </Card>
        )}
        <Card
          kicker="Activity"
          title="Recent records"
          padded={false}
          action={<Link to="/documents?view=all" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500 hover:underline dark:text-brand-300">View all <ArrowRight className="h-3.5 w-3.5" /></Link>}
        >
          <ul className="divide-y divide-line">
            {docs.recent.map((d) => {
              const Icon = KIND_ICON[d.kind] ?? FileStack;
              return (
                <li key={d.id}>
                  <Link to={`/documents/${d.id}`} className="group flex flex-wrap items-center gap-3.5 px-5 py-3.5 transition hover:bg-raised2/45">
                    <span className="rounded-xl border border-line bg-raised p-2.5 text-muted transition group-hover:border-line-strong group-hover:text-brand-500 dark:group-hover:text-brand-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-semibold text-fg transition group-hover:text-brand-500 dark:group-hover:text-brand-300">{d.name}</div>
                      <div className="mt-0.5 text-xs text-muted">
                        {KIND_LABEL[d.kind]} · <span className="font-mono text-[11px]">{d.findings}</span> identifiers found
                      </div>
                    </div>
                    <StateBadge state={d.state} />
                    <span className="w-20 text-right font-mono text-[11px] text-subtle">{ago(d.updated_at)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}

function ActionCard({ icon, tone, count, title, text, to, cta }: { icon: React.ReactNode; tone: string; count: number; title: string; text: string; to?: string; cta: string }) {
  const body = (
    <div className={clsx("group relative h-full overflow-hidden rounded-2xl border bg-surface/90 p-5 shadow-card transition",
      count ? "border-line hover:border-line-strong hover:-translate-y-0.5" : "border-line opacity-80")}>
      {count > 0 && <div className={clsx("pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r", BAR_TONE[tone])} />}
      <div className="flex items-start justify-between">
        <span className={clsx("rounded-xl p-2.5 ring-1 ring-inset", count ? TONE[tone] : "bg-raised2/60 text-subtle ring-line")}>{icon}</span>
        <span className={clsx("font-mono text-3xl font-bold tabular-nums tracking-tight", count ? "text-fg" : "text-subtle")}>{count}</span>
      </div>
      <div className="mt-4 text-[14.5px] font-semibold text-fg">{title}</div>
      <div className="mt-1 text-[13px] leading-relaxed text-muted">{text}</div>
      {count > 0 && to && (
        <div className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-500 dark:text-brand-300">
          {cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </div>
      )}
    </div>
  );
  return count > 0 && to ? <Link to={to}>{body}</Link> : body;
}

function Welcome({ name, ws, canUpload, canTeam, canPlayground, onUploaded }: { name: string; ws: Workspace | null; canUpload: boolean; canTeam: boolean; canPlayground: boolean; onUploaded: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const steps = [
    { n: "1", t: "Upload a record", d: "Notes, PDFs, scans, forms, spreadsheets, FHIR or HL7. English, Hindi and mixed-language records." },
    { n: "2", t: "Review what we found", d: "Names, phones, Aadhaar, ABHA, addresses and more, each with the reason it was flagged." },
    { n: "3", t: "Approve and download", d: "An independent check re-reads the protected file before you can release it." },
  ];
  return (
    <div className="mx-auto max-w-[1000px] animate-fadeUp">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface/90 px-6 py-8 shadow-card sm:px-9 sm:py-10">
        <div className="grid-dots pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-raised px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-brand-500 dark:text-brand-300">
            <Lock className="h-3 w-3" />
            Welcome{ws ? ` to ${ws.name}` : ""}
          </div>
          <h1 className="mt-3 text-[28px] font-bold tracking-tight text-fg sm:text-[32px]">
            {canUpload ? `Let's protect your first record${name ? `, ${name}` : ""}.` : `Welcome${name ? `, ${name}` : ""}.`}
          </h1>
          <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-muted">
            No records are visible to you yet. Records stay within your workspace and access follows each member's role.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-line bg-raised/75 p-4.5 p-4 shadow-sm">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/15 font-mono text-xs font-bold text-brand-500 ring-1 ring-inset ring-brand-500/30 dark:text-brand-200">{s.n}</div>
                <div className="mt-3 text-[14px] font-semibold text-fg">{s.t}</div>
                <div className="mt-1 text-[12.5px] leading-relaxed text-muted">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {canUpload && <div className="mt-6"><Card kicker="Step 1" title="Upload a record"><Uploader onUploaded={onUploaded} /></Card></div>}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {canPlayground && (
          <Link to="/playground/text" className="group rounded-2xl border border-line bg-surface/90 p-5 shadow-card transition hover:-translate-y-0.5 hover:border-line-strong">
            <span className="inline-flex rounded-xl bg-cyan-500/10 p-2.5 text-cyan-500 ring-1 ring-inset ring-cyan-500/25 dark:text-cyan-300"><ScanLine className="h-5 w-5" /></span>
            <div className="mt-3.5 text-[14px] font-semibold text-fg">Try without uploading</div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-muted">Paste text into Live analysis. Nothing is saved.</div>
          </Link>
        )}
        {canTeam && (
          <Link to="/team" className="group rounded-2xl border border-line bg-surface/90 p-5 shadow-card transition hover:-translate-y-0.5 hover:border-line-strong">
            <span className="inline-flex rounded-xl bg-violet-500/10 p-2.5 text-violet-500 ring-1 ring-inset ring-violet-500/25 dark:text-violet-300"><UserPlus className="h-5 w-5" /></span>
            <div className="mt-3.5 text-[14px] font-semibold text-fg">Invite your team</div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-muted">Add reviewers, clinicians and auditors, each with the right access.</div>
          </Link>
        )}
        {canTeam && (
          <button
            disabled={loading || !ws || ws.samples_loading}
            onClick={async () => {
              setLoading(true); setError("");
              try { await api.post("/api/workspace/samples"); onUploaded(); }
              catch (e) { setError(e instanceof Error ? e.message : "Could not add samples"); }
              finally { setLoading(false); }
            }}
            className="group rounded-2xl border border-dashed border-line-strong bg-surface/50 p-5 text-left transition hover:-translate-y-0.5 hover:border-brand-500/50 hover:bg-surface/90 disabled:opacity-60"
          >
            <span className="inline-flex rounded-xl bg-brand-500/10 p-2.5 text-brand-500 ring-1 ring-inset ring-brand-500/25 dark:text-brand-300"><Sparkles className="h-5 w-5" /></span>
            <div className="mt-3.5 text-[14px] font-semibold text-fg">{loading || ws?.samples_loading ? "Adding sample records…" : "Explore with sample records"}</div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-muted">Six clearly labelled synthetic records. Remove them anytime in Settings.</div>
          </button>
        )}
      </div>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-subtle">
        <ShieldAlert className="h-3.5 w-3.5" /> All processing happens on this server. No generative AI is used.
      </div>
    </div>
  );
}
