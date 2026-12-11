# Procurement AI Academy — Agent Hub

Internal enterprise catalog and prompt hub built for the **Volkswagen Procurement Academy** (**Procurement AI Academy** division — Purchasing / **M-BZ** team initiative). It enables Purchasing teams to discover, inspect, and launch official Microsoft 365 Copilot Agents and curated Procurement Prompts securely inside the Volkswagen corporate tenant.

---

## Key Capabilities & Catalog Scope

- **12 Official M365 Copilot Agents:** Domain-classified assistants built by the Purchasing (M-BZ) team with **Purchasing Role / Track** quick filters (`Series & Sourcing`, `Spare Parts / Aftersales`, `Cost & FX Analysis`, `Governance & Productivity`).
- **139 Curated Procurement Prompts:** Trilingual prompt library with branded visual banners highlighting placeholder variables (`[...]`, `<...>`), **inline interactive variable filler**, one-click copy (populated or raw template), complexity tiers (`Basic` / `Intermediate` / `Advanced`), license tiers, and role-track filtering.
- **Trilingual Experience (`ES / EN / DE`):** Instant switching across Spanish, English, and German for navigation, domain taxonomies, agent cards, prompt templates, and M365 governance guidance.
- **M365 Launch Resilience:** Agent detail drawer shows verified corporate host indicators (`Teams` vs `M365 Copilot`), 1-click link copying, and inline fallback instructions for restricted corporate browsers.
- **Intent Search & Keyboard Shortcuts:** Press `⌘K` / `Ctrl+K` or `/` from anywhere to search agents by title, domain, capability, or intent keywords.
- **Pinned Favorites & Deep-Linking:** Pin favorites locally in `localStorage` and share deep links using `?agent=...`, `?domain=...`, `?track=...`, `?tab=...`, or `?admin=true`.
- **Offline PWA Support:** Bundles `@fontsource` typography locally (`DM Sans`, `Plus Jakarta Sans`, `JetBrains Mono`) and ships `manifest.webmanifest` + Service Worker (`sw.js`) so the catalog stays searchable offline.

---

## Architecture & Data Privacy (Zero-Backend)

This application uses a **100% client-side, zero-backend static JSON architecture**:

- **Modular Static Source of Truth & Lazy Prompt Loading:** The 12 official agents live in `src/data/agents.json` for fast initial load, while the 139 curated prompts live in `src/data/prompts.json` and load lazily on demand (when opening **Prompts**, pressing `⌘K` / `Ctrl+K`, opening Guided Helper, or opening Studio). `src/data/catalog.json` stays automatically synchronized via `scripts/sync-catalog.mjs`.
- **Zero Corporate Data Egress:** No backend server, external database, Google Fonts network request, telemetry endpoint, or third-party AI API is connected. Preferences remain exclusively inside browser `localStorage`.
- **Strict CSP & Corporate Host Allowlist:** `index.html` enforces a `<meta http-equiv="Content-Security-Policy">` blocking untrusted external origins, and `src/utils/urlPolicy.ts` restricts all agent launch links to `https://` URLs on approved hosts (`teams.microsoft.com`, `m365.cloud.microsoft`, `copilot.microsoft.com`, `*.vw.com.mx`).

---

## Enterprise Access & M365 Governance

Launching any Copilot Agent redirects to Microsoft 365 (`m365.cloud.microsoft`) or Microsoft Teams inside the Volkswagen corporate environment:

- **Corporate Identity Required:** Users must be signed into an active `@vw.com.mx` account (or authorized Volkswagen Group Microsoft 365 tenant). External accounts cannot authenticate.
- **License Tiers:**
  - **`Copilot 365 (Premium)`** — Required for agents integrated with Outlook, Excel, Teams, SharePoint, and internal files (10 of 12 official agents).
  - **`Copilot Chat`** — Included with active corporate M365 accounts for general drafting, analysis, and compatible prompts (2 of 12 official agents).

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8 (`base: './'` for root or subpath deployment)
- **Styling:** Tailwind CSS v4 + custom Neomorphic / Liquid Glass utility tokens
- **Icons & Motion:** `lucide-react` + `motion` (with `prefers-reduced-motion` support)
- **Unit Testing:** Node native test runner (`node:test`) executed via `tsx`

