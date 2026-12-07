import clsx from "clsx";
import {
  Bell, ClipboardCheck, FileStack, KeyRound, LayoutDashboard, LogOut, Settings as SettingsIcon,
  ShieldCheck, Users, Menu, X, Search, ChevronDown, Activity, UploadCloud, ArrowLeft, Lock,
} from "./icons";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useMatch, useNavigate } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { ROLE_LABEL } from "../lib/entities";
import type { DocRow } from "../lib/types";
import { Alert, Button, Field, Modal, inputCls } from "./ui";
import { ThemeToggle } from "../lib/theme";
import { FolderAutomationProgress, UploadQueueProvider } from "./Upload";
import { Waves } from "./Waves";
import { Tooltip } from "./Tooltip";
import { prefetchRoute } from "../lib/routes";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard, perm: null, group: "workspace" },
  { to: "/playground", label: "Live Analysis", icon: Activity, perm: "list_documents", group: "workspace" },
  { to: "/documents", label: "Documents", icon: FileStack, perm: "list_documents", group: "workspace" },
  { to: "/review", label: "Review Queue", icon: ClipboardCheck, perm: "review", group: "workspace" },
  { to: "/security", label: "Security Centre", icon: ShieldCheck, perm: "view_audit", group: "governance" },
  { to: "/team", label: "Team", icon: Users, perm: "manage_users", group: "governance" },
];

export function Mark({ size = 22 }: { size?: number }) {
  return (
    <span className="brand-mark-wrap" aria-hidden="true">
      <ShieldCheck width={size} height={size} strokeWidth={1.8} className="brand-mark" />
    </span>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand-logo">
      <Mark />
      {!compact && (
        <div>
          <div className="brand-name">MedSecure</div>
          <div className="brand-caption">PII PROTECTION</div>
        </div>
      )}
    </div>
  );
}

