import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import {
  ShieldCheck, ArrowRight, Play, Menu, X, LockKeyhole, LayoutDashboard, Activity, Files,
  ClipboardCheck, Shield, Users, Settings, ScanLine, Check, FileText, Upload, ChevronDown,
  Sun, Moon, Monitor, Languages, FileSpreadsheet, QrCode, Cpu,
} from 'lucide-react';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import ParticleFormationHero from './ParticleFormationHero';
import FluidContoursSection from './FluidContoursSection';
import GlobalWaveBackground from './GlobalWaveBackground';
import './style.css';

const appUrl = '/login';
const links = [
  ['Demo', 'demo'],
  ['Pipeline', 'how-it-works'],
  ['Capabilities', 'features'],
  ['Console', 'product'],
  ['Security', 'security'],
];

function Brand() {
  return (
    <a href="#top" className="brand">
      <span className="brand-badge" aria-hidden="true">
        <ShieldCheck size={20} strokeWidth={1.85} />
      </span>
      <span>MedSecure</span>
    </a>
  );
}

function HeaderBrand() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 20);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <>
      <div className="nav-brand-slot" aria-hidden="true" />
      {createPortal(
        <div className={'header-brand-float' + (scrolled ? ' is-scrolled' : '')}>
          <Brand />
        </div>,
        document.getElementById('floating-brand-root')!,
      )}
    </>
  );
}

function Button({ children, href, secondary = false }: { children: React.ReactNode; href: string; secondary?: boolean }) {
  return (
    <a className={'button ' + (secondary ? 'secondary' : 'primary')} href={href}>
      {children}
      <span>{secondary ? <Play size={12} fill="currentColor" /> : <ArrowRight size={16} />}</span>
    </a>
  );
}

const dashNames = ['Overview', 'Live Analysis', 'Documents', 'Review Queue', 'Security Centre', 'Team'];
const dashIcons = [LayoutDashboard, Activity, Files, ClipboardCheck, Shield, Users, Settings];

const views: Record<string, { sub: string; columns: string[]; rows: [string, string, string][] }> = {
  Overview: {
    sub: 'City Care Hospital, Lucknow · live document posture',
    columns: ['RECORD', 'STATUS', 'FINDINGS'],
    rows: [
      ['discharge_summary.pdf', 'Needs review', '14 identifiers'],
      ['registry_messy.csv', 'Ready to approve', '42 identifiers'],
      ['adt_admission.hl7', 'Released', '9 identifiers'],
    ],
  },
  'Live Analysis': {
    sub: '11-layer deterministic explanation per span',
    columns: ['DETECTED SPAN', 'LAYER', 'ROUTE'],
    rows: [
      ['SHARMA, RAM K.', 'Propagation + Gazetteer', 'Auto (0.96)'],
      ['4829 1034 9912', 'Verhoeff Checksum', 'Auto (0.99)'],
      ['98765 4321O', 'OCR Digit Repair', 'Review (0.78)'],
    ],
  },
  Documents: {
    sub: 'Encrypted at rest with per-object AES-256-GCM keys',
    columns: ['RECORD', 'STATUS', 'POLICY'],
    rows: [
      ['handwritten_form.png', 'Needs review', 'Research'],
      ['patient_bundle.fhir.json', 'Ready to approve', 'Internal share'],
      ['discharge_summary.txt', 'Released', 'Public / Safe Harbor'],
    ],
  },
  'Review Queue': {
    sub: 'Human-in-the-loop verification before any release',
    columns: ['DETECTION', 'REASON', 'ACTION'],
    rows: [
      ['Dr. Sharma vs Pt. Sharma', 'Shared clinician surname', 'Pending'],
      ['Margin ink (page 1)', 'Illegible handwriting region', 'Pending'],
      ['QR payload decoded', 'Contains UHID + DOB', 'Confirmed'],
    ],
  },
  'Security Centre': {
    sub: 'Assume-breach telemetry, breach drill & leak tracing',
    columns: ['CONTROL', 'EVIDENCE', 'STATUS'],
    rows: [
      ['Breach drill ("Sharma")', '0 plaintext hits across DB & blobs', 'Verified'],
      ['Hash-chained audit log', 'SHA-256 chain intact (412 events)', 'Intact'],
      ['vip_admission_note.txt', 'Honeytoken decoy armed', 'Active'],
    ],
  },
  Team: {
    sub: 'Role-based separation of duties · immediate revocation',
    columns: ['MEMBER', 'ROLE', 'ACCESS'],
    rows: [
      ['Farah Khan', 'Privacy officer', 'Active'],
      ['Asha Nair', 'Privacy reviewer', 'Active'],
      ['Dr. Vikram Mehta', 'Clinician', 'Active'],
    ],
  },
};

