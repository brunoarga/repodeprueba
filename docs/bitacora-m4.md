# Bitácora M4 · Calidad antes del deploy

## Tests
- **Regla elegida**: Validación de stock y cálculo de totales al crear pedidos (`validarStockDisponible` y `calcularResumenPedido` en `api/src/pedidos/pedidos.reglas.ts`, más `POST /pedidos` en `api/src/pedidos/pedidos.router.ts` y `api/src/pedidos/pedidos.repository.ts`, commit `c3c0c7a`).
- **Casos borde de la IA (✅ validados / ❌ descartados)**:
  - ✅ Cantidad exactamente igual al stock disponible (`stock = 5, cantidad = 5` → válido, stock restante `0`).
  - ✅ Cantidad supera el stock disponible por 1 unidad (`stock = 5, cantidad = 6` → `409 Conflict`).
  - ✅ Producto con stock en `0` (`stock = 0, cantidad = 1` → `409 Conflict`).
  - ✅ Cantidad `0`, negativa (`-3`), decimal (`1.5`) o `NaN` → `400 Bad Request`.
  - ✅ `productoId` duplicado dentro del mismo array `items` → `400 Bad Request`.
  - ✅ Múltiples ítems con fallo de stock en el segundo ítem → `409 Conflict` y rollback completo en SQLite (no se descuenta el primer ítem ni se inserta el pedido).
  - ✅ Transiciones de estado del pedido (`recibido → preparado → entregado` válidas; saltos o retrocesos rechazados).
  - ❌ Cantidades en fracciones de kilogramo (ej. `0.25 kg`): descartado porque el dominio trabaja exclusivamente con unidades enteras (`INTEGER`) y precios enteros en ARS.
  - ❌ Cupones/descuentos porcentuales acumulables: descartado porque no forman parte del alcance del MVP de Feria Andina.
  - ❌ Pago rechazado por pasarela externa: descartado porque los pagos en línea están explícitamente fuera de alcance.
- **Qué mostró la cobertura**:
  - Al ejecutar `npm --prefix api test -- --coverage`, Vitest informó `MISSING DEPENDENCY: Cannot find dependency '@vitest/coverage-v8'` (no se instaló para respetar la regla de `AGENTS.md` de no agregar dependencias externas sin aprobación).
  - En la revisión de ramas y funciones sobre `api/src/`, quedaron sin cubrir tras el Paso 1:
    - `api/src/db.ts`: `poblarProductosEjemplo` (solo corre al levantar `server.ts`).
    - `api/src/pedidos/pedidos.router.ts`: rutas de `GET /pedidos/:id` (`400`, `404`, `200`) y rama `catch` de error inesperado `500`.
    - `api/src/pedidos/pedidos.repository.ts`: `obtenerPedidoPorId` y la rama defensiva `Number(descuento.changes) !== 1`.
    - `api/src/pedidos/pedidos.reglas.ts`: rama `stockDisponible < 0`, `productoId < 1` y `404` producto inexistente en `calcularResumenPedido`.

## Refactors
| Smell | Archivo | Commit |
|---|---|---|
| Números mágicos (`2`, `120`, `3`, `150`, `1`, `50`) y función larga `validarCrearPedidoBody` con múltiples responsabilidades → extraídos `LIMITES_PEDIDO`, `validarTextoEnRango` y `validarItemsPedido` | `api/src/pedidos/pedidos.router.ts` | `34ca4bd` |
| Código duplicado de validación de enteros positivos (`/^[1-9]\d*$/`) repetido entre routers → unificado en helper compartido `parsearEnteroPositivo` | `api/src/validacion.ts`, `api/src/productos/productos.router.ts`, `api/src/pedidos/pedidos.router.ts` | `c6f1e45` |

