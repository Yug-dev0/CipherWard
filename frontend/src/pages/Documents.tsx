import clsx from "clsx";
import { FileText, Search } from "../components/icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Alert, Button, Card, Empty, PageHeader, Spinner, StateBadge } from "../components/ui";
import { Uploader, useUploadQueue } from "../components/Upload";
import { FolderExport } from "../components/FolderExport";
import { BulkApproval } from "../components/BulkApproval";
import { BulkReview } from "../components/BulkReview";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { KIND_LABEL, ago, bytes } from "../lib/format";
import type { DocRow } from "../lib/types";
import { KIND_ICON } from "../lib/document-icons";
import { paginate } from "../lib/pagination";

const BUSY_STATES = ["RECEIVED", "PROCESSING", "PROTECTING"];
const AUD: Record<string, string> = { research: "Research", public: "Publication", internal: "Internal" };
const PAGE_SIZE = 50;
const FILTERS: Record<string, (d: DocRow) => boolean> = {
  all: () => true,
  processing: (d) => BUSY_STATES.includes(d.state),
  saved: (d) => d.current_version > 0,
  attention: (d) => ["REVIEW_PENDING", "HITL_PENDING", "VERIFICATION_INCOMPLETE", "QUARANTINED"].includes(d.state),
  approval: (d) => d.state === "AWAITING_APPROVAL",
  released: (d) => d.state === "APPROVED_FOR_EXPORT",
};