function Dashboard({ active = 'Overview' }: { active?: string }) {
  const v = views[active] ?? views.Overview;
  return (
    <div className="dashboard">
      <div className="browser">
        <div className="dots"><i /><i /><i /></div>
        <div className="address"><LockKeyhole size={11} /> localhost:8000 · MedSecure Console</div>
        <span>OFFLINE · NO LLM</span>
      </div>
      <div className="dash-body">
        <aside className="dash-side">
          <div className="dash-brand"><ShieldCheck size={20} /> MedSecure</div>
          {[...dashNames, 'Settings'].map((s, i) => {
            const Icon = dashIcons[i];
            return <div key={s} className={'dash-nav ' + (s === active ? 'selected' : '')}><Icon size={15} />{s}</div>;
          })}
        </aside>
        <div className="dash-main">
          <div className="dash-top"><span>CITY CARE HOSPITAL / {active.toUpperCase()}</span><span className="avatar">FK</span></div>
          <div className="dash-title">
            <div>
              <small>WORKSPACE CONSOLE</small>
              <h3>{active}</h3>
              <p>{v.sub}</p>
            </div>
            <div className="dash-upload"><Upload size={12} /> Protect record</div>
          </div>
          <div className="dash-cards">
            <div><span>Needs review</span><strong>02</strong><small>Uncertain or handwritten</small></div>
            <div><span>Ready to approve</span><strong>01</strong><small>Verifier passed checks</small></div>
            <div><span>Released</span><strong>04</strong><small>SHA-256 bound exports</small></div>
          </div>
          <div className="dash-table">
            <div className="dash-table-head">
              <h4>{active === 'Overview' ? 'Recent records' : active}</h4>
              <span>AES-256-GCM encrypted</span>
            </div>
            <div className="table-label">
              <span>{v.columns[0]}</span>
              <span>{v.columns[1]}</span>
            </div>
            {v.rows.map(([name, status, meta], i) => (
              <div className="table-row" key={name}>
                <div>
                  <span className="file-icon"><FileText size={14} /></span>
                  <div>
                    <b>{name}</b>
                    <div style={{ fontSize: '10.5px', color: 'var(--muted)' }}>{meta}</div>
                  </div>
                </div>
                <em className={'status status' + (i % 3)}>{status}</em>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

type DemoPreset = {
  id: string;
  label: string;
  clinical: string;
  fields: { label: string; original: string; layer: string; research: string; public: string; internal: string }[];
};

const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'hinglish',
    label: 'Hindi & Hinglish',
    clinical: 'Diagnosis: Type 2 Diabetes Mellitus. Tab Metformin 500mg BD. Follow-up in 14 days.',
    fields: [
      { label: 'Patient', original: 'राम शर्मा (SHARMA, RAM)', layer: 'ITRANS + Propagate', research: 'अनिरुद्ध चतुर्वेदी (CHATURVEDI, A.)', public: '[PATIENT_NAME]', internal: 'र** श****' },
      { label: 'Mobile', original: '+91 98765 4321O', layer: 'OCR Repair (O→0)', research: '+91 54120 88319', public: '[PHONE]', internal: '+91 98*** **210' },
      { label: 'Aadhaar', original: '4829 1034 9912', layer: 'Verhoeff Validated', research: 'UID-7F3A21', public: '[AADHAAR]', internal: 'XXXX XXXX 9912' },
      { label: 'Date', original: '14-Nov-2025', layer: 'Per-Patient Shift', research: '27-Nov-2025', public: '2025', internal: '14-Nov-2025' },
    ],
  },
  {
    id: 'discharge',
    label: 'Discharge Summary',
    clinical: 'Admitted with acute chest discomfort. ECG normal. Troponin-I negative. Discharged stable.',
    fields: [
      { label: 'Patient', original: 'Kavya Iyer (K.I.)', layer: 'Anchor + Initials', research: 'Meera Deshmukh (M.D.)', public: '[PATIENT_NAME]', internal: 'K**** I***' },
      { label: 'ABHA ID', original: '91-4829-1034-9912', layer: 'ABHA Structure', research: 'ABHA-9B2C40', public: '[ABHA_NUMBER]', internal: 'XX-XXXX-XXXX-9912' },
      { label: 'Relative', original: 'W/o Rajesh Iyer', layer: 'Hindi/EN Kinship', research: 'W/o Pranav Deshmukh', public: 'W/o [RELATIVE_NAME]', internal: 'W/o R***** I***' },
      { label: 'Address', original: '14 Gomti Nagar, Lucknow', layer: 'Geo Generalize', research: 'Lucknow District', public: '[ADDRESS]', internal: 'Gomti Nagar, Lucknow' },
    ],
  },
  {
    id: 'fhir',
    label: 'FHIR R4 / HL7 v2',
    clinical: 'Observation: HbA1c 7.4%, BP 126/82 mmHg. Clinical intervals preserved identically.',
    fields: [
      { label: 'PID-5', original: 'VERMA^SUNIL^K', layer: 'HL7 Field Parser', research: 'KULKARNI^ARUN^S', public: '[PATIENT_NAME]', internal: 'V****^S****^K' },
      { label: 'PAN', original: 'ABCDE1234F', layer: 'Holder + Surname', research: 'PAN-4D8E11', public: '[PAN]', internal: 'XXXXX1234X' },
      { label: 'UHID', original: 'CCH/2025/09012', layer: 'Institution Pattern', research: 'MRN-31A09C', public: '[MRN]', internal: 'CCH/XXXX/XX012' },
      { label: 'Age', original: '61 yrs / M', layer: 'Quasi-ID Policy', research: '60–64 yrs / M', public: '60–64 yrs / M', internal: '61 yrs / M' },
    ],
  },
];

function Demo() {
  const [presetId, setPresetId] = useState('hinglish');
  const [policy, setPolicy] = useState<'research' | 'public' | 'internal'>('research');
  const [step, setStep] = useState(4);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const preset = DEMO_PRESETS.find((p) => p.id === presetId) ?? DEMO_PRESETS[0];

  const run = () => {
    timers.current.forEach(clearTimeout);
    setStep(1);
    timers.current = [
      window.setTimeout(() => setStep(2), 650),
      window.setTimeout(() => setStep(3), 1300),
      window.setTimeout(() => setStep(4), 1950),
    ];
  };

  return (
    <section className="section" id="demo">
      <div className="section-head">
        <div>
          <div className="eyebrow">Interactive engine</div>
          <h2>See 11 deterministic<br />layers in action.</h2>
        </div>
        <p>Switch record formats and sharing policies to see how identifiers transform while clinical facts stay completely intact.</p>
      </div>

      <div className="demo-controls">
        <div className="demo-pills" role="group" aria-label="Sample record">
          {DEMO_PRESETS.map((p) => (
            <button key={p.id} type="button" className={presetId === p.id ? 'active' : ''} onClick={() => { setPresetId(p.id); run(); }}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="demo-pills" role="group" aria-label="Protection policy">
          {([['research', 'Research (Surrogates)'], ['public', 'Public (Safe Harbor)'], ['internal', 'Internal (Masked)']] as const).map(([key, label]) => (
            <button key={key} type="button" className={policy === key ? 'active' : ''} onClick={() => setPolicy(key)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="demo-panel">
        <div className={'sample ' + (step === 1 ? 'scanning' : '')}>
          <div className="sample-head">
            <span>Original record</span>
            <small>SYNTHETIC INPUT</small>
          </div>
          {preset.fields.map((f) => (
            <div className="sample-row" key={f.label}>
              <span>{f.label}</span>
              <mark className={step >= 2 ? 'highlight' : ''}>{f.original}</mark>
              <span className="sample-layer">{f.layer}</span>
            </div>
          ))}
          <div className="clinical">
            <span>Clinical context (untouched)</span>
            <p>{preset.clinical}</p>
          </div>
        </div>

        <div className="sample result">
          <div className="sample-head">
            <span>Protected output</span>
            <small>{step === 4 ? `${preset.fields.length} PROTECTED · PASSED CHECKS` : 'SCANNING…'}</small>
          </div>
          {preset.fields.map((f) => (
            <div className="sample-row" key={f.label}>
              <span>{f.label}</span>
              <strong className={step >= 3 ? 'redacted' : ''}>{step >= 3 ? f[policy] : f.original}</strong>
              <span className="sample-layer">{policy}</span>
            </div>
          ))}
          <div className="clinical">
            <span>Clinical context (verified)</span>
            <p>{preset.clinical}</p>
          </div>
          {step === 4 && (
            <div className="ready">
              <ShieldCheck size={15} />
              Independent verifier &amp; canary check passed
            </div>
          )}
        </div>
      </div>

      <div className="demo-actions">
        <span className="demo-note">All demo values are synthetic. Zero generative AI or external network calls are used.</span>
        <button className="button primary" onClick={run} disabled={step > 0 && step < 4}>
          {step > 0 && step < 4 ? 'Scanning…' : 'Replay 11-Layer Scan'}
          <span><ArrowRight size={16} /></span>
        </button>
      </div>
    </section>
  );
}

const features = [
  ['11 deterministic layers, zero LLMs', 'Regex checksums (Verhoeff for Aadhaar, PAN holder/surname cross-check), multilingual anchors, gazetteers, and optional discriminative spaCy NER.', 'normalise → ocr-repair → transliterate → patterns → fusion', Cpu],
  ['Cross-script & any-order propagation', 'One anchor seeds every variant across the record: surname-first, initials, honorifics, OCR typos, and Devanagari ↔ Latin transliteration.', 'SHARMA, RAM K. · R.K.S. · राम शर्मा → one fake identity', Languages],
  ['Handwriting & true PDF redaction', 'Fields beside printed labels (Name, पता, Mobile) are protected even when ink is illegible. PDFs scrub text, pixels, XMP, and JS.', 'PyMuPDF true redaction + Tesseract eng+hin', ScanLine],
  ['Value-typed CSV, Excel, FHIR & HL7', 'Tabular columns are profiled by sampled values so mislabelled headers like col_3 cannot hide PII. FHIR R4 and HL7 v2 preserve structure.', 'col_3 (names) → PATIENT_NAME · PID-5 → FAMILY^GIVEN', FileSpreadsheet],
  ['Local QR decoding & face scrubbing', 'Embedded QR codes and Data Matrix barcodes are decoded offline, scanned for PII, and redacted. Undecodable codes route to a human.', 'OpenCV local QR + Haar face detection (never fetched)', QrCode],
  ['Independent canary verification', 'Outputs are re-read with keyed HMAC canaries and an alternate detector config. Any leak triggers bounded auto-remediation or human review.', 'HMAC(secret, value) · fail-closed SHA-256 release gate', ShieldCheck],
] as const;

const themeOptions = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
] as const;

function ThemeControl({ theme, setTheme }: { theme: string; setTheme: (theme: string) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = themeOptions.find((option) => option.value === theme) ?? themeOptions[0];
  const Icon = selected.Icon;

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault(); setOpen(false); trigger.current?.focus(); return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? []);
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <div className="theme-control" ref={root} onKeyDown={onMenuKeyDown}>
      <button ref={trigger} type="button" className="theme-trigger" aria-label={`Appearance: ${selected.label}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon size={15} aria-hidden="true" /><span>{selected.label}</span><ChevronDown className="theme-chevron" size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="theme-menu" role="menu" aria-label="Appearance">
          <div className="theme-menu-label" aria-hidden="true">Appearance</div>
          {themeOptions.map(({ value, label, Icon: OptionIcon }) => (
            <button type="button" role="menuitemradio" aria-checked={theme === value} className="theme-option" key={value} onClick={() => { setTheme(value); setOpen(false); trigger.current?.focus(); }}>
              <OptionIcon size={15} aria-hidden="true" /><span>{label}</span>{theme === value && <Check className="theme-check" size={14} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SecurityChecklist() {
  const list = useRef<HTMLUListElement>(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const element = list.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEntered(true); observer.disconnect(); }
    }, { threshold: .25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <ul ref={list} className={entered ? 'security-checklist has-entered' : 'security-checklist'}>
      <li><Check size={17} /> Envelope AES-256-GCM encryption (local HKDF or Vault Transit)</li>
      <li><Check size={17} /> PostgreSQL forced Row-Level Security &amp; immediate access revocation</li>
      <li><Check size={17} /> Tamper-evident SHA-256 hash-chained audit trail</li>
      <li><Check size={17} /> Honeytoken decoy records, live Breach Drill &amp; recipient Leak Tracing</li>
    </ul>
  );
}

function App() {
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('medshield-appearance') || 'system'; } catch { return 'light'; } });
  const [tab, setTab] = useState('Overview');

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => { document.documentElement.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme; };
    apply();
    try { localStorage.setItem('medshield-appearance', theme); } catch {}
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  return (
    <div id="top">
      <GlobalWaveBackground />
      <div className="hero-shell">
        <header className="nav">
          <HeaderBrand />
          <nav className={menu ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
            {links.map(([n, id]) => (
              <a href={'#' + id} key={id} onClick={() => setMenu(false)}>{n}</a>
            ))}
            <a className="mobile-only" href={appUrl}>Sign in</a>
          </nav>
          <div className="nav-actions">
            <ThemeControl theme={theme} setTheme={setTheme} />
            <a className="sign-in" href={appUrl}>Sign in</a>
            <a className="nav-cta" href={appUrl}>Open Console <ArrowRight size={14} /></a>
            <button className="menu-toggle" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
              {menu ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </header>

        <div className="hero-copy">
          <div className="hero-pill">
            <span className="hero-pill-dot" />
            OFFLINE PRIVACY FIREWALL · ZERO GENERATIVE AI · DPDP ACT 2023
          </div>
          <h1>Keep the clinical signal.<br /><em>Protect every identity.</em></h1>
          <p>
            Detect, de-identify, and verify messy multilingual Indian medical records offline—with Verhoeff Aadhaar validation, Indic transliteration, and fail-closed SHA-256 release control.
          </p>
          <div className="hero-actions">
            <Button href={appUrl}>Launch Workspace</Button>
            <Button href="#demo" secondary>Try Interactive Scan</Button>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <strong>11 Layers</strong>
              <span>Deterministic &amp; explainable</span>
            </div>
            <div className="hero-stat">
              <strong>~9 ms</strong>
              <span>Per record on laptop CPU</span>
            </div>
            <div className="hero-stat">
              <strong>30+ Types</strong>
              <span>Aadhaar, ABHA, PAN, UHID, QR</span>
            </div>
            <div className="hero-stat">
              <strong>0 Hits</strong>
              <span>Plaintext in DB or blob store</span>
            </div>
          </div>
        </div>

        <div className="particle-area">
          <ParticleFormationHero />
          <div className="particle-caption">
            <span>VERHOEFF · ITRANS · GAZETTEER</span>
            <span>AES-256-GCM · SHA-256 VERIFIED</span>
          </div>
        </div>
      </div>

      <main>
        <Demo />

        <FluidContoursSection />

        <section className="section" id="features">
          <div className="section-head">
            <div>
              <div className="eyebrow">Detection &amp; Assurance</div>
              <h2>Built for messy, multilingual<br />hospital records.</h2>
            </div>
            <p>Generic redactors break on Hinglish notes, surname-first registers, OCR typos, and handwritten slips. MedSecure is engineered for them.</p>
          </div>
          <div className="features">
            {features.map(([title, body, detail, Icon], i) => (
              <article className={'feature feature-' + i} key={title}>
                <div className="feature-mini">
                  <span><Icon size={19} /></span>
                  <div>{detail}</div>
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section showcase" id="product">
          <div className="section-head">
            <div>
              <div className="eyebrow">Workspace Console</div>
              <h2>One console.<br />Complete auditability.</h2>
            </div>
            <p>Explore the workspace views built for clinicians, privacy reviewers, officers, and auditors.</p>
          </div>
          <div
            className="tabs"
            role="tablist"
            aria-label="Product interface preview"
            onKeyDown={(e) => {
              const idx = dashNames.indexOf(tab);
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                setTab(dashNames[(idx + 1) % dashNames.length]);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setTab(dashNames[(idx - 1 + dashNames.length) % dashNames.length]);
              } else if (e.key === 'Home') {
                e.preventDefault();
                setTab(dashNames[0]);
              } else if (e.key === 'End') {
                e.preventDefault();
                setTab(dashNames[dashNames.length - 1]);
              }
            }}
          >
            {dashNames.map((n) => (
              <button role="tab" aria-selected={n === tab} className={n === tab ? 'active' : ''} onClick={() => setTab(n)} key={n}>{n}</button>
            ))}
          </div>
          <div className="showcase-frame">
            <Dashboard active={tab} />
          </div>
        </section>

        <section className="section formats">
          <div>
            <div className="eyebrow">Format-aware pipeline</div>
            <h2>Different records.<br />One privacy standard.</h2>
            <p>Upload raw clinical exports in any supported structure. Every format is parsed locally in an isolated worker and re-verified before export.</p>
          </div>
          <div className="format-list">
            {[
              ['Digital & Scanned PDFs', FileText],
              ['Handwritten OPD Forms', ScanLine],
              ['CSV & Excel Workbooks', FileSpreadsheet],
              ['FHIR R4 & JSON Bundles', Cpu],
              ['HL7 v2 Admission Feeds', Activity],
              ['9 Indic Scripts & Hinglish', Languages],
              ['QR Codes & Embedded Faces', QrCode],
              ['Plain & Clinical Notes', Files],
            ].map(([f, Icon]) => {
              const FIcon = Icon as typeof FileText;
              return <div key={f as string}><FIcon size={18} />{f as string}</div>;
            })}
          </div>
        </section>

        <section className="security-section" id="security">
          <div className="section security">
            <div>
              <div className="eyebrow">Assume breach</div>
              <h2>Privacy engineered for<br />hostile storage threats.</h2>
              <p>Even if the database or disk is dumped, records stay sealed behind wrapped AES-256-GCM data keys, forced PostgreSQL RLS, and recipient-traceable exports.</p>
              <SecurityChecklist />
            </div>
            <div className="security-art">
              <div className="paper paper-back" />
              <div className="paper paper-mid" />
              <div className="paper paper-front">
                <ShieldCheck size={44} strokeWidth={1.4} />
                <div className="paper-lines"><i /><i /><i /></div>
                <span>BREACH DRILL: 0 PLAINTEXT HITS</span>
              </div>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="final-copy">
            <div className="eyebrow">Ready to deploy</div>
            <h2>Protect every patient record<br />before it leaves the ward.</h2>
            <p>Sign in with the pre-seeded City Care Hospital demo accounts or spin up a fresh, empty workspace for your organisation.</p>
            <div className="hero-actions">
              <Button href={appUrl}>Open MedSecure Console</Button>
              <Button href="#demo" secondary>Review Live Demo</Button>
            </div>
          </div>
          <div className="final-shield-space" aria-hidden="true">
            <ShieldCheck className="final-shield-fallback" strokeWidth={1.2} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <Brand />
          <p>Offline PII detection, purpose-bound de-identification, and fail-closed verification for Indian healthcare records.</p>
        </div>
        <div className="footer-links">
          {links.map(([n, id]) => <a key={id} href={'#' + id}>{n}</a>)}
          <a href="#top">Back to top</a>
          <a href={appUrl}>Sign In</a>
          <a href={appUrl}>Get Started</a>
          <a href="https://github.com/Yug-dev0" target="_blank" rel="noreferrer">GitHub</a>
          <a href="mailto:yug.dev04@gmail.com">yug.dev04@gmail.com</a>
        </div>
        <small>© {new Date().getFullYear()} MedSecure · Built by Yug Patel (yug.dev04@gmail.com) · All demo records are synthetic.</small>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
