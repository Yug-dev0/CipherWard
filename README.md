<div align="center">

<img src="docs/assets/hero.svg" alt="CipherWard (MedSecure): a medical record is scanned, identifiers detected, then replaced with protected values" width="100%" />

<br/>
<br/>

[![CI](https://img.shields.io/badge/CI-GitHub_Actions-2563EB?labelColor=0A0E16)](.github/workflows/ci.yml)
&nbsp;![Python 3.12](https://img.shields.io/badge/Python-3.12-3B82F6?labelColor=0A0E16)
&nbsp;![React 18 + TS](https://img.shields.io/badge/React_18-TypeScript-22D3EE?labelColor=0A0E16)
&nbsp;![Zero LLM](https://img.shields.io/badge/Generative_LLM-None-10B981?labelColor=0A0E16)
&nbsp;![DPDP Act 2023](https://img.shields.io/badge/DPDP_Act-2023-6366F1?labelColor=0A0E16)
&nbsp;[![Author](https://img.shields.io/badge/Maintainer-Yug_Patel-0891B2?labelColor=0A0E16)](https://github.com/Yug-dev0)

<h3>Offline, Zero-LLM Privacy Firewall &amp; Fail-Closed De-Identification Console for Indian Healthcare Records</h3>

**[Why It Exists](#why-cipherward-exists) · [Architecture](#how-it-works) · [Capabilities](#capabilities) · [Benchmarks](#measured-benchmark-results) · [Console Tour](#visual-tour-of-the-console) · [Security](#security-assume-breach) · [Quick Start](#quick-start)**

</div>

---

## Why CipherWard Exists

Hospitals and clinics share medical records every day with research cohorts, insurers, TPAs, and external departments. Real-world Indian clinical records are messy—combining **English, Hindi (Devanagari), Hinglish**, surname-first registers, OCR typos, and handwritten OPD slips. Missing a single Aadhaar number, ABHA ID, or patient phone number constitutes a breach under India's **DPDP Act 2023**.

Generic cloud redactors send sensitive data to external APIs or break on multilingual Indian text. **CipherWard** (powered by the deterministic **MedSecure** engine) takes an offline, verification-first approach:

1. **Detects** 30+ identifier types across messy, multilingual Indian clinical formats using **11 deterministic layers**—with **zero generative LLMs**. Nothing leaves your server, and every detection explains exactly which layer fired and why.
2. **Protects** records by sharing purpose: consistent HMAC surrogates for research linkage, full removal for public release, or masking for internal clinical hand-offs—while preserving diagnoses, vitals, medications, and timelines.
3. **Proves** protection before release: an independent verifier re-reads the saved output bytes using keyed canaries, OCR re-reads, and an alternate detector config. Downloads are strictly blocked until a privacy officer approves that exact **SHA-256** digest.

---

## How It Works

```mermaid
flowchart LR
  U([Upload]) --> V[Magic-byte check<br/>size · page · pixel caps]
  V --> E[(AES-256-GCM Original)]
  E --> P
  subgraph SB["Isolated Parser Worker · No Network · Memory Cap · Timeout"]
    P[Parse<br/>Text · CSV · XLSX · JSON · FHIR R4 · HL7 v2 · PDF · OCR · QR] --> D[11-Layer Detection<br/>+ Entity Propagation]
  end
  D -- uncertain / handwriting --> R{{Human Review}}
  D -- confident --> T[Purpose-Bound Protection<br/>Research · Public · Internal]
  R --> T
  T --> X[Independent Verification<br/>Keyed HMAC Canaries · Alternate Detector<br/>OCR Re-Read · QR Re-Scan · Structure]
  X -- leak found --> F[Bounded Auto-Fix, max 2] --> X
  X -- flagged --> R
  X -- passed --> A{{Privacy Officer Approval<br/>Bound to SHA-256}}
  A --> O([Fingerprinted, Expiring Export])
```

> **Fail-Closed Guarantee:** An export is only possible when every required check completes with zero blocking leaks, an authorized privacy officer approves that exact version, and the stored bytes still match the approved SHA-256 hash. A check that cannot run is never treated as a pass.

---

## Capabilities

| Problem Area | How CipherWard Solves It |
|---|---|
| **30+ Identifiers, No LLM** | 11 deterministic layers: checksum validation (Verhoeff for Aadhaar/VID, PAN holder/surname cross-check, 6–9 mobiles), multilingual anchors, Indic phonetic gazetteer, optional discriminative spaCy NER, clinical lexicon guard, and fusion. Runs in **~9 ms/record** on CPU. |
| **Hindi, Hinglish & 9 Indic Scripts** | Detects Unicode script blocks across 9 Indic scripts and transliterates tokens via ITRANS so `राम शर्मा` matches `Ram Sharma`. Handles native digits, Hindi labels (`नाम`, `पता`, `मोबाइल`, `पिता`), and Hinglish function words. |
| **Any Name Order & OCR Noise** | **Entity propagation** turns one confident anchor into a canonical token set, catching `SHARMA, RAM K.`, `R.K.S.`, `Mr Sharma`, `राम शर्मा जी`, and OCR typos (`4321O → 43210`). Surrogates map consistently token-by-token. |
| **Messy Tables, FHIR & HL7** | CSV/Excel columns are **profiled by sampled values** (headers like `col_3` or `naam_pita` cannot hide PII). Native **FHIR R4** path semantics and **HL7 v2** (`PID-5` `FAMILY^GIVEN`, `OBX-5`) structures remain valid after protection. |
| **PDFs, Handwriting & QR Codes** | True **PyMuPDF** redaction strips underlying text/pixels and scrubs metadata, XMP, annotations, attachments, and JavaScript. Printed form labels protect adjacent handwriting regions even when ink is illegible. QR codes are decoded locally via OpenCV and never fetched. |
| **Purpose-Bound Policies** | **Research:** consistent fake identities, per-patient date shifts, and recipient-salted fingerprints. **Public / Safe Harbor:** full redaction and year-only dates. **Internal:** display masking with dates preserved. |

---

## Measured Benchmark Results

<img src="docs/assets/benchmark.svg" alt="Blind-set recall: CipherWard / MedSecure 0.862 versus Microsoft Presidio 0.598" width="100%" />

Evaluated on a **200-document synthetic blind set** (909 identifiers across lab reports, prescriptions, PM-JAY claims, and nursing notes) written *after* engine tuning:

| Blind Set (200 docs · 909 identifiers) | Recall | Precision | F2 Score |
|---|---:|---:|---:|
| **CipherWard (MedSecure)** | **0.862** | **0.901** | **0.870** |
| Microsoft Presidio (default) | 0.598 | 0.593 | 0.597 |

* **Held-out names** (never seen in the gazetteer): **93.2%** recall.
* **Known gap published openly:** unseen lab report templates (`0.600` recall on labels like `Patient's name -` and `MRD No.`). Full methodology and per-noise ablations are in [docs/benchmark.md](docs/benchmark.md) (`make bench` to reproduce).

---

## Visual Tour of the Console

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/overview.png" alt="Workspace Overview Dashboard" />
      <br/><sub><b>Workspace Overview.</b> Live 4-stage pipeline posture, review/approval action cards, recent encrypted records, and API security status.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/documents.png" alt="Encrypted Records Pipeline" />
      <br/><sub><b>Documents &amp; Upload Queue.</b> Filter by lifecycle stage, track folder automation, and encrypt files on arrival.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/live-analysis.png" alt="Live Text Analysis - Detected Entities" />
      <br/><sub><b>Live Analysis (Detected).</b> Paste English, Hindi, or Hinglish notes to inspect color-coded spans, confidence scores, and firing layers.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/live-analysis-protected.png" alt="Live Text Analysis - Protected Output" />
      <br/><sub><b>Live Analysis (Protected &amp; Verified).</b> Consistent surrogate identity across scripts, shifted dates, and canary verification readout.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/review-pdf.png" alt="PDF Human-in-the-Loop Review Workspace" />
      <br/><sub><b>PDF &amp; QR Review Workspace.</b> Inspect bounding boxes on rendered pages (including decoded QR wristbands) or drag to add regions.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/column-profile.png" alt="Value-Based CSV Column Profiling" />
      <br/><sub><b>Value-Based Column Profiling.</b> Automatically infers entity types from sampled cell values even when CSV headers are obfuscated.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/document-detail.png" alt="7-Stage Document Lifecycle and SHA-256 Approval" />
      <br/><sub><b>7-Stage Lifecycle &amp; Approval.</b> Immutable version lineage, SHA-256-bound privacy officer approval, and fingerprinted exports.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/breach-drill.png" alt="Live Breach Drill Returning Zero Plaintext Hits" />
      <br/><sub><b>Live Breach Drill.</b> Probes every database table, SQLite/WAL file, and encrypted blob on disk—returning <b>0 plaintext hits</b>.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/audit-chain.png" alt="SHA-256 Hash-Chained Audit Trail" />
      <br/><sub><b>Hash-Chained Audit Trail.</b> Append-only SHA-256 chain where any modification breaks verification from the tampered event onward.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/team.png" alt="Role-Based Access and Separation of Duties" />
      <br/><sub><b>Team &amp; Separation of Duties.</b> Five scoped roles with immediate next-request revocation and optional two-person release control.</sub>
    </td>
  </tr>
</table>

<details>
<summary>View additional screenshots (Login, Signup, Text Review, Alerts, Versions, Benchmark)</summary>
<br/>
<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/login.png" alt="Sign in screen" /><br/><sub><b>Sign In</b></sub></td>
    <td width="50%"><img src="docs/screenshots/signup.png" alt="Create isolated workspace" /><br/><sub><b>Create Workspace</b></sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/review-text.png" alt="Text review workspace" /><br/><sub><b>Text Review Decisions</b></sub></td>
    <td width="50%"><img src="docs/screenshots/alerts.png" alt="Security alerts and honeytokens" /><br/><sub><b>Security Alerts</b></sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/versions.png" alt="Immutable version history" /><br/><sub><b>Version Lineage</b></sub></td>
    <td width="50%"><img src="docs/screenshots/benchmark.png" alt="Benchmark view" /><br/><sub><b>Benchmark Results</b></sub></td>
  </tr>
</table>
</details>

---

## Security: Assume Breach

CipherWard is designed on the assumption that the database or disk could be compromised:

| Threat Vector | Built-In Defense | Implementation |
|---|---|---|
| **Database / Disk Dump** | Per-object **AES-256-GCM** data keys with 96-bit random nonces + AAD binding (`tenant \| area \| object_id`). Keys wrapped by HKDF tenant KEKs or **HashiCorp Vault Transit**. Filenames are encrypted; findings store offsets, not raw values. | [crypto.py](backend/medshield/security/crypto.py), [keys.py](backend/medshield/security/keys.py) |
| **Cross-Tenant Access** | **PostgreSQL Row-Level Security (`FORCE`d)** on every tenant table for a `NOSUPERUSER NOBYPASSRLS` role, paired with app-layer tenant filters. | [db.py](backend/medshield/storage/db.py), [10-app-role.sh](deploy/postgres/10-app-role.sh) |
| **Insider Browsing** | Strict RBAC separation of duties (`clinician`, `reviewer`, `privacy_officer`, `auditor`, `admin`). Admins manage accounts but can never view content; optional two-person approval and 5-minute step-up password checks. | [rbac.py](backend/medshield/security/rbac.py) |
| **Silent Intrusion** | **Honeytoken decoy records** (`vip_admission_note.txt`) trigger high-severity alerts on content access while returning normal responses. | [alerts.py](backend/medshield/security/alerts.py) |
| **Leaked Exports** | Research exports embed **recipient-salted HMAC surrogates** so leaked files/snippets can be traced back to the exact recipient export. | [services.py](backend/medshield/services.py) |
| **Audit Tampering** | Per-tenant SHA-256 hash chain (`h_n = SHA-256(h_{n-1} ‖ event)`) verified under lock; automatic PII log scrubbing before persistence. | [audit.py](backend/medshield/security/audit.py), [logscrub.py](backend/medshield/security/logscrub.py) |
| **Session & Web Security** | Signed JWTs in `HttpOnly`, `SameSite=Strict` cookies; double-submit CSRF tokens; strict `script-src 'self'` CSP; self-hosted Inter & JetBrains Mono fonts. | [app.py](backend/medshield/api/app.py), [auth.py](backend/medshield/security/auth.py) |

See [docs/security.md](docs/security.md) for full threat-model coverage and roadmap items.

---

## Quick Start

### Option 1: Local Setup (SQLite + Local Key File)

Prerequisites: **Python 3.12**, **Node.js**, **uv**, and **Tesseract OCR** (`eng` + `hin` language packs).

```bash
# 1. Install Python dependencies, spaCy model, and frontend packages
make setup

# 2. Install Tesseract OCR (macOS / Debian/Ubuntu)
make ocr-setup

# 3. Build the React console and start FastAPI on http://localhost:8000
make build
MEDSHIELD_SEED_DEMO=1 make api
```

Open **`http://localhost:8000`**.

### Option 2: Docker Compose (PostgreSQL RLS + Hardened Containers)

```bash
cp .env.example .env
# Generate MEDSHIELD_MASTER_KEY:
# python -c "import os,base64;print(base64.b64encode(os.urandom(32)).decode())"
# Set POSTGRES_PASSWORD, MEDSHIELD_DB_PASSWORD, and MEDSHIELD_MASTER_KEY in .env

docker compose up --build
# Optional: wrap data keys using HashiCorp Vault Transit
docker compose --profile vault up --build
```

### Demo Accounts & Self-Service Workspaces

* **Create your own workspace:** Click **Create workspace** on `/login` to start with a private, empty tenant (with an optional 1-click toggle in Settings to load/remove 6 synthetic sample records).
* **Pre-seeded demo hospital** (when `MEDSHIELD_SEED_DEMO=1`, password for all accounts: `MedShield@2026`):

| Email | Role | Best For Testing |
|---|---|---|
| `privacy@citycare.demo` | Privacy officer | Release approval, breach drill, leak tracing, team management |
| `reviewer@citycare.demo` | Privacy reviewer | Human-in-the-loop review queue & PDF bounding-box editing |
| `dr.mehta@citycare.demo` | Clinician | Uploading clinical documents & downloading approved exports |
| `auditor@citycare.demo` | Auditor | Hash-chained audit log verification & security alerts |
| `admin@citycare.demo` | Platform admin | User/role governance (**blocked** from reading patient content) |

---

## Verification & Tests

```bash
# Backend unit, security, and OCR/PDF tests (256 pass locally; 9 PostgreSQL/Neon tests require live PG env)
cd backend && ../.venv/bin/python -m pytest -rs

# Frontend TypeScript check, production build, and unit tests (23 pass)
cd frontend && npm run typecheck && npm run build && node --test tests/*.test.mjs
```

---

## Repository Structure

```text
├── backend/
│   ├── medshield/
│   │   ├── api/         # FastAPI app, routers (auth, workspaces, team, documents, review, security)
│   │   ├── core/        # Unicode normalization with offset maps, validators, Indic scripts & phonetics
│   │   ├── detection/   # 11-layer engine: patterns, anchors, gazetteer, spaCy NER, propagation, fusion
│   │   ├── formats/     # Text, CSV/XLSX profiling, JSON/FHIR R4, HL7 v2, PDF, OCR, handwriting, QR/faces
│   │   ├── protect/     # Purpose policies, HMAC surrogates, date shifting, true PDF redaction
│   │   ├── security/    # AES-256-GCM crypto, HKDF/Vault keys, RBAC, hash-chained audit, alerts, logscrub
│   │   ├── storage/     # SQLAlchemy models (PostgreSQL RLS / SQLite) & encrypted blob store
│   │   ├── verify/      # Keyed HMAC canaries & independent verification engine
│   │   ├── pipeline.py  # Detect -> Protect -> Verify -> Remediate pipeline
│   │   ├── services.py  # Fail-closed document lifecycle state machine
│   │   └── sandbox.py   # Isolated parser worker
│   ├── benchmark/       # Synthetic dataset generator, scorer & chart builder
│   └── tests/           # Backend & security regression suite
├── frontend/            # React 18 + TypeScript + Tailwind + Vite landing page & console
├── samples/             # Synthetic medical fixtures (TXT, CSV, PDF, PNG, HL7, FHIR JSON)
├── docs/                # Architecture, detection, security, API, compliance & benchmark docs
├── main.py              # Standalone experimental Secret Wards CLI adapter
└── docker-compose.yml   # Hardened multi-container stack with PostgreSQL RLS & optional Vault
```

---

## Documentation

* [Architecture Overview](ARCHITECTURE.md) — system contracts, trust boundaries, and lifecycle invariants
* [Detection Engine](docs/detection.md) — 11 layers, entity propagation, identifier catalogue, and handwriting handling
* [Security Model](docs/security.md) — assume-breach controls, key hierarchy, and breach drill
* [API Reference](docs/api.md) — endpoints, permissions, and contracts
* [Benchmark Methodology](docs/benchmark.md) — dataset design, ablations, and known limitations
* [Compliance Mapping](docs/compliance.md) — DPDP Act 2023, DPDP Rules 2025, ABDM, and HIPAA Safe Harbor
* [Demo Script](docs/demo-script.md) — 5-minute walkthrough and judge Q&A

---

## Honest Limitations & Notes

* Rule-based detection can have false negatives on unfamiliar layouts (such as unseen lab templates), which is why every output goes through independent verification and uncertain items route to human review.
* Handwriting is **protected by printed label regions**, not reliably read in cursive.
* All demo records and benchmark fixtures in this repository are **100% synthetic**—no real patient data is stored anywhere.
* [main.py](main.py) contains an experimental, non-submission-ready CLI adapter for the [Secret Wards Team Kit](https://github.com/Reinforce-SST/Secret-Wards-ToolKit).

---

<div align="center">

Built by **Yug Patel** · [GitHub (@Yug-dev0)](https://github.com/Yug-dev0) · `yug.dev04@gmail.com`

</div>
