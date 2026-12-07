import clsx from "clsx";
import { Copy, UserPlus, Users } from "../components/icons";
import { useCallback, useEffect, useState } from "react";
import { Alert, Badge, Button, Card, Empty, Field, Modal, PageHeader, Spinner, Th, inputCls } from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { ROLE_LABEL } from "../lib/entities";
import { ago } from "../lib/format";

interface Member { id: string; name: string; email: string; role: string; active: boolean; created_at: string; is_you: boolean; firebase_enabled: boolean }

const ROLES = [
  { key: "clinician", does: "Uploads records and exports approved versions" },
  { key: "reviewer", does: "Decides uncertain detections on assigned records" },
  { key: "privacy_officer", does: "Approves release, original access with step-up, security centre, team" },
  { key: "auditor", does: "Reads the audit trail and alerts only" },
  { key: "admin", does: "Manages the team; can never read patient content" },
];

export default function Team() {
  const { me } = useAuth();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [provision, setProvision] = useState<Member | null>(null);
  const load = useCallback(() => api.get<Member[]>("/api/users").then(setMembers).catch((e) => setErr(e.message)), []);
  useEffect(() => {
    void load();
  }, [load]);

  const update = async (m: Member, body: { role?: string; active?: boolean }) => {
    setErr("");
    try {
      await api.post(`/api/users/${m.id}`, body);
      void load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Update failed");
    }
  };

  const filteredMembers = members ? (roleFilter ? members.filter((m) => m.role === roleFilter) : members) : null;

  return (
    <>
      <PageHeader
        eyebrow={me?.tenant_name}
        title="Team"
        description="Every member gets exactly one role. Changes apply on the member's very next request and are recorded in the audit trail."
        actions={<Button variant="primary" onClick={() => setOpen(true)}><UserPlus className="h-4 w-4" /> Add member</Button>}
      />
      {err && <div className="mb-4"><Alert>{err}</Alert></div>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
        <Card
          padded={false}
          kicker="Members"
          title={`${members?.length ?? "…"} people in this workspace`}
          action={members && members.length > 0 ? (
            <select
              aria-label="Filter team by role"
              className="rounded-lg border border-line bg-raised px-2.5 py-1.5 text-xs font-medium text-fg2 outline-none focus:border-brand-500"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All roles</option>
              {ROLES.map((r) => <option key={r.key} value={r.key}>{ROLE_LABEL[r.key]}</option>)}
            </select>
          ) : undefined}
        >
          {!filteredMembers ? <Spinner /> : filteredMembers.length === 0 ? <Empty icon={<Users className="h-5 w-5" />} title={roleFilter ? "No members with this role" : "No members"} /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line bg-raised2/25"><tr><Th>Member</Th><Th>Role</Th><Th>Access</Th><Th className="text-right">Added</Th></tr></thead>
                <tbody className="divide-y divide-line">
                  {filteredMembers.map((m) => (
                    <tr key={m.id} className={clsx("transition hover:bg-raised2/30", !m.active && "opacity-55")}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-500/25 bg-brand-500/10 text-xs font-bold text-brand-500 dark:text-brand-300">
                            {m.name.split(" ").filter((w) => !w.endsWith(".")).map((w) => w[0]).slice(0, 2).join("")}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-fg">{m.name} {m.is_you && <Badge tone="brand" className="ml-1.5">you</Badge>}</div>
                            <div className="truncate text-xs text-subtle">{m.email}</div>
                            {me?.auth_provider === "firebase" && !m.firebase_enabled && !m.is_you && m.active && (
                              <button className="mt-1 text-xs font-medium text-brand-500 hover:underline dark:text-brand-300" onClick={() => setProvision(m)}>Enable Firebase sign-in</button>
                            )}
                            {m.firebase_enabled && <div className="mt-1 text-xs text-subtle">Firebase sign-in enabled</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        {m.is_you ? <span className="text-[13px] font-medium text-fg2">{ROLE_LABEL[m.role]}</span> : (
                          <select
                            className="rounded-lg border border-line bg-raised px-2.5 py-1.5 text-xs font-medium text-fg outline-none focus:border-brand-500"
                            value={m.role}
                            onChange={(e) => update(m, { role: e.target.value })}
                          >
                            {ROLES.map((r) => <option key={r.key} value={r.key}>{ROLE_LABEL[r.key]}</option>)}
                          </select>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        {m.is_you ? <Badge tone="emerald" dot>active</Badge> : (
                          <button onClick={() => update(m, { active: !m.active })}>
                            <Badge tone={m.active ? "emerald" : "slate"} dot>{m.active ? "active" : "removed"}</Badge>
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-[11px] text-subtle">{ago(m.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card kicker="Separation of duties" title="Roles">
          <ul className="space-y-3">
            {ROLES.map((r) => (
              <li key={r.key} className="rounded-xl border border-line/70 bg-raised/50 p-3">
                <div className="text-[13px] font-semibold text-fg">{ROLE_LABEL[r.key]}</div>
                <div className="mt-0.5 text-xs leading-relaxed text-muted">{r.does}</div>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl border border-line bg-raised2/40 px-3.5 py-3 text-xs leading-relaxed text-muted">
            Nobody can approve a record they uploaded, change their own role, or remove their own access.
          </div>
        </Card>
      </div>
      <AddMember open={open} onClose={() => setOpen(false)} onDone={load} />
      <EnableFirebase member={provision} onClose={() => setProvision(null)} onDone={load} />
    </>
  );
}

function EnableFirebase({ member, onClose, onDone }: { member: Member | null; onClose: () => void; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { setPassword(""); setError(""); }, [member?.id]);
  const submit = async () => {
    if (!member) return;
    setBusy(true); setError("");
    try {
      const result = await api.post<{ temporary_password: string }>(`/api/users/${member.id}/firebase`);
      setPassword(result.temporary_password);
      onDone();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not enable Firebase sign-in"); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={!!member} onClose={() => { if (!busy) onClose(); }} title="Enable Firebase sign-in" footer={password ? (
      <Button variant="primary" onClick={onClose}>Done</Button>
    ) : (
      <>
        <Button variant="ghost" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button variant="primary" loading={busy} onClick={submit}>Enable sign-in</Button>
      </>
    )}>
      {password ? (
        <div className="space-y-3">
          <Alert tone="emerald">Firebase sign-in is enabled. Share this temporary password privately; it will not be shown again.</Alert>
          <div className="flex items-center gap-2 rounded-xl border border-line bg-raised2/40 px-3.5 py-2.5 font-mono text-sm text-fg">
            <span className="flex-1">{password}</span>
            <button onClick={() => navigator.clipboard?.writeText(password)} title="Copy" className="rounded-lg p-1 text-subtle hover:bg-raised2 hover:text-fg"><Copy className="h-4 w-4" /></button>
          </div>
          <p className="text-xs text-muted">The member can reset their password from the sign-in page.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-fg2">Create a Firebase account for {member?.email}. Their previous local password and local sessions will stop working; you will receive a new temporary password.</p>
          {error && <Alert>{error}</Alert>}
        </div>
      )}
    </Modal>
  );
}

function AddMember({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { me } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("reviewer");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [created, setCreated] = useState<{ email: string; temp: string | null } | null>(null);
  const reset = () => { setName(""); setEmail(""); setPassword(""); setErr(""); setCreated(null); };
  const submit = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await api.post<{ temporary_password: string | null }>("/api/users", { name, email, role, password: password || null });
      setCreated({ email, temp: r.temporary_password });
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not add member");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal open={open} onClose={() => { reset(); onClose(); }} title="Add a member" footer={created ? (
      <Button variant="primary" onClick={() => { reset(); onClose(); }}>Done</Button>
    ) : (
      <>
        <Button variant="ghost" onClick={() => { reset(); onClose(); }}>Cancel</Button>
        <Button variant="primary" loading={busy} disabled={name.length < 2 || !email} onClick={submit}>Add member</Button>
      </>
    )}>
      {created ? (
        <div className="space-y-3">
          <Alert tone="emerald"><b>{created.email}</b> can now sign in.</Alert>
          {created.temp && (
            <div>
              <div className="mb-1.5 text-xs text-fg2">Temporary password: share it privately. {me?.auth_provider === "firebase" ? "They can reset it from the sign-in page." : "They can change it from their account menu."}</div>
              <div className="flex items-center gap-2 rounded-xl border border-line bg-raised2/40 px-3.5 py-2.5 font-mono text-sm text-fg">
                <span className="flex-1">{created.temp}</span>
                <button onClick={() => navigator.clipboard?.writeText(created.temp ?? "")} className="rounded-lg p-1 text-subtle hover:bg-raised2 hover:text-fg" title="Copy"><Copy className="h-4 w-4" /></button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          <Field label="Full name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Work email"><input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Role">
            <select className={inputCls} value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => <option key={r.key} value={r.key}>{ROLE_LABEL[r.key]}</option>)}
            </select>
          </Field>
          <Field label="Password (optional)" hint="Leave empty to generate a strong temporary password">
            <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          </Field>
          {err && <Alert>{err}</Alert>}
        </div>
      )}
    </Modal>
  );
}
