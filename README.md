# Proyecto

Proyecto preparado para Claude Code con un pipeline de agentes UX/UI, skills y comandos.

## Contenido de `.claude/`

- `agents/`: pipeline de 14 agentes (orchestrator, research, ux, seo, usability, qa,
  design-system, accessibility, ui, architecture, wpo, dev, testing, security)
  y 3 agentes SEO (seo-auditor, content-strategist, competitor-analyzer).
- `commands/`: `/create-feature` (lanza el orchestrator) y comandos SEO
  (`/seo-check`, `/create-content`, `/keyword-cluster`, `/generate-schema`,
  `/create-topic`, `/translate-content`).
- `skills/`: skills de referencia del pipeline (ux-flow-patterns, component-library-base,
  aria-patterns, contrast-ratios, wcag-aaa-reference, heuristics-nielsen, react-patterns,
  web-performance-reference) y skills de diseño, UX y SEO.

## Cómo empezar

Abre el repositorio con Claude Code y ejecuta `/create-feature`. El orchestrator
avanza paso a paso y pide tu aprobación antes de pasar al siguiente agente.

## Estructura del código

La organización del código (monorepo con la web pública y el panel interno, paquetes compartidos,
convenciones de nombres y dónde va cada cosa) está en [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Arrancar la web y el panel en local (paso 11)

Requisitos: Node (versión de `.nvmrc`) y pnpm (`corepack enable`). Sin cuentas ni claves: sin las
variables de Supabase, la web usa datos de ejemplo marcados como "Ejemplo".

```bash
pnpm install
pnpm dev:web      # http://localhost:3000  (portada, /botas-de-futbol/ninos/, /producto/ejemplo-bota-multitacos-nino-modelo-a/)
pnpm dev:panel    # http://localhost:3001  (esqueleto: todo redirige a /login)
```

Comprobaciones: `pnpm typecheck`, `pnpm lint`, `pnpm check:brand`, `pnpm build`, `pnpm check:static`,
`pnpm check:budgets` (con la web en marcha: `pnpm --filter @repo/web start`) y
`DATABASE_URL=postgres://… pnpm db:check` (migraciones, seed y tests SQL en un Postgres local).
Con Supabase CLI y Docker: `supabase start` y `pnpm db:reset`. Detalle en `docs/pipeline/11-dev.md`.

## Pruebas (paso 12)

```bash
pnpm test             # unitarias y de componentes (Vitest + Testing Library)
pnpm test:coverage    # lo mismo con cobertura (informe en coverage/)
pnpm build && pnpm test:e2e   # recorridos y accesibilidad (Playwright + axe) sobre la web compilada
DATABASE_URL=postgres://… pnpm db:check   # base de datos: reglas de precio válido y de ofertas
```

Playwright necesita Chromium (`pnpm --filter @repo/web exec playwright install chromium` la
primera vez). Detalle y huecos en `docs/pipeline/12-testing.md`.
