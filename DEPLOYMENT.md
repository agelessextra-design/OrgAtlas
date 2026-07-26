# OrgAtlas deployment and operator handoff

## Canonical locations

- **Live application:** <https://orgatlas.cityaipolicy.org>
- **Source repository:** <https://github.com/agelessextra-design/OrgAtlas>
- **Cloudflare preview:** <https://orgatlas.agelessextra.workers.dev>
- **Cloudflare Worker name:** `orgatlas`
- **Custom domain:** `orgatlas.cityaipolicy.org`
- **Local project:** `/Users/Hermes/parks-admin-toolkit-research/civic-canopy`

The repository is MIT licensed. All people, contact details, policies, requests, and scenarios are synthetic.

## What the live site can do

### Route a municipal request

OrgAtlas accepts a plain-language request and ranks responsible roles using the deterministic `route-v1` algorithm. The result includes:

- the responsible person and role;
- the documented approval boundary;
- continuity coverage when the primary contact is unavailable;
- matched responsibility evidence and an explainable reason;
- alternative routes when evidence overlaps.

No AI model or external LLM is called at runtime.

### Stop active emergencies

Requests describing an active emergency are kept out of the normal administrative routing queue. The live API returns the explicit `active-emergency` fallback and the UI directs users to established emergency procedures.

### Search the organization

The directory searches all 75 synthetic people and role evidence. Users can filter results, open profiles, inspect reporting context, and read complete position descriptions.

### Navigate the organization map

The visual organization map and accessible tree represent the same exact hierarchy:

- 1 Director;
- 1 Assistant Director/COO;
- 6 Senior Managers;
- 12 Division Heads;
- 55 Supervisors.

The map exposes reporting context without inferring approval authority from the reporting chain.

### Practice request-routing decisions

The practice inbox contains 55 scenarios, one for every Supervisor. A user can select a responsible role and approval authority, write a rationale, and compare the decision with the documented model route. Answers remain hidden until comparison.

### Accessibility and device support

The application includes keyboard navigation, a skip link, reduced-motion support, forced-color support, accessible organization-tree navigation, responsive layouts down to 320 px, print-ready position descriptions, and optional ambience that is off by default.

## Runtime architecture

OrgAtlas is deployed as one Cloudflare Worker with static assets and API behavior on the same origin.

- `apps/api/src/worker.ts` implements the Worker-native API adapter.
- `apps/web/dist` contains the built React application.
- `wrangler.jsonc` binds the static assets and routes `/api/*` through the Worker.
- SPA fallback preserves direct browser access to routes such as `/people/P001`.
- Canonical JSON is bundled into the server-side Worker, not exposed as a standalone browser asset.

The conventional Fastify server remains available for local and self-hosted Node deployments.

## Live API

The Worker serves the versioned API at `/api/v1`:

- `GET /health`
- `GET /people`
- `GET /people/:personId`
- `GET /divisions`
- `GET /divisions/:divisionId`
- `GET /org`
- `POST /routing`
- `GET /scenarios`
- `GET /scenarios/:scenarioId`
- `POST /scenarios/:scenarioId/reveal`

Example health check:

```bash
curl -fsS https://orgatlas.cityaipolicy.org/api/v1/health
```

## Validation baseline

The deployed release was validated with:

- canonical data validation: 75 people, 12 divisions, 55 scenarios;
- 54 unit, domain, API, and UI tests;
- strict TypeScript checking;
- ESLint with zero warnings;
- production build and bundle-budget checks;
- 88 Playwright checks across Chromium, Firefox, WebKit, and mobile Chromium;
- live DNS, TLS, homepage, SPA deep-link, API, routing, and browser-console checks.

## Deploying an update

Requirements: Node 22+, npm 10+, Wrangler authentication with least-privilege Cloudflare access.

```bash
npm ci
npm run verify
npm run test:e2e
npm run deploy:check
npm run deploy:preview
```

`npm run deploy:preview` builds and deploys the Worker defined by `wrangler.jsonc`. Despite the script's historical name, the checked-in Wrangler configuration also updates the attached custom domain.

The deployment credential must remain outside the repository. The current architecture needs:

- account scope: Workers Scripts — Edit;
- `cityaipolicy.org` zone scope: DNS — Edit, Workers Routes — Edit, Zone Settings — Edit.

Cloudflare Pages is not used by the deployed architecture.

## Safety boundaries

- No runtime AI or LLM calls.
- No real employee or resident data.
- No inferred approval authority.
- Explicit `null` approvers remain null.
- Continuity coverage does not transfer approval rights.
- Active emergencies do not enter the administrative queue.
- Human review remains required for approvals, safety, emergencies, eligibility, staffing, finance, policy, and official communications.
- No Cloudflare, GitHub, or other credential is stored in this repository.