---

## Local Development

### Prerequisites

- **Node.js 20+** and **npm**

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local development server on http://localhost:3000
npm run dev

# 3. Validate catalog JSON schema, assets, and corporate host allowlist
npm run catalog:validate

# 4. Sync a CSV spreadsheet into src/data/catalog.json (supports --dry-run)
npm run catalog:sync -- ./path/to/update.csv --dry-run

# 5. Type-check TypeScript & run unit tests
npm run lint
npm test

# 6. Build static production bundle into dist/ (includes PWA sw.js precache)
npm run build

# 7. Preview the production dist/ bundle locally
npm run preview
```

---

## Deploying to GitHub Pages (`gh-pages`)

The repository is pre-configured to deploy cleanly to any GitHub Pages URL (`https://<username>.github.io/<repo-name>/`) or custom domain without broken asset paths or 404 routing errors:

- `vite.config.ts` sets `base: process.env.VITE_BASE_PATH || './'`, and all public logos/banners resolve dynamically via `resolvePublicAssetUrl(...)` and `./assets/...` relative paths.
- `public/404.html` handles unmatched subpaths on static hosting and redirects cleanly back to the repository root while preserving query parameters (`?agent=...`, `?domain=...`, `?tab=...`, `?admin=true`).

### Option A: Automated Deployment via GitHub Actions (Recommended)

A ready-to-use workflow is included at `.github/workflows/deploy.yml`.

1. Push the repository to GitHub with `main` as your default branch.
2. Open your GitHub repository **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Pull requests touching catalog or source files run CI validation (`npm run catalog:validate`, `npm run lint`, `npm test`, `npm run build`), and every push to `main` (or manual trigger via **Actions → Deploy to GitHub Pages → Run workflow**) builds and deploys `./dist` via `actions/deploy-pages@v4`.

### Option B: Manual CLI Publish (`gh-pages` branch)

```bash
# Runs `npm run build` automatically via predeploy, then publishes dist/ to the gh-pages branch
npm run deploy
```

> **Note:** If you use Option B, set **Settings → Pages → Source** to **Deploy from a branch** (`gh-pages` / `(root)`). If you want a root-absolute subpath build instead of `./`, pass `VITE_BASE_PATH=/<repo-name>/ npm run build`.

---

## Catalog Maintenance Guide

Academy coordinators can update the catalog in two ways without writing application code:

### 1. Direct JSON Update (`src/data/agents.json`, `src/data/prompts.json`, or `src/data/catalog.json`)

Add or update entries in `src/data/agents.json` (the 12+ agents), `src/data/prompts.json` (139+ prompts), or `src/data/catalog.json`:

- **Agent entry fields:** `id`, `code`, `domainKey`, `domain` (`es`/`en`/`de`), `categoryKey`, `category` (`es`/`en`/`de`), `title` (`es`/`en`/`de`), `shortDescription` (`es`/`en`/`de`), `fullDescription` (`es`/`en`/`de`), `samplePrompts` (`es`/`en`/`de` string arrays), `license` (`"Copilot 365 (Premium)"` | `"Copilot Chat"`), `contact`, `url` (strictly `https://`), `launcherType` (`"m365"` | `"teams"`), `imageUrl`, `artworkTheme`, `accentColor`, and `keywords`.
- **Prompt entry fields:** `id`, `code`, `domainKey`, `categoryRaw`, `category` (`es`/`en`/`de`), `title` (`es`/`en`/`de`), `promptText` (`es`/`en`/`de`), `contextTip` (`es`/`en`/`de`), `recommendedTool`, `complexity` (`"basic"` | `"intermediate"` | `"advanced"`), `artworkTheme`, `accentColor`, and `author`.

