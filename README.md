# Procurement AI Academy — Agent Hub

Internal enterprise catalog and prompt hub built for the **Volkswagen Procurement Academy** (**Procurement AI Academy** division — Purchasing / **M-BZ** team initiative). It enables Purchasing teams to discover, inspect, and launch official Microsoft 365 Copilot Agents and curated Procurement Prompts securely inside the Volkswagen corporate tenant.

---

## Key Capabilities & Catalog Scope

- **12 Official M365 Copilot Agents:** Domain-classified assistants built by the Purchasing (M-BZ) team across Productivity & Collaboration, Sourcing & Evaluation, Cost Analysis, Market Intelligence, Data Infrastructure, Document Systems, and Knowledge Management.
- **139 Curated Procurement Prompts:** Trilingual prompt library with branded visual banners highlighting placeholder variables (`[...]`, `<...>`), one-click copy, complexity tiers (`Basic` / `Intermediate` / `Advanced`), license requirements, and domain/category filtering.
- **Trilingual Experience (`ES / EN / DE`):** Instant switching across Spanish, English, and German for navigation, domain taxonomies, agent cards, prompt templates, and M365 governance guidance.
- **Intent Search & Keyboard Shortcuts:** Press `⌘K` / `Ctrl+K` or `/` from anywhere to search agents by title, domain, capability, or intent keywords.
- **Pinned Favorites (`localStorage`):** Pin frequently used agents locally in your browser for quick access at the top of the catalog grid.
- **Deep-Linking via URL Query Parameters:** Share pre-filtered views and direct agent cards using query parameters such as `?agent=popeye`, `?domain=knowledge-management`, `?tab=prompts`, `?tab=governance`, or `?admin=true`.
- **Liquid Glass & Neomorphic UI + OS-Synced Theme:** Floating pill liquid-glass navigation bar with soft extruded/inset neomorphic cards and automatic OS color-scheme detection across **Claro (Light)** and **Oscuro (Dark)** modes.

---

## Architecture & Data Privacy (Zero-Backend)

This application uses a **100% client-side, zero-backend static JSON architecture**:

- **Static Source of Truth:** All agents and prompts live in `src/data/catalog.json` and are bundled directly into static HTML/JS/CSS artifacts at build time.
- **Zero Corporate Data Egress:** No backend server, external database, telemetry endpoint, or third-party AI API is connected. Preferences (language, theme, pinned agent IDs, and local Catalog Studio drafts) remain exclusively inside browser `localStorage`.
- **URL & Import Hardening:** Every external agent link is validated against strict `https://` protocol checks (`isValidHttpsUrl`), imported JSON/CSV payloads pass through `sanitizeCatalogData`, and external links open with `rel="noopener noreferrer"`.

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

# 3. Type-check TypeScript
npm run lint

# 4. Run catalog, URL, and security hardening unit tests
npm test

# 5. Build static production bundle into dist/
npm run build

# 6. Preview the production dist/ bundle locally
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
4. Every push to `main` (or manual trigger via **Actions → Deploy to GitHub Pages → Run workflow**) automatically runs `npm ci`, `npm run lint`, `npm test`, `npm run build`, and deploys `./dist` via `actions/deploy-pages@v4`.

### Option B: Manual CLI Publish (`gh-pages` branch)

```bash
# Runs `npm run build` automatically via predeploy, then publishes dist/ to the gh-pages branch
npm run deploy
```

> **Note:** If you use Option B, set **Settings → Pages → Source** to **Deploy from a branch** (`gh-pages` / `(root)`). If you want a root-absolute subpath build instead of `./`, pass `VITE_BASE_PATH=/<repo-name>/ npm run build`.

---

## Catalog Maintenance Guide

Academy coordinators can update the catalog in two ways without writing application code:

### 1. Direct JSON Update (`src/data/catalog.json`)

Add or update entries in `catalog.json` inside `agents` or `prompts`:

