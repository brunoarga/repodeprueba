# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Antigravity (apoyado en las reglas de `AGENTS.md` y en la skill `diseno-api-rest-incremental` de `.agents/skills/`, además de crear las skills específicas `nuevo-endpoint`, `debug-error` y `refactor-seguro`).

## Cadena de prompts

### Paso 1 · Modelo de datos
- **Prompt**: Diseñar el modelo de datos para la API de pedidos de Feria Andina (entidades `cooperativas`, `productos` y `pedidos` con sus relaciones) tomando como base el esquema SQLite existente en `api/src/db.ts` y las restricciones de `AGENTS.md`, sin pasar al siguiente paso hasta aprobarlo.
- **Qué revisé**: Que la tabla `productos` mantuviera intactas sus columnas actuales (`id`, `cooperativa_id`, `nombre`, `precio`, `stock`, `costo_interno`, `notas_privadas`), que los precios siguieran siendo enteros en ARS, que se separaran columnas públicas de internas y que existiera una tabla intermedia (`pedido_items`) para soportar múltiples productos por pedido.
- **Qué corregí y por qué**: Se validó incluir `PRAGMA foreign_keys = ON;`, `UNIQUE (pedido_id, producto_id)` en `pedido_items`, snapshot de `precio_unitario` calculado en el servidor (para que futuros cambios de precio no alteren pedidos históricos) y un ciclo de vida cerrado de 5 estados (`pendiente`, `confirmado`, `preparando`, `entregado`, `cancelado`). No hizo falta rechazar el esquema propuesto; quedó aprobado como base del Paso 2.

### Paso 2 · Contrato de endpoints
- **Prompt**: Con base en el modelo de datos aprobado en el Paso 1, definir el contrato completo de endpoints (método, ruta, params/query, body, respuestas exitosas y códigos de error) para crear un pedido, consultarlo y cambiar su estado.
- **Qué revisé**: Coherencia con la ruta existente `/api/productos` (`/api/pedidos`), nombres de campos en `camelCase`, formato uniforme de error `{ "error": string }`, uso correcto de códigos HTTP (`201` al crear, `200` al consultar/actualizar, `400`/`404`/`409` en errores) y paginación acotada de a 20 registros con `ORDER BY id ASC` en el listado.
- **Qué corregí y por qué**: Se verificó que el cliente nunca envíe `precioUnitario` ni `total` en `POST /api/pedidos` (solo `productoId` y `cantidad`) y que `PATCH /api/pedidos/:id/estado` devuelva tanto `estadoAnterior` como `estado` para facilitar auditoría y tests. Quedó aprobado sin cambios adicionales.

### Paso 3 · Estructura en Express
- **Prompt**: A partir del contrato aprobado en el Paso 2, definir la estructura de carpetas en Express (`routes`, `validators`, `controllers`, `services`, `repositories` y `middlewares`) integrada con el proyecto actual en `api/src/` sin romper `productos/` ni agregar dependencias externas.
- **Qué revisé**: Que el módulo existente `api/src/productos/` se mantuviera intacto, que las responsabilidades no se mezclaran (validación antes de consultar la BD, lógica de negocio y transacciones únicamente en `services/`, SQL parametrizado exclusivamente en `repositories/`) y que existiera un middleware centralizado de errores (`error.middleware.ts`).
- **Qué corregí y por qué**: Se confirmó organizar las carpetas por capas dentro de `api/src/pedidos/` para respetar la modularidad por dominio que ya tiene `api/src/productos/` y a la vez cumplir con la separación explícita de rutas, controladores, servicios y validaciones.

### Paso 4 · Validaciones y errores
- **Prompt**: Con base en los 3 pasos aprobados, detallar la matriz completa de validaciones por endpoint (en qué capa ocurre cada chequeo, condición válida, código HTTP y mensaje de error) y la tabla de transiciones de estado permitidas, para consolidar todo en `docs/api-pedidos.md`.
- **Qué revisé**: Que todas las validaciones de formato/tipo respondan `400` en `validators/` antes de tocar SQLite (incluyendo JSON malformado en `express.json()`), que las entidades faltantes respondan `404`, que las reglas de negocio (producto de otra cooperativa, stock insuficiente, transición de estado inválida) respondan `409`, y que los errores inesperados respondan `500` sin filtrar detalles internos.
- **Qué corregí y por qué**: Se revisó explícitamente el efecto en el stock al cancelar un pedido (`pendiente`, `confirmado` o `preparando` → `cancelado` restaura stock; `entregado` y `cancelado` son estados finales y devuelven `409`). Con todo aprobado, se consolidó el diseño final en `docs/api-pedidos.md`.

## Una decisión que tomó el equipo (y no la IA)
El equipo decidió **enfocar el trabajo por fases verificables con aprobación manual en cada paso** en lugar de pedir el diseño y el código en un solo prompt, y **mantener el proyecto sin librerías de validación externas** (como Zod o Joi) para respetar `AGENTS.md` y trabajar con TypeScript estricto (`unknown` + *narrowing*). Además, se decidió **no modificar el contrato ni los archivos actuales de `api/src/productos/`** y aislar toda la nueva arquitectura por capas dentro de `api/src/pedidos/`, reduciendo el riesgo de regresiones antes de la clase en vivo 2.

## Qué skill usaría más y por qué
La skill que más usaría en el día a día del proyecto es **`nuevo-endpoint`** (`.agents/skills/nuevo-endpoint/SKILL.md`), porque combina en un solo flujo las reglas críticas de `AGENTS.md` (TypeScript estricto sin `any`, SQLite parametrizado sin `SELECT *`, validación previa con `{ error }`, paginación determinista y tests con Supertest) junto con un **ejemplo *few-shot* real tomado de `api/src/productos/`**. Eso reduce drásticamente el tiempo de revisión cuando pasemos el diseño de `docs/api-pedidos.md` a código en la clase en vivo 2 y evita inconsistencias de estilo entre módulos.