Commit changes and run `npm run catalog:validate && npm test && npm run lint && npm run build` (or push to `main` to trigger GitHub Actions).

### 2. Automated CSV-to-JSON & Parity CLI (`scripts/sync-catalog.mjs`)

Maintainers can validate schema parity across `agents.json`, `prompts.json`, and `catalog.json` or upsert rows from an Academy spreadsheet using Zod schema checks:

```bash
npm run catalog:validate
npm run catalog:sync -- ./updates.csv --type prompts --dry-run
npm run catalog:sync -- ./updates.csv --type prompts
```

### 3. Agile GitHub Issue Intake (`.github/ISSUE_TEMPLATE/new-agent.yml`)

Team members without repository write access can submit a new agent directly from GitHub Issues using the structured **New Copilot Agent Submission** form (`.github/ISSUE_TEMPLATE/new-agent.yml`) or generate a pre-filled submission link inside **Catalog Studio**.

### 4. Password-Protected Catalog Studio (`?page=studio`)

Regular users never see maintainer controls in the UI. Academy maintainers can open the dedicated **Catalog Studio** page via:

- **Direct URL:** Append `?page=studio` (or `?admin=true`) to the URL
- **Keyboard shortcut:** `Ctrl + Shift + E` (Windows/Linux) or `Cmd + Shift + E` (macOS)
- **Emblem gesture:** 5 rapid clicks on the **Procurement AI Academy** header or footer logo

#### Setting Up Maintainer Authentication (`VITE_ADMIN_HASH`)

Catalog Studio never ships with a hardcoded or plaintext password. It verifies your passphrase client-side via Web Crypto (`crypto.subtle.digest('SHA-256', ...)`) against a salted hash configured in `VITE_ADMIN_HASH` (format `<salt>:<sha256hex>`), enforcing progressive cooldown timers after 3 failed attempts:

```bash
# Generate a salted SHA-256 hash without writing your password to disk
node -e "const c=require('crypto'),s=c.randomBytes(12).toString('hex'),h=c.createHash('sha256').update(s+':'+process.argv[1]).digest('hex');console.log(s+':'+h)" "YOUR_STRONG_PASSPHRASE"
```

1. For local development, copy the output into `.env.local` as `VITE_ADMIN_HASH="<salt>:<hash>"`.
2. For GitHub Pages deployments, add `VITE_ADMIN_HASH` under **Repository Settings → Secrets and variables → Actions** (`secrets.VITE_ADMIN_HASH` or `vars.VITE_ADMIN_HASH`). `.github/workflows/deploy.yml` injects it automatically during `npm run build`.
3. If `VITE_ADMIN_HASH` is unset in a local preview, Catalog Studio offers a first-run browser session setup to create a temporary salted SHA-256 hash in `sessionStorage` and prints the `VITE_ADMIN_HASH` value to copy into your repository settings.

#### URL-First 4-Step Wizard & Publishing Updates

Inside Catalog Studio, maintainers can onboard a new agent in **4 guided steps**:

1. **Step 1 — URL & Verification:** Paste the Teams or M365 Copilot link; Studio inspects the host, detects `Teams` vs `M365`, extracts `titleId`/`threadId`, and suggests the next `AG-XX` code.
2. **Step 2 — Name & Role (1 Language):** Author the title, short description, and sample prompt in a single base language (`ES`, `EN`, or `DE`)—with optional collapsible translations—eliminating mandatory 3-language duplication.
3. **Step 3 — Domain, Category & Style:** Assign domain, category, license tier, artwork theme, accent color, and search keywords.
4. **Step 4 — Review & Publish:** Preview locally in `localStorage`, copy/download JSON, open a **pre-filled GitHub Issue (no PAT required)** via `.github/ISSUE_TEMPLATE/new-agent.yml`, or publish directly via GitHub REST API with a session-only Fine-Grained PAT.