- **Agent entry fields:** `id`, `domainKey`, `domain` (`es`/`en`/`de`), `categoryKey`, `category` (`es`/`en`/`de`), `title` (`es`/`en`/`de`), `shortDescription` (`es`/`en`/`de`), `fullDescription` (`es`/`en`/`de`), `samplePrompts` (`es`/`en`/`de` string arrays), `license` (`"Copilot 365 (Premium)"` | `"Copilot Chat"`), `contact`, `url` (strictly `https://`), `launcherType` (`"m365"` | `"teams"`), `imageUrl`, `artworkTheme`, `accentColor`, and `keywords`.
- **Prompt entry fields:** `id`, `code`, `domainKey`, `categoryRaw`, `category` (`es`/`en`/`de`), `title` (`es`/`en`/`de`), `promptText` (`es`/`en`/`de`), `contextTip` (`es`/`en`/`de`), `recommendedTool`, `complexity` (`"basic"` | `"intermediate"` | `"advanced"`), `artworkTheme`, `accentColor`, and `author`.

Commit changes and run `npm test && npm run lint && npm run build` (or push to `main` to trigger GitHub Actions).

### 2. Stealth Catalog Studio (Client-Side Preview & Export)

Regular users never see maintainer controls in the UI. Academy maintainers can unlock the **Catalog Studio** modal locally via:

- **Keyboard shortcut:** `Ctrl + Shift + E` (Windows/Linux) or `Cmd + Shift + E` (macOS)
- **Emblem gesture:** 5 rapid clicks on the **Procurement AI Academy** header or footer logo
- **Deep link:** Append `?admin=true` to the URL

Inside Catalog Studio, you can add new agents or prompts with live card/banner previews, paste JSON or upload CSV batches, preview changes locally in `localStorage`, and download an updated `catalog.json` ready to commit to `src/data/catalog.json`.

---

## Roadmap & Architectural Recommendations

Planned high-impact enhancements for future releases:

### Security & Enterprise Governance
- **Strict Content Security Policy (CSP):** Configure a `<meta http-equiv="Content-Security-Policy">` (or hosting response headers) restricting `script-src`, `img-src`, and `font-src` (including self-hosting Google Fonts for zero external font requests inside restricted corporate networks).
- **M365 Domain Allowlisting:** Add an enterprise host allowlist validator (`m365.cloud.microsoft`, `teams.microsoft.com`, `copilot.microsoft.com`, `*.vw.com.mx`) in `catalogLogic.ts` and CI tests so untrusted external redirects cannot be introduced into `catalog.json`.
- **Privacy-Preserving Adoption Insights:** If usage metrics are later needed, aggregate anonymous local counters or opt-in internal VW telemetry without logging prompt text or user identities.

### UX & Adoption for Purchasing Teams
- **Interactive Prompt Variable Filler:** Allow buyers to type values directly into `[Supplier]`, `[Part Number]`, or `<filename.pdf>` placeholders inside a prompt card before clicking **Copy** so prompts are ready to paste into Copilot with zero manual editing.
- **Role-Based Onboarding Journeys:** Add curated guided views for **Series Buyers**, **Spare Parts / Aftersales**, **Cost Engineering**, and **Supplier Risk** roles.
- **Teams & M365 Launch Resilience:** Provide an inline pre-launch fallback modal if an enterprise browser blocks Teams protocol handoffs or session cookies.

### Maintainability & Performance
- **Automated CSV-to-JSON Sync Script (`scripts/sync-catalog.mjs`):** Provide a CLI script with Zod schema validation to convert official Academy spreadsheets directly into `src/data/catalog.json` with deterministic IDs and duplicate detection.
- **PWA Offline Mode:** Register a lightweight service worker and Web App Manifest so the full 12-agent + 139-prompt catalog remains searchable offline during travel or plant visits.
- **Schema & Link Integrity CI Gate:** Enforce strict JSON schema validation and automated broken-asset checks in `.github/workflows/deploy.yml` on every pull request.
