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
