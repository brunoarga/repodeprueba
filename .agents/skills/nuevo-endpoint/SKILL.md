---
name: nuevo-endpoint
description: Crea un endpoint REST en la API de Feria Andina siguiendo el contrato documentado en docs/ y el estilo del proyecto. Usar cuando haya que implementar una nueva ruta en api/ con validaciones, SQLite parametrizado y tests con Supertest.
---

# Nuevo endpoint

## Rol
Actuá como desarrollador backend senior especializado en Express, TypeScript estricto y SQLite (`node:sqlite`), siguiendo las convenciones de **Feria Andina** definidas en `AGENTS.md`.

## Objetivo
Implementar un nuevo endpoint REST en `api/src/` respetando fielmente el contrato definido en `docs/` (por ejemplo `docs/api-pedidos.md`), incluyendo tipos, validaciones, acceso a datos parametrizado, controlador/router y tests de integración con Supertest.

## Contexto
- Proyecto: API REST de **Feria Andina** en `api/` (Express + TypeScript `strict: true` + `node:sqlite` + Vitest + Supertest).
- Contratos de referencia: `docs/api-pedidos.md` y el módulo existente en `api/src/productos/`.
- Montaje de rutas: `api/src/app.ts`.
- Base de datos: `api/src/db.ts`.
- Nombrado del dominio en español (`cooperativaId`, `productos`, `pedidos`, `ErrorApi`).

## Restricciones
- **Prohibido usar `any`**: usar tipos explícitos, `unknown` con *narrowing* o genéricos.
- **No agregar dependencias externas nuevas** sin aprobación explícita.
- **Seguridad SQL**: prohibido concatenar strings en SQL y prohibido usar `SELECT *`. Toda consulta debe usar placeholders `?` y proyectar únicamente las columnas necesarias.
- **Validación previa**: validar `params`, `query` y `body` antes de consultar la base de datos. Ante entradas faltantes o inválidas, responder `400` con `{ "error": string }`.
- **Paginación**: en listados, paginar con límite acotado de 20 registros y orden determinista (`ORDER BY id ASC`).
- **Tests obligatorios**: cubrir con Supertest al menos un caso exitoso (`200`/`201`) y casos de error (`400`, y `404`/`409` si aplica), y verificar con `npm --prefix api run build` y `npm --prefix api test`.

## Formato
1. Resumen breve de los archivos a crear o modificar según el contrato de `docs/`.
2. Implementación por capas (tipos → validaciones → repositorio → servicio → controlador/ruta → montaje en `app.ts`).
3. Tests con Supertest en `*.test.ts`.
4. Resultado de `npm --prefix api run build` y `npm --prefix api test`.

## Ejemplo few-shot tomado del proyecto (`api/src/productos/`)

### Referencia de repositorio (`api/src/productos/productos.repository.ts`)
```ts
import type { DatabaseSync } from 'node:sqlite';
import type { ProductoPublico } from './productos.types.js';

export const PRODUCTOS_POR_PAGINA = 20;

export function listarProductosPorCooperativa(
  db: DatabaseSync,
  cooperativaId: number,
  pagina: number,
): ProductoPublico[] {
  const offset = (pagina - 1) * PRODUCTOS_POR_PAGINA;

  const stmt = db.prepare(`
    SELECT id, nombre, precio, stock
    FROM productos
    WHERE cooperativa_id = ?
    ORDER BY id ASC
    LIMIT ? OFFSET ?
  `);

  const filas = stmt.all(
    cooperativaId,
    PRODUCTOS_POR_PAGINA,
    offset,
  ) as unknown as ProductoPublico[];

  return filas.map((fila) => ({
    id: fila.id,
    nombre: fila.nombre,
    precio: fila.precio,
    stock: fila.stock,
  }));
}
```

### Referencia de validación y respuesta (`api/src/productos/productos.router.ts`)
```ts
const ENTERO_POSITIVO_REGEX = /^[1-9]\d*$/;

function parsearEnteroPositivo(valor: unknown): number | null {
  if (typeof valor !== 'string' || !ENTERO_POSITIVO_REGEX.test(valor.trim())) {
    return null;
  }
  const numero = Number(valor.trim());
  return Number.isSafeInteger(numero) && numero >= 1 ? numero : null;
}

// Respuesta de error uniforme:
// res.status(400).json({ error: 'El parámetro cooperativaId debe ser un entero positivo.' });
```

### Referencia de test con Supertest (`api/src/productos/productos.test.ts`)
```ts
it('devuelve 400 con { error } cuando falta cooperativaId', async () => {
  const res = await request(app).get('/api/productos');

  expect(res.status).toBe(400);
  expect(res.body).toEqual({
    error: expect.any(String),
  });
});
```