export function Layout() {
  const { me, can, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const isSettings = Boolean(useMatch("/settings"));
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [reviewCount, setReviewCount] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMobile(false); setMenu(false); }, [location.pathname, location.search]);
  useEffect(() => {
    if (!can("review")) { setReviewCount(null); return; }
    let live = true;
    const load = () => {
      if (document.hidden) return;
      void api.get<{ count: number }>("/api/reviews/count")
        .then((result) => { if (live) setReviewCount(result.count); })
        .catch(() => { if (live) setReviewCount(null); });
    };
    void load();
    const timer = window.setInterval(load, 15000);
    document.addEventListener("visibilitychange", load);
    return () => { live = false; window.clearInterval(timer); document.removeEventListener("visibilitychange", load); };
  }, [can]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, []);

  const visibleNav = NAV.filter((item) => !item.perm || can(item.perm));
  const workspaceNav = visibleNav.filter((item) => item.group === "workspace");
  const governanceNav = visibleNav.filter((item) => item.group === "governance");

  const renderNavLink = (item: (typeof NAV)[number]) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.to === "/"}
      onMouseEnter={() => prefetchRoute(item.to)}
      onFocus={() => prefetchRoute(item.to)}
      className={({ isActive }) => clsx("sidebar-link", isActive && "active")}
    >
      <item.icon size={19} strokeWidth={1.8} />
      <span>{item.label}</span>
      {item.to === "/review" && reviewCount !== null && reviewCount > 0 && (
        <span className="sidebar-count" aria-label={`${reviewCount} documents awaiting review`}>
          {reviewCount}
        </span>
      )}
    </NavLink>
  );

  return (
    <UploadQueueProvider>
      <div className="relative flex min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Waves page={location.pathname.split("/")[1] || "overview"} />
        {!isSettings && mobile && (
          <button aria-label="Close navigation" onClick={() => setMobile(false)} className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden" />
        )}
        {!isSettings && (
          <aside aria-label="Workspace navigation" className={clsx("app-sidebar fixed inset-y-0 left-0 z-40 flex-col lg:flex", mobile ? "flex" : "hidden")}>
            {mobile && (
              <button aria-label="Close navigation" onClick={() => setMobile(false)} className="absolute right-3 top-5 rounded-lg p-1.5 text-muted hover:bg-raised2 hover:text-fg lg:hidden">
                <X size={18} />
              </button>
            )}
            <div className="sidebar-brand">
              <Logo />
            </div>
            <nav className="sidebar-nav">
              {workspaceNav.length > 0 && <div className="sidebar-section-label">Workspace</div>}
              {workspaceNav.map(renderNavLink)}
              {governanceNav.length > 0 && <div className="sidebar-section-label mt-2">Governance</div>}
              {governanceNav.map(renderNavLink)}
            </nav>
            <div className="mt-auto border-t border-line/70 p-4">
              <div className="rounded-xl border border-line bg-raised/70 px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-[11.5px] font-semibold text-fg">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  <span className="truncate">{me?.tenant_name || "Workspace"}</span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-subtle">
                  <Lock className="h-3 w-3 shrink-0" />
                  <span>Offline · No LLM</span>
                </div>
              </div>
            </div>
          </aside>
        )}
        <main id="main-content" tabIndex={-1} className={clsx("app-main relative min-w-0 flex-1 outline-none", !isSettings && "lg:ml-[260px]")}>
          <TopBar onMenu={() => setMobile(true)} hideNavigation={isSettings}>
            <div className="profile-menu" ref={menuRef}>
              <button className="profile-button" type="button" aria-label="Account menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
                <span className="profile-avatar" aria-hidden="true"><span className="profile-avatar-icon" /></span>
                <span className="profile-info"><strong>{me?.name}</strong><small>{ROLE_LABEL[me?.role ?? ""]}</small></span>
                <ChevronDown size={15} className="text-muted" />
              </button>
              {menu && (
                <div className="profile-dropdown" role="menu">
                  <div className="profile-email">{me?.email}</div>
                  <Link to="/settings" role="menuitem" onClick={() => setMenu(false)}><SettingsIcon size={15} /> Settings</Link>
                  {me?.auth_provider !== "firebase" && (
                    <button role="menuitem" onClick={() => { setMenu(false); setPwOpen(true); }}><KeyRound size={15} /> Change password</button>
                  )}
                  <button role="menuitem" onClick={async () => { await logout(); nav("/login"); }}><LogOut size={15} /> Sign out</button>
                </div>
              )}
            </div>
          </TopBar>
          <div className="main-content"><FolderAutomationProgress /><Outlet /></div>
        </main>
        <PasswordModal open={pwOpen} onClose={() => setPwOpen(false)} />
      </div>
    </UploadQueueProvider>
  );
}