export default function Documents() {
  const { can } = useAuth();
  const { items } = useUploadQueue();
  const [docs, setDocs] = useState<DocRow[] | null>(null);
  const [error, setError] = useState("");
  const [params, setParams] = useSearchParams();
  const [paging, setPaging] = useState<{ view: string | null; page: number }>({ view: null, page: 0 });
  const [searchQuery, setSearchQuery] = useState("");

  const inFlight = useRef(false);
  const bulkRunning = useRef(false);
  const setBulkRunning = useCallback((working: boolean) => { bulkRunning.current = working; }, []);
  const load = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try { setDocs(await api.get<DocRow[]>("/api/documents")); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load records"); }
    finally { inFlight.current = false; }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    const refresh = () => { if (!document.hidden && !bulkRunning.current) void load(); };
    const t = setInterval(refresh, 10000);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", refresh); };
  }, [load]);

  const view = params.get("view");
  const filter = view && Object.hasOwn(FILTERS, view) ? view : null;
  const counts = useMemo(() => Object.fromEntries(Object.entries(FILTERS).map(([key, matches]) => [key, (docs ?? []).filter(matches).length])), [docs]);
  const shown = useMemo(() => {
    if (!filter) return [];
    const base = (docs ?? []).filter(FILTERS[filter]);
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) return base;
    return base.filter((d) => d.name.toLowerCase().includes(needle) || (d.purpose ?? "").toLowerCase().includes(needle));
  }, [docs, filter, searchQuery]);
  const page = paginate(shown, paging.view === filter ? paging.page : 0, PAGE_SIZE);
  const changePage = (next: number) => setPaging({ view: filter, page: next });
  const pendingItems = items.filter((item) => item.status !== "done");
  const pendingFolderItems = pendingItems.filter((item) => item.fromFolder);
  const pendingIndividualItems = pendingItems.filter((item) => !item.fromFolder);

  return (
    <>
      <PageHeader
        eyebrow="Documents"
        title="Records"
        description="Every record you upload, where it is in the process, and what was found."
      />
      {error && <div className="mb-4"><Alert>{error} <Button onClick={load}>Try again</Button></Alert></div>}
      {can("export") && <div className="mb-6"><FolderExport docs={docs} /></div>}
      <div className={clsx("grid items-start gap-6", can("upload") && "xl:grid-cols-[380px_minmax(0,1fr)]")}>
        {can("upload") && <Card className="records-upload-card" kicker="Upload" title="Protect new records"><Uploader compact onUploaded={load} /></Card>}
        <Card padded={false}>
          <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-raised2/30 px-4 py-3">
            {[["all", "All"], ["processing", "Processing"], ["saved", "Saved"], ["attention", "Needs you"], ["approval", "Ready to approve"], ["released", "Released"]].map(([k, l]) => (
              <button
                key={k}
                onClick={() => { setPaging({ view: k, page: 0 }); setParams({ view: k }); }}
                aria-pressed={filter === k}
                className={clsx(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                  filter === k
                    ? "bg-raised text-fg font-semibold shadow-sm ring-1 ring-inset ring-line-strong"
                    : "text-muted hover:bg-raised/60 hover:text-fg",
                )}
              >
                {l}
                <span className={clsx("rounded-full px-1.5 py-0.5 font-mono text-[10.5px] leading-none tabular-nums",
                  filter === k ? "bg-brand-500/15 text-brand-500 dark:text-brand-300" : "bg-raised2 text-subtle")}>
                  {counts[k]}
                </span>
              </button>
            ))}
            {can("approve") && docs && <div hidden={filter !== "approval"} className="ml-auto py-0.5"><BulkApproval documents={docs} onDone={() => void load()} onWorkingChange={setBulkRunning} /></div>}
            {can("review") && docs && <div hidden={filter !== "attention"} className="ml-auto py-0.5"><BulkReview compact available={counts.attention > 0} onDone={() => void load()} onWorkingChange={setBulkRunning} /></div>}
            {docs && docs.length > 0 && (
              <div className="relative ml-auto min-w-[180px] max-w-[230px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPaging((p) => ({ ...p, page: 0 })); }}
                  onKeyDown={(e) => { if (e.key === "Escape" && searchQuery) { e.preventDefault(); setSearchQuery(""); } }}
                  placeholder="Filter loaded records…"
                  aria-label="Filter loaded records"
                  className="h-8 w-full rounded-lg border border-line bg-surface pl-8 pr-2.5 text-xs text-fg outline-none placeholder:text-subtle focus:border-brand-400"
                />
              </div>
            )}
          </div>
          {pendingItems.length > 0 && (
            <div className="border-b border-line bg-brand-500/[0.04] px-5 py-3 text-sm text-fg2">
              <span className="font-semibold text-fg">Upload queue</span>
              {pendingIndividualItems.map((item) => (
                <div key={item.key} className="mt-2 flex flex-wrap justify-between gap-2 text-xs">
                  <span className="break-all font-medium">{item.file.name}</span>
                  <span className="text-muted">{item.status === "waiting" ? "Queued" : item.status === "uploading" ? "Uploading" : "Upload failed"}</span>
                </div>
              ))}
              {pendingFolderItems.length > 0 && (
                <p className="mt-2 text-xs text-muted">
                  {pendingFolderItems.length} folder file{pendingFolderItems.length === 1 ? "" : "s"} pending{pendingFolderItems.some((item) => item.status === "error") && ` · ${pendingFolderItems.filter((item) => item.status === "error").length} failed`}. View files in the upload panel for details.
                </p>
              )}
            </div>
          )}
          {!docs && error ? null : !docs ? <Spinner /> : !filter && docs.length > 0 ? (
            <Empty icon={<FileText className="h-5 w-5" />} title="Choose a view">Select Saved to see your saved records, or choose another filter.</Empty>
          ) : shown.length === 0 ? (
            <Empty
              icon={<FileText className="h-5 w-5" />}
              title={docs.length === 0 ? "No records yet" : searchQuery.trim() ? "No matching records" : "Nothing in this view"}
              action={searchQuery.trim() ? <Button size="sm" onClick={() => setSearchQuery("")}>Clear filter</Button> : undefined}
            >
              {docs.length === 0
                ? "Upload your first record using the upload panel. It is encrypted on arrival and scanned in seconds."
                : searchQuery.trim()
                  ? `No records in this view matched "${searchQuery.trim()}".`
                  : "Try another filter."}
            </Empty>
          ) : (
            <>
              {page.pages > 1 && <RecordPagination page={page.page} pages={page.pages} start={page.start} shown={page.items.length} total={page.total} onChange={changePage} />}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-line bg-raised2/25 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-subtle">
                    <tr>
                      <th className="px-5 py-3">Document</th>
                      <th className="px-3 py-3">State</th>
                      <th className="px-3 py-3">For</th>
                      <th className="px-3 py-3 text-right">Identifiers</th>
                      <th className="px-3 py-3">Owner</th>
                      <th className="px-5 py-3 text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {page.items.map((d) => {
                      const Icon = KIND_ICON[d.kind] ?? FileText;
                      return (
                        <tr key={d.id} className="group transition hover:bg-raised2/40">
                          <td className="px-5 py-3.5">
                            <Link to={BUSY_STATES.includes(d.state) ? `/playground?document=${encodeURIComponent(d.id)}` : `/documents/${d.id}`} className="flex items-center gap-3">
                              <span className="rounded-xl border border-line bg-raised p-2 text-muted transition group-hover:border-line-strong group-hover:text-brand-500 dark:group-hover:text-brand-300">
                                <Icon className="h-4 w-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block max-w-[280px] truncate font-semibold text-fg transition group-hover:text-brand-500 dark:group-hover:text-brand-300">{d.name}</span>
                                <span className="block text-xs text-muted">{KIND_LABEL[d.kind]} · {bytes(d.size)} · {d.purpose}</span>
                              </span>
                            </Link>
                          </td>
                          <td className="px-3 py-3.5">
                            <StateBadge state={d.state} />
                            {d.pending_review > 0 && <div className="mt-1 text-xs font-medium text-amber-500 dark:text-amber-300">{d.pending_review} to review</div>}
                          </td>
                          <td className="px-3 py-3.5 text-xs font-medium text-fg2">{AUD[d.policy] ?? d.policy}</td>
                          <td className="px-3 py-3.5 text-right">
                            <span className="inline-block rounded-full bg-raised2 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-fg2">{d.findings}</span>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3.5 text-xs text-fg2">{d.owner}</td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-[11px] text-subtle">{ago(d.updated_at)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {page.pages > 1 && <RecordPagination page={page.page} pages={page.pages} start={page.start} shown={page.items.length} total={page.total} onChange={changePage} />}
            </>
          )}
        </Card>
      </div>
    </>
  );
}

function RecordPagination({ page, pages, start, shown, total, onChange }: {
  page: number; pages: number; start: number; shown: number; total: number; onChange: (page: number) => void;
}) {
  return (
    <nav aria-label="Record pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-raised2/20 px-5 py-3">
      <span className="text-xs text-muted">Showing {start + 1}–{start + shown} of {total.toLocaleString()} records · Page {page + 1} of {pages}</span>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={page === 0} onClick={() => onChange(page - 1)}>Previous</Button>
        <Button size="sm" disabled={page + 1 >= pages} onClick={() => onChange(page + 1)}>Next</Button>
        <form className="flex items-center gap-2" onSubmit={(event) => { event.preventDefault(); const value = Number(new FormData(event.currentTarget).get("page")); if (Number.isInteger(value) && value >= 1 && value <= pages) onChange(value - 1); }}>
          <label className="text-xs text-muted">Page <input key={page} type="number" name="page" min={1} max={pages} defaultValue={page + 1} aria-label="Page number, press Enter to navigate" title="Press Enter to navigate" className="ml-1 w-16 rounded-lg border border-line-strong bg-raised px-2 py-1 text-fg" /></label>
        </form>
      </div>
    </nav>
  );
}
