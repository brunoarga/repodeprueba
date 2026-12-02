# AGENTS.md · Feria Andina

## Descripción del proyecto
Aplicación full-stack del catálogo de **Feria Andina**, organizada en dos paquetes:
- `api/`: API REST con Express, TypeScript y SQLite (`node:sqlite`).
- `web/`: Front-end con React, TypeScript, Redux Toolkit y CSS Modules.

## Convenciones generales
- TypeScript con `strict: true` en `api/` y `web/`. **Prohibido usar `any`** (usar tipos explícitos, `unknown` con narrowing o genéricos).
- No agregar dependencias externas nuevas sin justificación y aprobación explícita.
- Nombrado coherente en español para el dominio (`productos`, `cooperativaId`, `catalogo`, `TarjetaProducto`).
- Mantener la documentación actualizada (`README.md` y bitácoras en `docs/`) junto con los cambios de código y tests.

## Reglas de Back-end (`api/`)
- **Seguridad SQL**: prohibido concatenar strings en consultas SQL y prohibido usar `SELECT *`. Toda consulta debe ser parametrizada (`?`) y proyectar únicamente las columnas públicas que consume el front-end.
- **Validación y errores**: validar todos los parámetros de entrada (`query`, `params`, `body`) antes de consultar la base de datos. Ante datos faltantes o inválidos, responder `400` con formato uniforme `{ error: string }`.
- **Paginación**: los listados deben paginar con límite acotado (por defecto 20 registros) y orden determinista (`ORDER BY id ASC`).
- **Tests**: cada endpoint nuevo o modificado debe incluir tests con Supertest cubriendo al menos un caso exitoso (`200`/`201`) y casos de error de validación (`400`).

## Reglas de Front-end (`web/`)
- **Estado global**: usar Redux Toolkit con `createAsyncThunk` tipado (`rejectValue: string`) y manejar explícitamente los estados `inicial | cargando | listo | error`.
- **Hooks tipados**: consumir el store únicamente mediante `useAppDispatch` y `useAppSelector` desde `web/src/hooks.ts`.
- **Estilos**: usar exclusivamente CSS Modules (`*.module.css`), manteniendo las declaraciones en `web/src/vite-env.d.ts`.
- **Renderizado y accesibilidad**: usar `key` estables basadas en `id` (nunca índices de array), etiquetas semánticas (`article`, `section`, `ul`, `role="status"`, `role="alert"`) y formato monetario consistente en pesos argentinos (`Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })`).
- **Tests**: probar componentes con Testing Library consultando por rol (`getByRole`) o texto visible (`getByText`), incluyendo estados borde (como «Sin stock»).

## Verificación obligatoria antes de cada commit
1. Ejecutar `npm --prefix api run build` y `npm --prefix api test`.
2. Ejecutar `npm --prefix web run build` y `npm --prefix web test`.
3. Revisar críticamente el código generado por IA y registrar las decisiones relevantes en `docs/`.