function TopBar({ onMenu, hideNavigation, children }: { onMenu: () => void; hideNavigation: boolean; children: React.ReactNode }) {
  const { can } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const section = loc.pathname.split("/")[1] ?? "";
  const analysis = loc.pathname === "/playground";
  const [alerts, setAlerts] = useState(0);
  const [query, setQuery] = useState("");
  const [documents, setDocuments] = useState<DocRow[] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!can("view_alerts")) return;
    let live = true;
    const load = () => {
      if (document.hidden) return;
      void api.get<{ count: number }>("/api/security/alerts/count")
        .catch(async (error: unknown) => {
          if (!(error instanceof ApiError) || error.status !== 404) throw error;
          const allAlerts = await api.get<{ acknowledged: boolean }[]>("/api/security/alerts");
          return { count: allAlerts.filter((alert) => !alert.acknowledged).length };
        })
        .then((result) => { if (live) setAlerts(result.count); })
        .catch(() => undefined);
    };
    load();
    const timer = setInterval(load, 15000);
    document.addEventListener("visibilitychange", load);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", load); };
  }, [can]);

  useEffect(() => { setSearchOpen(false); setQuery(""); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && can("list_documents")) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", onKey); };
  }, [can]);

  const openSearch = () => {
    setSearchOpen(true);
    setDocuments(null);
    setSearchError(false);
    if (!can("list_documents")) return;
    api.get<DocRow[]>("/api/documents").then((d) => setDocuments(d)).catch(() => setSearchError(true));
  };

  const results = query.trim() ? (documents ?? []).filter((d) => d.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8) : [];

  return (
    <header className={clsx("app-topbar", analysis && "analysis-topbar")}>
      <div className="topbar-title">
        {hideNavigation ? (
          <Link to="/" className="settings-back" aria-label="Back to workspace">
            <ArrowLeft size={17} /><span>Back to workspace</span>
          </Link>
        ) : (
          <button type="button" aria-label="Open navigation" onClick={onMenu} className="mobile-menu">
            <Menu size={19} />
          </button>
        )}
        {analysis && (
          <div>
            <h1>Document Analysis</h1>
            <p>Analyse, detect, and protect sensitive information in medical documents</p>
          </div>
        )}
      </div>
      <div className="topbar-actions">
        {can("list_documents") && (
          <div className="header-search" ref={searchRef}>
            <Search size={16} aria-hidden="true" className="shrink-0" />
            <input
              ref={searchInputRef}
              value={query}
              placeholder="Search documents..."
              aria-label="Search documents"
              onFocus={openSearch}
              onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); setActiveIdx(0); }}
              onKeyDown={(e) => {
                if (e.key === "Escape") { setSearchOpen(false); return; }
                if (!searchOpen || !results.length) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIdx((i) => (i + 1) % results.length);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIdx((i) => (i - 1 + results.length) % results.length);
                } else if (e.key === "Enter" && results[activeIdx]) {
                  e.preventDefault();
                  setSearchOpen(false);
                  nav(`/playground?document=${encodeURIComponent(results[activeIdx].id)}`);
                }
              }}
            />
            <kbd className="hidden rounded border border-line bg-raised2/80 px-1.5 py-0.5 font-mono text-[10px] text-subtle sm:inline-block">⌘K</kbd>
            {searchOpen && query.trim() && (
              <div className="search-results" role="listbox" aria-label="Matching documents">
                {searchError ? <p>Documents could not be loaded.</p>
                  : !documents ? <p>Loading documents…</p>
                  : results.length ? results.map((d, idx) => (
                    <Link
                      key={d.id}
                      role="option"
                      aria-selected={idx === activeIdx}
                      className={idx === activeIdx ? "bg-raised2 text-fg" : undefined}
                      onMouseEnter={() => setActiveIdx(idx)}
                      to={`/playground?document=${encodeURIComponent(d.id)}`}
                    >
                      {d.name}
                    </Link>
                  ))
                  : <p>No matching documents.</p>}
              </div>
            )}
          </div>
        )}
        <ThemeToggle />
        {can("upload") && section !== "documents" && !analysis && (
          <Tooltip label="Upload a document">
            <Link className="header-alert" to="/playground?new=1" aria-label="Upload a document"><UploadCloud size={18} /></Link>
          </Tooltip>
        )}
        {can("view_alerts") && (
          <Tooltip label="Security alerts">
            <Link to="/security" className="header-alert" aria-label={`Security alerts${alerts ? `: ${alerts} unacknowledged` : ""}`}>
              <Bell size={18} />
              {alerts > 0 && <span>{alerts}</span>}
            </Link>
          </Tooltip>
        )}
        {children}
      </div>
    </header>
  );
}

function PasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<{ tone: "rose" | "emerald"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await api.post("/api/auth/password", { current, new: next });
      setMsg({ tone: "emerald", text: "Password updated. Use it next time you sign in." });
      setCurrent("");
      setNext("");
    } catch (e) {
      setMsg({ tone: "rose", text: e instanceof Error ? e.message : "Could not change password" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Change password" footer={<>
      <Button variant="ghost" onClick={onClose}>Close</Button>
      <Button variant="primary" loading={busy} disabled={!current || next.length < 10} onClick={submit}>Update password</Button>
    </>}>
      <div className="space-y-3">
        <Field label="Current password"><input type="password" className={inputCls} value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" /></Field>
        <Field label="New password" hint="At least 10 characters with letters and numbers"><input type="password" className={inputCls} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></Field>
        {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}
      </div>
    </Modal>
  );
}
