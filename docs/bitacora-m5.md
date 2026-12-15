# Bitácora M5 · Automatización del ciclo de desarrollo

## Documentación e instalación en limpio
- **Archivos creados/actualizados**: `README.md` y `.env.example` (commit `a76b57a`, mergeado en PR #3 `5552d78`).
- **Qué se marcó como `⚠️ COMPLETAR`**: URL de despliegue en producción (no existe entorno productivo configurado todavía).
- **Prueba de instalación en limpio**:
  - Se clonó el repositorio en un directorio temporal vacío y se ejecutaron exactamente los comandos del `README.md`:
    - `npm --prefix api ci` (151 paquetes) → `npm --prefix api run build` (`tsc --noEmit`) → `npm --prefix api test` (**16/16 en verde**).
    - `npm --prefix web ci` (170 paquetes) → `npm --prefix web run build` (`tsc --noEmit && vite build`) → `npm --prefix web test` (**2/2 en verde**).
  - **Resultado**: 0 fallos; cualquier integrante puede levantar y validar el proyecto desde cero siguiendo el `README.md`.

## Contrato OpenAPI (`docs/openapi.yaml`)
- Se generó `docs/openapi.yaml` (OpenAPI 3.0.3) inspeccionando el código fuente real de `api/src/app.ts`, `api/src/productos/` y `api/src/pedidos/`.
- **Discrepancias encontradas entre el diseño previo (`docs/api-pedidos.md`) y el código real (sincronizadas en `docs/openapi.yaml`)**:
  1. **Estados del pedido**: el diseño listaba 5 estados (`pendiente`, `confirmado`, `preparando`, `entregado`, `cancelado`), mientras que el código real (`db.ts` y `pedidos.types.ts`) usa 3 (`recibido`, `preparado`, `entregado`).
  2. **Campo `actualizadoEn`**: figuraba en el diseño, pero la tabla `pedidos` y `PedidoRespuesta` solo exponen `creadoEn`.
  3. **Producto de otra cooperativa**: el diseño indicaba `409 Conflict`, pero el código real (tras el fix OWASP A01:2025 `74d4e74`) devuelve `403 Forbidden`.
  4. **Rutas aún no implementadas**: `GET /api/pedidos` (listado) y `PATCH /api/pedidos/:id/estado` no existen todavía en `pedidos.router.ts`, por lo que quedaron fuera de `docs/openapi.yaml` hasta su implementación.

## Changelog y convenciones
- **`CHANGELOG.md`** (commit `58ab24e`): estructurado bajo **Keep a Changelog** (`[Unreleased]`, `[0.2.0]` y `[0.1.0]`).
- **Justificación SemVer (`0.2.0` — `MINOR`)**: incorpora funcionalidad retrocompatible (`POST /api/pedidos`, `GET /api/pedidos/:id`, `docs/openapi.yaml`, `.env.example` y endurecimiento de CI) junto con correcciones de seguridad sin romper el contrato público de `GET /api/productos`.
- **Commits en Conventional Commits**: `a76b57a` (`docs:`), `58ab24e` (`docs:`), `56294a8` (`ci:`), `29b797b` (`test:`), `c1a2444` (`Revert`).

## Pipeline de CI (`.github/workflows/ci.yml`)
- **Cambios aplicados** (commit `56294a8`):
  - Disparadores: `pull_request` y `push` sobre `main`.
  - Permisos mínimos explícitos: `permissions: contents: read`.
  - Acciones oficiales actualizadas a sus últimas majors estables verificadas: `actions/checkout@v7` y `actions/setup-node@v7` (Node 22 con caché de `npm`).
  - Instalación determinística (`npm ci`) + `npm run build` (`tsc --noEmit` / `vite build`) + `npm test`, sin `|| true` ni ocultamiento de errores.
- **Prueba de fuego del pipeline (rojo → verde)**:
  - ❌ **Ejecución en rojo** (commit `29b797b`, rompiendo a propósito el test de límite exacto de stock en `api/src/pedidos/pedidos.reglas.test.ts`):
    https://github.com/brunoarga/repodeprueba/actions/runs/49438412493/job/152181282174
  - ✅ **Ejecución en verde** (commit `c1a2444`, tras revertir con `git revert 29b797b`):
    https://github.com/brunoarga/repodeprueba/actions/runs/49438795338