## Code review (PR: https://github.com/brunoarga/repodeprueba/pull/1)
*(Referencia auditada en el repositorio: PR #1 `cbeb32f` — `Merge pull request #1 from brunoarga/prueba` y módulo de catálogo `b26cbaa` en `api/src/productos/` y `web/src/catalogo/`).*

| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| En `docs/api-pedidos.md` (incluido en el PR #1) se definieron 5 estados (`pendiente`, `confirmado`, `preparando`, `entregado`, `cancelado`), pero el MVP acordado usa el flujo `recibido → preparado → entregado`. | 🟢 correcto | Alinear el contrato documental con el código evita inconsistencias entre tests, back-end y front-end. |
| En `web/src/catalogo/catalogoSlice.ts`, `cargarProductos` no cancela una petición anterior si cambia `cooperativaId` rápido (posible *race condition*). | 🟡 discutible | Es un buen punto si el usuario cambia de cooperativa rápidamente; hoy `cooperativaId={1}` está fijo en `App.tsx`, por lo que no genera bug inmediato pero conviene usar `signal` de `AbortController` cuando se agregue el selector de cooperativa. |
| En `api/src/productos/productos.repository.ts` debería reemplazarse `node:sqlite` por un ORM como Prisma para evitar inyección SQL. | 🔴 incorrecto | El proyecto ya usa consultas 100 % parametrizadas (`?`) sin `SELECT *` y `AGENTS.md` prohíbe agregar dependencias externas innecesarias. |
| En `api/src/app.ts` faltaba un middleware global de manejo de errores para interceptar `SyntaxError` de `express.json()` y devolver `{ error: string }` en vez de HTML por defecto de Express. | 🟢 correcto | Cumple el formato uniforme `{ error: string }` de `AGENTS.md` y evita filtrar detalles internos del parser ante payloads malformados. |

- Mi observación: [COMPLETAR CON MI OBSERVACIÓN PROPIA]

## Seguridad
- **npm audit**:
  - `api/` y `web/`: 3 vulnerabilidades reportadas en cada paquete (`1 moderate` en `@vitest/mocker <=4.1.11`, `2 critical` en `tinypool <=2.1.1` vía `vitest`). Todas corresponden a `devDependencies` de testing (`0` vulnerabilidades en dependencias de producción como `express` o `react`); el fix sugerido requiere upgrade mayor a `vitest@5.1.2` (`breaking change`, pendiente de aprobación para actualizar tooling de tests).
  - Historial Git (`git log --all --full-history -- "*.env*"`): sin archivos `.env` ni secretos commiteados.
- **Vulnerabilidad corregida**:
  1. **Acceso cruzado entre cooperativas en `POST /pedidos`** (`api/src/pedidos/pedidos.reglas.ts` y `api/src/pedidos/pedidos.repository.ts`): permitía crear un pedido para `cooperativaId: 1` incluyendo productos pertenecientes a `cooperativaId: 2` y descontando stock ajeno (categoría OWASP: **A01:2025 Broken Access Control**). Corregido validando `producto.cooperativaId === cooperativaId` y respondiendo `403 Forbidden` sin tocar stock.
  2. **Exposición de error crudo / HTML en JSON malformado** (`api/src/app.ts`): `express.json()` devolvía HTML con `SyntaxError` en lugar de JSON sanitizado (categoría OWASP: **A10:2025 Mishandling of Exceptional Conditions**). Corregido con middleware global de errores devolviendo `400 { error }` / `500 { error }` sin stack trace.
  - Commit del fix + tests: `74d4e74`.
- **Test que lo demuestra**:
  - `POST /pedidos (integración) > rechaza con 403 cuando un pedido intenta incluir un producto de otra cooperativa y no descuenta su stock` (falló en rojo devolviendo `201` antes del fix; pasó en verde devolviendo `403` y conservando `stock = 6` tras el fix).
  - `POST /pedidos (integración) > devuelve 400 en JSON con { error } y sin stack trace ante un JSON malformado` (falló en rojo antes del middleware; pasó en verde tras el fix).
