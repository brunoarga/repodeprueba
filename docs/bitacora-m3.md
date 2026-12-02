# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
Antigravity (con skills del proyecto en `.agents/skills/`: `prompt-estructurado`, `codigo-con-contexto-few-shot`, `diseno-api-rest-incremental` y `analisis-errores-refactor`).

## Decisiones sobre el código de la IA

### 1. Endpoint `GET /api/productos` con SQLite parametrizado y proyección explícita
- Decisión: 🟢 aceptar
- Por qué: Cumple estrictamente con las reglas de seguridad y rendimiento: usa `SELECT id, nombre, precio, stock` (omitiendo columnas internas como `costo_interno` y `notas_privadas`), filtra por `cooperativa_id = ?`, pagina con `LIMIT ? OFFSET ?` de a 20 registros, y valida ambos query params con regex estricta de entero positivo devolviendo `400` con `{ error }`.
- Qué cambié: Ningún cambio de lógica; se montó el mismo router en `/api/productos` y `/productos` para mantener compatibilidad entre el front-end (`/api/productos`) y la especificación del endpoint (`GET /productos`).

### 2. Tipado de CSS Modules en TypeScript (`web/src/vite-env.d.ts`)
- Decisión: 🟡 ajustar
- Por qué: Al ejecutar `tsc --noEmit` en `web/`, TypeScript falló con `TS2307: Cannot find module './Catalogo.module.css'` porque faltaba la referencia a tipos de cliente de Vite.
- Qué cambié: Se agregó `web/src/vite-env.d.ts` con `/// <reference types="vite/client" />`, logrando compilación limpia sin desactivar `strict: true` ni recurrir a `any`.

### 3. Manejo de errores HTTP en el thunk `cargarProductos`
- Decisión: 🟢 aceptar
- Por qué: `createAsyncThunk` tipa explícitamente el `rejectValue` como `string`, lee el campo `{ error }` que devuelve la API en respuestas `4xx/5xx` y contempla fallos de red sin usar `any`, actualizando el estado `inicial | cargando | listo | error` de forma predecible.
- Qué cambié: Ninguno; se verificó que `Catalogo` consuma los hooks tipados (`useAppSelector`, `useAppDispatch`) y use `key={producto.id}` estable en la lista.

## Prueba de los tests
- **Qué rompí a propósito**: En `web/src/catalogo/TarjetaProducto.tsx` cambié la condición `const sinStock = producto.stock === 0;` por `const sinStock = producto.stock < 0;` para simular un bug de borde cuando el stock llega en `0`.
- **Qué test falló**: Falló `TarjetaProducto > muestra "Sin stock" cuando el stock es 0` en `web/src/catalogo/TarjetaProducto.test.tsx` con `TestingLibraryElementError: Unable to find an element with the text: Sin stock` (el DOM renderizó `Stock: 0` en lugar de `Sin stock`). Luego se revirtió el cambio y la suite volvió a pasar en verde (2/2 en `web` y 4/4 en `api`).

## Lo que sumaría al AGENTS.md
- Renombrar `agent.md` a `AGENTS.md` en la raíz del repositorio para que Antigravity cargue automáticamente las reglas del proyecto.
- Documentar explícitamente:
  - **Back-end**: prohibido `SELECT *` y concatenación de strings en SQL; toda query debe ser parametrizada y devolver solo columnas públicas; todos los errores de validación deben responder `400` con `{ error: string }`.
  - **Front-end**: `strict: true` sin `any`, estilos únicamente con CSS Modules (incluyendo `src/vite-env.d.ts`), hooks tipados `useAppSelector`/`useAppDispatch`, keys estables basadas en `id` y tests de Testing Library consultando por rol o texto visible.
  - **Verificación obligatoria**: correr `tsc --noEmit` y las suites de tests (`api` y `web`) antes de cada commit.
